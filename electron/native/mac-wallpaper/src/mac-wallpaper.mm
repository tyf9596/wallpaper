// mac-wallpaper · 把 Electron BrowserWindow 嫁接到桌面壁纸层
//
// 原理：调用 macOS Cocoa 的 NSWindow API：
//   - level = kCGDesktopWindowLevel(-2147483623) → 沉到桌面图标下方
//   - collectionBehavior 配置为跨 Space 可见 + 不在 Cmd+Tab 循环里
//   - hidesOnDeactivate=NO + canHide=NO 防止失去焦点时窗口消失
//
// 参考：sindresorhus/Plash 的核心逻辑（Swift 版），这里翻成 ObjC++

#include <napi.h>
#import <Cocoa/Cocoa.h>

// 工具：从 N-API Buffer 取出 NSView 指针，再拿 NSWindow
static NSWindow* GetWindowFromBuffer(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    if (info.Length() < 1 || !info[0].IsBuffer()) {
        Napi::TypeError::New(env, "Expected a Buffer with NSView handle").ThrowAsJavaScriptException();
        return nil;
    }
    Napi::Buffer<void*> buf = info[0].As<Napi::Buffer<void*>>();
    if (buf.Length() < sizeof(void*)) {
        Napi::TypeError::New(env, "Buffer too small for NSView pointer").ThrowAsJavaScriptException();
        return nil;
    }
    NSView* view = (__bridge NSView*)*buf.Data();
    if (!view) {
        Napi::TypeError::New(env, "View handle is null").ThrowAsJavaScriptException();
        return nil;
    }
    NSWindow* window = [view window];
    if (!window) {
        Napi::TypeError::New(env, "Could not get NSWindow from view").ThrowAsJavaScriptException();
        return nil;
    }
    return window;
}

void SetWallpaperLevel(const Napi::CallbackInfo& info) {
    NSWindow* window = GetWindowFromBuffer(info);
    if (!window) return;

    // 1. 沉到桌面壁纸层（在桌面图标下方）
    [window setLevel:CGWindowLevelForKey(kCGDesktopWindowLevelKey)];

    // 2. 行为：所有 Space 都可见 + 不跟随 Space 切换 + 不在 Cmd+Tab 里
    NSWindowCollectionBehavior behavior =
        NSWindowCollectionBehaviorCanJoinAllSpaces |
        NSWindowCollectionBehaviorStationary       |
        NSWindowCollectionBehaviorIgnoresCycle;
    [window setCollectionBehavior:behavior];

    // 3. 防止失焦/最小化/Cmd+H 时窗口消失
    [window setHidesOnDeactivate:NO];
    [window setCanHide:NO];

    // 4. 不可拖拽
    [window setMovable:NO];
    [window setMovableByWindowBackground:NO];
}

void RestoreNormalLevel(const Napi::CallbackInfo& info) {
    NSWindow* window = GetWindowFromBuffer(info);
    if (!window) return;

    [window setLevel:NSNormalWindowLevel];
    [window setCollectionBehavior:NSWindowCollectionBehaviorDefault];
    [window setHidesOnDeactivate:NO];
    [window setCanHide:YES];
    [window setMovable:YES];
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
    exports.Set(Napi::String::New(env, "setWallpaperLevel"),
                Napi::Function::New(env, SetWallpaperLevel));
    exports.Set(Napi::String::New(env, "restoreNormalLevel"),
                Napi::Function::New(env, RestoreNormalLevel));
    return exports;
}

NODE_API_MODULE(mac_wallpaper, Init)
