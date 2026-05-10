// JS wrapper for mac-wallpaper native module
// Loads the right .node binary based on process.arch

'use strict';

const path = require('path');
const fs = require('fs');

let nativeModule = null;

function load() {
  if (nativeModule) return nativeModule;

  if (process.platform !== 'darwin') {
    throw new Error('mac-wallpaper is macOS-only (current platform: ' + process.platform + ')');
  }

  const arch = process.arch; // 'arm64' or 'x64'
  const candidates = [
    // 优先：GitHub Actions 编译好的预构建产物
    path.join(__dirname, 'prebuilds', `darwin-${arch}`, 'mac-wallpaper.node'),
    // 兜底：本地 node-gyp build 出来的
    path.join(__dirname, 'build', 'Release', 'mac-wallpaper.node'),
  ];

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      nativeModule = require(c);
      return nativeModule;
    }
  }

  throw new Error(
    'mac-wallpaper native binary not found.\n' +
    'Looked in:\n  - ' + candidates.join('\n  - ') + '\n' +
    'Run `npm run build` in this folder, or fetch the GitHub Actions artifact.'
  );
}

module.exports = {
  /** @param {Electron.BrowserWindow} win */
  setWallpaperLevel(win) {
    if (!win || typeof win.getNativeWindowHandle !== 'function') {
      throw new TypeError('Expected an Electron BrowserWindow');
    }
    load().setWallpaperLevel(win.getNativeWindowHandle());
  },

  /** @param {Electron.BrowserWindow} win */
  restoreNormalLevel(win) {
    if (!win || typeof win.getNativeWindowHandle !== 'function') {
      throw new TypeError('Expected an Electron BrowserWindow');
    }
    load().restoreNormalLevel(win.getNativeWindowHandle());
  },

  /** Returns true if the native binary is available for current arch. */
  isAvailable() {
    if (process.platform !== 'darwin') return false;
    try { load(); return true; }
    catch { return false; }
  },
};
