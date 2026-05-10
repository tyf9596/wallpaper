# Wedding Wallpaper

动态桌面壁纸 · 婚礼礼物 · 4 城（海牙 / 香港 / 惠州 / 纽约）

## 目录结构

```
wedding_gift/
├── README.md                 ← 你在这里
├── prompts/                  ← MJ 提示词（人工出图，按顺序跑）
│   ├── style_guide.md        ← 全局风格 + sref/cref 用法
│   ├── 01_cities.md          ← 4 张城市背景
│   └── 02_couple_poses.md    ← 角色立绘 4 套衣着 × 6 个动作
├── assets/
│   ├── reference/            ← 男女主参考照（你手动放进来）
│   ├── cities/               ← MJ 出的城市背景图（hague.png 等）
│   └── couple/               ← MJ 出的角色立绘（按城市分子目录）
├── src/                      ← 壁纸本体（HTML/CSS/JS）
│   ├── index.html
│   ├── main.js
│   ├── style.css
│   └── scenes/scenes.json    ← 场景配置（每城坐标、动作权重）
└── electron/                 ← 双平台打包（Mac/Win 独立 .app/.exe）
    ├── main.js
    └── package.json
```

## 三种运行方式

### 1. 浏览器（开发预览）

任何时候，资产改完想立即看效果：

```powershell
cd E:\demoWorkshop\壁纸项目\wedding_gift   # ← 项目根，不是 src
python -m http.server 8000
# 打开 http://localhost:8000/src/?debug=1
```

⚠️ 必须从**项目根目录**起 server（不是 `cd src`），否则视频在 `assets/videos/` 跳不出去会 404。
URL 里要带 `/src/` 前缀。

`?debug=1` 会显示左上角 dev 面板，能手动切动作 + 实时显示当前 segment 时间。

### 2. Electron 独立应用（送给新人的最终形态）

```powershell
cd electron
npm install
npm start                # 本机预览
npm run build:win        # 打 .exe（NSIS 安装包 + portable）
npm run build:mac        # 打 .dmg（需要在 Mac 上跑 / 或交叉编译）
# 产物在 ../dist/
```

新人收到后双击 `.exe` 或 `.dmg` 安装，启动就是全屏沉浸壁纸，Esc 退出。**这是真"独立 app"，不依赖 Steam / Wallpaper Engine**。

### 3. Wallpaper Engine（你自己用，做真壁纸）

把 `src/` 整个文件夹拖进 Wallpaper Engine → "Open Wallpaper From File" → 选 `index.html`。
（Lively Wallpaper 同理，免费替代）

## 开发流程

按顺序：

1. **把 3 张参考照放进 `assets/reference/`**：
   - `wife_dc.jpg`（DC 阳台正面）
   - `wife_rockefeller.jpg`（NYC 圣诞树侧脸）
   - `wife_xmas.jpg`（家中圣诞树坐姿）
   - `groom_dc.jpg`（DC 阳台正面 — 暂时唯一的男方照）
   - 如果之后能补男方更多照片，文件名继续往下加

2. **跑 MJ 出图 + 出视频**（参考 `prompts/style_guide.md` 和 `prompts/02_couple_poses.md`）：
   - 先跑 `--sref` 风格基准图，挑一张存 URL
   - 跑 4 张城市背景静态图（`prompts/01_cities.md`） → 落 `assets/cities/`
   - 跑 4 张 "城市+角色 idle" 合成静态关键帧（`prompts/02_couple_poses.md` 第 1 步）
   - 在 MJ 网页端把每张关键帧 → Animate（low motion，loop），得到 idle 视频
   - 用同一关键帧作 start frame，写动作运动 prompt，跑 6 × 4 个动作视频
   - **不需要抠图** —— 城市和角色已经合成在视频里

4. **预览 + 调坐标**：
   - 浏览器开 `?debug=1`，左上角面板手动切场景/动作
   - 角色位置不对就改 `src/scenes/scenes.json` 的 `couplePos.x/y/scale`

5. **打包**：electron 那一步

## 设计决策记录

- **为什么用 Electron 而不是直接 Wallpaper Engine 投稿格式？**
  跨平台 + 不依赖 Steam，新人收到点开就用。WE 和 Lively 都是"用户已有的工具"，但作为"礼物"形态，独立 app 更体面。
- **为什么不用 Three.js / 3D？**
  bird demo 验证过 2D 卡通+ CSS 呼吸足够动人，不必为了"高级感"拉性能。壁纸最忌讳吃 CPU。
- **风格为什么定 Makoto Shinkai 而非 Ghibli？**
  Ghibli 偏童趣（《千与千寻》《龙猫》），Shinkai 偏新海诚式青春浪漫（《你的名字》《天气之子》），更契合婚礼调性。
