# mac-wallpaper

把 Electron `BrowserWindow` 嫁接到 macOS 桌面壁纸层（NSWindow.level = `kCGDesktopWindowLevel`）。

效果等同 [Plash](https://github.com/sindresorhus/Plash) 的核心机制：
- 窗口沉到桌面图标**下方**
- 桌面图标可见可点
- Cmd+Tab / Mission Control 不显示这个窗口
- 跨所有 Spaces 可见

## 用法

```js
const macWp = require('./native/mac-wallpaper');

if (macWp.isAvailable()) {
  macWp.setWallpaperLevel(mainWindow);
}
```

## 文件结构

```
mac-wallpaper/
├── README.md               ← 你在这
├── package.json
├── index.js                ← JS wrapper（自动按 arch 加载 .node）
├── binding.gyp             ← node-gyp 编译配置
├── src/
│   └── mac-wallpaper.mm    ← ObjC++ 源码（~80 行）
└── prebuilds/              ← GH Actions 编译产物
    ├── darwin-arm64/
    │   └── mac-wallpaper.node   ← Apple Silicon
    └── darwin-x64/
        └── mac-wallpaper.node   ← Intel Mac
```

## 怎么编译

### 选项 A：GitHub Actions（推荐，不需要 Mac）

1. 把整个项目 push 到 GitHub repo
2. 进入 repo → Actions 页 → 运行 "Build mac-wallpaper native module" workflow
3. 等 ~3 分钟，下载 `mac-wallpaper-darwin-arm64` 和 `mac-wallpaper-darwin-x64` 两个 artifact
4. 解压后把 `.node` 文件分别放到 `prebuilds/darwin-arm64/` 和 `prebuilds/darwin-x64/`
5. 重新跑 `node electron/package-mac.js` 打 .app，这次会带原生模块

### 选项 B：本地 Mac 编译

```bash
cd electron/native/mac-wallpaper
npm install
npm run build:arm64   # Apple Silicon
npm run build:x64     # Intel
# 把 build/Release/mac-wallpaper.node 拷到 prebuilds/darwin-<arch>/
```

## 注意

- `index.js` 优先加载 `prebuilds/darwin-<arch>/mac-wallpaper.node`，没找到才用 `build/Release/`
- 没有 `.node` 二进制时，`isAvailable()` 返回 false，主进程会回退到"全屏窗口"模式
- 改了 `src/mac-wallpaper.mm` 后必须重新编译，浏览器/打包不会自动 rebuild
