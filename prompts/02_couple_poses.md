# 主人公 prompts（露脸 PNG / 背影视频 混合方案）

⚠️ **方案修正**：MJ Video 不接受 cref，所以"扭脸"动作如果走视频，脸会变成 MJ 自己编的。
解决：**视频只做背影动作，所有露脸动作走 cref 锁定的静态 PNG**。

---

## 资产清单（每城）

| 资产 | 类型 | 说明 |
|---|---|---|
| `idle` | **mp4** | 背影坐姿，循环 5s，头发飘 + 微呼吸 |
| `hug` | **mp4** | 男方搭肩拥抱（背影），5s 单次 |
| `handhold` | **mp4** | 牵手抬起（背影），5s 单次 |
| `lean` | **png** | 女方靠肩（侧脸可能露出，cref 锁脸） |
| `kiss` | **png** | 亲脸（侧脸轮廓，cref 锁脸） |
| `turn_partner` | **png** | 一方回头看另一方（3/4 露脸，cref 必须） |
| `turn_camera` | **png** | 双方回头看屏幕外（正脸，cref 必须） |

每城 3 视频 + 4 PNG。4 城共 **12 视频 + 16 PNG = 28 个文件**。

---

## 通用 prompt 模板

把 `<wife>` `<groom>` 替换为参考照 URL（在 Discord 拖图发出，得到 `https://cdn.midjourney.com/...`）。

### PNG 模板（露脸动作）

输出**纯洋红 #ff00ff 背景**便于后续抠透明：

```
[场景描述] [服装描述] [动作描述], on a solid magenta background (#ff00ff), no environment, isolated character art, anime illustration, Studio Ghibli inspired, soft cel-shaded, bright daylight color rendering, clean lineart, cute and warm, no text, no UI, no watermark --ar 2:3 --v 6.1 --style raw --s 100 --cref <wife> <groom> --cw 80 --sref <stylebase> --sw 300
```

### 视频静帧模板（背影动作）

视频先要 1 张静帧关键帧，然后 Animate。这一步**也用 cref 锁背影/发型/服装**（背影虽不露脸，但发型身形也得像本人）：

```
[场景描述：城市背景全画面] [服装描述] [动作描述], full city scene composition, viewed from behind, anime illustration, Studio Ghibli inspired, storybook style, bright daylight, soft cel-shaded, no text, no UI, no watermark --ar 16:9 --v 6.1 --style raw --s 200 --cref <wife> <groom> <city_bg_url> --cw 80 --sref <stylebase> --sw 300
```

---

## 详细动作清单（4 城共用，各自换衣着）

### 视频组（背影，MJ Video 跑）

#### V1. idle — 静坐看远方
- 静帧：A young Asian woman with long wavy black hair (服装) and a young Caucasian man with short curly dark brown hair (服装), sitting close together on [bench类型] facing away from camera, looking out at [城市风景], viewed from behind, ...
- Animate prompt: `gentle breeze ruffles their hair, very slight shoulder breathing, distant clouds drift slowly, no camera movement`
- Motion: **Low**, Loop: ON

#### V2. handhold — 牵手抬起（背影）
- 静帧：同 idle 场景 + their clasped hands raised slightly between them showing wedding rings, both still facing away
- Animate prompt: `their clasped hands slowly lift between them, wedding rings catch the sunlight, then slowly lower back, gentle motion, no camera movement`
- Motion: **Low**, Loop: OFF

#### V3. hug — 拥抱（背影）
- 静帧：同 idle 场景 + the man's arm wrapping around the woman's shoulders pulling her close, both facing away
- Animate prompt: `the man slowly wraps his arm around the woman's shoulders, she leans into him gently, then settles into the embrace, slow tender motion, no camera movement`
- Motion: **Low**, Loop: OFF

### PNG 组（露脸，cref 必须）

#### P1. lean — 靠肩（侧脸）
```
A young Asian woman with long wavy black hair [服装] resting her head on the shoulder of a young Caucasian man with short curly dark brown hair [服装], side three-quarter back view, peaceful intimate pose, on a solid magenta background (#ff00ff), no environment, isolated character art, anime illustration, Studio Ghibli inspired, soft cel-shaded, clean lineart, cute and warm, no text no UI --ar 2:3 --v 6.1 --style raw --s 100 --cref <wife> <groom> --cw 80
```

#### P2. kiss — 亲脸
```
A young Caucasian man with short curly dark brown hair [服装] gently kissing the cheek of a young Asian woman with long wavy black hair [服装] who closes her eyes with a soft smile, both seated, side profile view, tender romantic pose, on a solid magenta background (#ff00ff), no environment, isolated character art, anime illustration, Studio Ghibli inspired, ...
```

#### P3. turn_partner — 一方回头看另一方
```
A young Asian woman with long wavy black hair [服装] turning her head with a soft smile to look at a young Caucasian man with short curly dark brown hair [服装] who still faces forward, both seated, three-quarter back view of him + side three-quarter front view of her, on a solid magenta background (#ff00ff), no environment, isolated character art, anime illustration, Studio Ghibli inspired, ...
```

#### P4. turn_camera — 双方回头看屏幕外
```
A young Asian woman with long wavy black hair [服装] and a young Caucasian man with short curly dark brown hair [服装] both turning their heads back over their shoulders to glance toward the camera with surprised tender smiles, three-quarter front view of both, on a solid magenta background (#ff00ff), no environment, isolated character art, anime illustration, Studio Ghibli inspired, ...
```

---

## 4 城衣着对照（替换 `[服装]` 用）

| 城市 | 女方 | 男方 |
|---|---|---|
| 海牙 | 米白针织开衫 + 白色连衣裙 | 浅蓝亚麻衬衫 + 米色长裤 |
| 香港 | 黑色丝质背心连衣裙 + 白色薄外套 | 深藏青短袖衬衫 + 黑色长裤 |
| 惠州 | 奶油色衬衫 + 浅米黄长裙 | 暖灰褐 henley + 深橄榄绿长裤 |
| 纽约 | 驼色羊毛大衣 + 米色围巾 | 炭灰色羊毛海军大衣 + 酒红围巾 |

---

## 后处理流程

### PNG 抠图
4 城 × 4 PNG = 16 张洋红背景立绘 → 用 `E:\demoWorkshop\跑流程专用\recraft_pipeline\` 的 removeBackground 一次性批处理为透明 PNG。

### 视频压缩
MJ 出的 mp4 通常 8-15MB，跑一遍 ffmpeg 压到 ~3MB 不影响观感：

```powershell
ffmpeg -i input.mp4 -c:v libx264 -crf 24 -preset slow -an -vf "scale=1920:-2" output.mp4
```

---

## 落盘约定

```
assets/couple/
├── hague/
│   ├── idle.mp4       (视频)
│   ├── hug.mp4        (视频)
│   ├── handhold.mp4   (视频)
│   ├── lean.png       (透明 PNG)
│   ├── kiss.png       (透明 PNG)
│   ├── turn_partner.png
│   └── turn_camera.png
├── hongkong/  (同结构)
├── huizhou/   (同结构)
└── nyc/       (同结构)
```

`scenes.json` 已经按这个结构配好，无需改。
