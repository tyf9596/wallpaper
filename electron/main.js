// 婚礼壁纸 · Electron 启动器
//
// Windows：通过 electron-as-wallpaper 把窗口嫁接到 WorkerW 层（桌面图标下面），
//          效果等同于真正的桌面壁纸 —— 桌面图标可见可点，alt-tab 不会切到这个窗口。
//
// macOS / Linux：电脑层的"嫁接到桌面"机制不同，先退化为"全屏 + 永远在最底层"，
//          视觉上一样，但行为不完全等同 Windows。

const { app, BrowserWindow, globalShortcut, screen, Menu, Tray, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let attached = false;
let shortcutsRegistered = false;

const isWin = process.platform === 'win32';
const isMac = process.platform === 'darwin';

function createWindow() {
  const display = screen.getPrimaryDisplay();
  const { width, height } = display.size;

  mainWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: false,
    backgroundColor: '#0e0e12',
    skipTaskbar: true,         // 不出现在任务栏
    resizable: false,
    fullscreenable: false,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,  // 防止系统切到其他全屏程序时视频被节流暂停
    },
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'src', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // 让壁纸代码知道自己跑在 Electron 里（隐藏鼠标）
    mainWindow.webContents.executeJavaScript(`document.body.classList.add('wallpaper')`).catch(() => {});

    if (isWin) {
      // Windows 真壁纸模式（嫁接到桌面图标层下）
      try {
        const { attach, refresh } = require('electron-as-wallpaper');
        attach(mainWindow, { transparent: false, forwardKeyboardInput: false, forwardMouseInput: true });
        attached = true;
        screen.on('display-metrics-changed', () => { try { refresh(); } catch (e) {} });
      } catch (err) {
        console.warn('[wallpaper] attach failed, falling back to fullscreen:', err);
        mainWindow.setFullScreen(true);
      }
    } else if (isMac) {
      // macOS：用我们的 mac-wallpaper 原生模块嫁接到桌面壁纸层
      // （NSWindow.level = kCGDesktopWindowLevel，沉到桌面图标下方）
      let macAttached = false;
      try {
        const macWp = require('./native/mac-wallpaper');
        if (macWp.isAvailable()) {
          macWp.setWallpaperLevel(mainWindow);
          macAttached = true;
        }
      } catch (err) {
        console.warn('[mac-wallpaper] attach failed:', err.message);
      }
      // 不管有没有 attach 成功，都需要全屏覆盖屏幕
      mainWindow.setSimpleFullScreen(true);
      if (!macAttached) {
        // 退化路径：没有原生模块时仍尽量"看起来像壁纸"
        mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
      }
      app.dock?.hide?.();  // 不在 Dock 里显示
    } else {
      // Linux 简单全屏
      mainWindow.setFullScreen(true);
    }
  });

  // 全局快捷键：Esc 退出（任何时候都能用）
  globalShortcut.register('Escape', () => app.quit());
  // Ctrl/Cmd+Q 也退
  globalShortcut.register('CommandOrControl+Q', () => app.quit());
  shortcutsRegistered = true;

  // 屏蔽默认菜单
  Menu.setApplicationMenu(null);
}

function createTray() {
  // 系统托盘图标 —— 让用户能从托盘退出
  try {
    const iconPath = path.join(__dirname, '..', 'preview.png');
    const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
    tray = new Tray(icon);
    tray.setToolTip('Wedding Wallpaper');
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Wedding Wallpaper', enabled: false },
      { type: 'separator' },
      { label: '退出 (Quit)', click: () => app.quit() },
    ]);
    tray.setContextMenu(contextMenu);
  } catch (err) {
    console.warn('[tray] create failed:', err);
  }
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => app.quit());

app.on('will-quit', () => {
  // 防御：早期退出时（比如 single-instance lock 失败）app 还没 ready，
  // globalShortcut API 会抛错。只在确实注册过快捷键时才反注册。
  if (shortcutsRegistered) {
    try { globalShortcut.unregisterAll(); } catch (e) {}
  }
  if (attached && isWin) {
    try { require('electron-as-wallpaper').detach(); } catch (e) {}
  }
});

// 防止多开 —— 必须在 whenReady 之前调用
if (!app.requestSingleInstanceLock()) {
  app.exit(0);  // exit() 不触发 will-quit 事件，比 quit() 安全
}
