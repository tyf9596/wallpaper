// 打包脚本 —— 用 electron-packager 程序化调用
// 用法：node electron/package-win.js
//
// 关键决策：
//  - 保留 electron-as-wallpaper 及其运行时依赖（bindings, file-uri-to-path）
//  - 排除其它 node_modules（@electron/*、electron-builder 等都是构建期依赖）
//  - .node 二进制通过 asarUnpack 释放出 asar，否则 require 加载失败

const path = require('path');
const fs = require('fs');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(PROJECT_ROOT, 'dist');

// 必须保留的 node_modules（运行时依赖）
const KEEP_MODULES = new Set([
  'electron-as-wallpaper',
  'bindings',
  'file-uri-to-path',
]);

// 排除目录（前缀，相对项目根）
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
  '/electron/native',           // Mac 专用原生模块，Win 包不需要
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
  console.log('Packaging Wedding Wallpaper (electron v' + electronVersion + ')...');
  const { packager } = await import('@electron/packager');

  const appPaths = await packager({
    dir: PROJECT_ROOT,
    name: 'WeddingWallpaper',
    platform: 'win32',
    arch: 'x64',
    out: OUT_DIR,
    overwrite: true,
    asar: {
      unpack: '*.node',  // .node 文件不能在 asar 内加载，解到 asar.unpacked/
    },
    icon: path.join(__dirname, 'build', 'icon.png'),
    electronVersion,
    prune: false,  // 我们手动控制 ignore，不要 packager 自动 prune
    ignore: (filePath) => {
      const norm = filePath.replace(/\\/g, '/');
      if (norm === '') return false;

      // electron/node_modules 下：只保留 KEEP_MODULES 列表内的
      const m = norm.match(/^\/electron\/node_modules(?:\/(@[^/]+\/[^/]+|[^/]+))?(\/.*)?$/);
      if (m) {
        if (m[1] === undefined) return false;          // 目录本身保留
        if (KEEP_MODULES.has(m[1])) return false;      // 保留这几个包
        return true;                                    // 其它全排除
      }

      // 其它排除前缀
      for (const ex of EXCLUDE_PREFIXES) {
        if (norm === ex || norm.startsWith(ex + '/')) return true;
      }
      return false;
    },
  });

  const finalPath = appPaths[0];
  let total = 0;
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const fp = path.join(d, f);
      const s = fs.statSync(fp);
      if (s.isDirectory()) walk(fp);
      else total += s.size;
    }
  };
  walk(finalPath);
  console.log('Done →', finalPath);
  console.log('Size:', (total / (1024 * 1024)).toFixed(1), 'MB');
})().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
