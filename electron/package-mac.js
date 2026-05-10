// Mac 打包脚本 —— 在 Windows 上交叉编译 macOS .app
// 用法：node electron/package-mac.js
//
// 注意：
// - electron-packager 会从 npm 下载对应平台的 Electron 二进制，因此可以在 Win 上打 Mac 包
// - 但 Mac 上"真桌面壁纸"功能不可用（kCGDesktopWindowLevel 需要私有 API），
//   退化为"全屏窗口 + 永远在最底层"
// - 输出 .app 文件夹，要给对方：要么打成 .dmg / .zip 发出去，要么直接 zip 整个 .app

const path = require('path');
const fs = require('fs');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(PROJECT_ROOT, 'dist');

// Mac 上不需要 electron-as-wallpaper（用不上），可全部排除
const KEEP_MODULES = new Set();

const EXCLUDE_PREFIXES = [
  '/.claude',
  '/.temp_frames',
  '/.build_tools',
  '/.git',
  '/.github',
  '/dist',
  '/electron/dist',
  '/electron/build',
  '/electron/package-win.js',
  '/electron/package-mac.js',
  // mac-wallpaper 原生模块：保留 index.js + package.json + prebuilds/，
  // 不带源码、binding.gyp、node_modules、build/（编译产物已经在 prebuilds 里）
  '/electron/native/mac-wallpaper/src',
  '/electron/native/mac-wallpaper/binding.gyp',
  '/electron/native/mac-wallpaper/node_modules',
  '/electron/native/mac-wallpaper/build',
  '/prompts',
  '/scripts',
  '/assets/reference',
  '/assets/cities',
  '/assets/couple',
  '/LivelyInfo.json',
  '/project.json',
  '/preview.gif',
  '/README.md',
];

const electronVersion = require('./node_modules/electron/package.json').version;

(async () => {
  console.log('Packaging Wedding Wallpaper for macOS (electron v' + electronVersion + ')...');
  const { packager } = await import('@electron/packager');

  const appPaths = await packager({
    dir: PROJECT_ROOT,
    name: 'WeddingWallpaper',
    platform: 'darwin',
    arch: process.env.MAC_ARCH || 'arm64',  // 默认 Apple Silicon。要 Intel 改 'x64'，universal 在 Win 上交叉编译有问题
    out: OUT_DIR,
    overwrite: true,
    asar: {
      unpack: '*.node',  // .node 文件不能在 asar 内加载，要释放到 app.asar.unpacked/
    },
    icon: path.join(__dirname, 'build', 'icon.png'),
    electronVersion,
    prune: false,
    appBundleId: 'com.wedding.wallpaper',
    appCategoryType: 'public.app-category.entertainment',
    ignore: (filePath) => {
      const norm = filePath.replace(/\\/g, '/');
      if (norm === '') return false;

      const m = norm.match(/^\/electron\/node_modules(?:\/(@[^/]+\/[^/]+|[^/]+))?(\/.*)?$/);
      if (m) {
        if (m[1] === undefined) return false;
        if (KEEP_MODULES.has(m[1])) return false;
        return true;
      }

      for (const ex of EXCLUDE_PREFIXES) {
        if (norm === ex || norm.startsWith(ex + '/')) return true;
      }
      return false;
    },
  });

  const finalPath = appPaths[0];
  if (!finalPath) {
    console.error('');
    console.error('❌ Mac 打包失败 —— 大概率是 Windows symlink 权限问题');
    console.error('');
    console.error('原因：Mac .app 内部用 symlink，Windows 普通账户没权限建。');
    console.error('修法（任选一个）：');
    console.error('  A. 开 Windows 开发者模式：');
    console.error('     设置 → 系统 → 开发者选项 → 开发人员模式 ON');
    console.error('     然后重跑 node package-mac.js');
    console.error('  B. 用管理员权限的 PowerShell 跑这条命令');
    console.error('  C. 找一台 Mac 或 GitHub Actions macos runner 跑');
    console.error('');
    return;
  }
  let total = 0;
  const walk = (d) => {
    let entries;
    try { entries = fs.readdirSync(d); } catch { return; }
    for (const f of entries) {
      const fp = path.join(d, f);
      // 用 lstatSync 不跟随 symlink，避免 .framework 里的死链报 EPERM
      let s;
      try { s = fs.lstatSync(fp); } catch { continue; }
      if (s.isSymbolicLink()) continue;
      if (s.isDirectory()) walk(fp);
      else total += s.size;
    }
  };
  walk(finalPath);
  console.log('Done →', finalPath);
  console.log('Size:', (total / (1024 * 1024)).toFixed(1), 'MB');
  console.log('');
  console.log('给 Mac 用户的分发方法：');
  console.log('  1. 把 WeddingWallpaper-darwin-universal/WeddingWallpaper.app 整个文件夹打成 zip 发对方');
  console.log('  2. 对方下载解压后，右键 .app → 打开（首次会有"未签名"警告，要绕过 Gatekeeper）');
})().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
