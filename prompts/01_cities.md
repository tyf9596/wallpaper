# 城市背景 prompts（分层方案 · Ghibli 日间风）

⚠️ **当前实际工作流（2026-05 更新）**：MJ 出的空景图不是直接当壁纸，而是作为 **GPT Image 2 多图合成的"风格参考"**：
1. 用本文档的 prompt 在 MJ niji 6 跑空景城市图
2. 把空景图 + 男主真实照片 + 女主真实照片同时喂给 GPT Image 2，让它生成"动漫风格的他俩坐在这个景里"的合成图
3. 把合成图喂给 Seedance，得到 ~15s 的动效视频
4. 用 ffmpeg 切出 idle 段（再做 ping-pong）+ action 段
5. 配置进 `src/scenes/scenes.json`

⚠️ **核心原则（已踩过坑）**：
- 城市图**不画长椅 / 凳子 / 任何坐处**
- 下 1/3 必须留**干净空地**（鹅卵石、木板、草地、台阶任选），等角色 PNG 落上去
- **不画人物 / 路人 / 雕像**

椅子由角色 PNG 自带，一起抠出来叠在背景上。这样 4 城角色姿势能完美复用。

参数：`--ar 16:9 --niji 6 --s 250`，niji 6 默认无子风格（`--style scenic` 已废弃，niji 6 不接受）。

---

## 1. 海牙 — 运河街景（已定稿 ✅）

**实测可用 prompt**（最终采用图 3，大树+街灯+运河+小桥+鹅卵石前景）：

```
A peaceful quiet cobblestone walkway beside a tranquil Dutch canal in The Hague, traditional tall narrow brick canal houses with stepped gables along the far bank reflected in the calm water, a small arched stone bridge in the middle distance, a few parked bicycles leaning against a wrought-iron railing, tall linden trees with sun-dappled leaves overhanging the canal, soft pastel afternoon sky with fluffy painted clouds, the lower third of the frame is a clear flat empty cobblestone area with no objects providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

落盘：`assets/cities/hague.png`
角色舞台位置：左下，大约 `left: 5-40%`，`bottom: 0-35%`

---

## 2. 香港 — 维港晨光（待跑）

```
A peaceful empty stone promenade along Victoria Harbour in Hong Kong viewed from the Tsim Sha Tsui side, looking across at the Central skyline, gleaming skyscrapers softened by morning haze, a Star Ferry crossing the harbour in the middle distance, light morning sunlight catching the buildings, soft blue sky with fluffy white clouds, gulls flying in the distance, the lower third of the frame is a clear flat empty stone promenade area with no objects providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

---

## 3. 惠州 — 西湖春日（待跑）

```
A peaceful empty wooden boardwalk beside the West Lake in Huizhou on a bright spring morning, lotus pond with fresh green lily pads and pink blossoms, a traditional Chinese arched stone bridge in the middle distance, willow trees with bright green new leaves overhanging the water, distant pavilion silhouettes on the far shore, blue sky with fluffy white clouds, koi fish ripples on the water, the lower third of the frame is a clear flat empty wooden boardwalk area with no objects providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

---

## 4. 巴塞罗那 — Park Güell 海景露台（候选）

```
A peaceful sunlit terrace at Park Güell in Barcelona overlooking the Mediterranean city, iconic Gaudi colorful mosaic tile patterns visible on the distant low walls and architecture, distant Sagrada Familia spires and the Barcelona skyline on the horizon, palm trees swaying in the warm afternoon breeze, the blue Mediterranean Sea shimmering far in the background, warm golden afternoon sunlight, fluffy white clouds in a brilliant blue Mediterranean sky, the lower third of the frame is a clear flat empty paved terrace area with subtle hints of Gaudi mosaic underfoot providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

地标钩子：Sagrada Familia 远景 + Gaudi 马赛克 + 棕榈树
风险：Gaudi 蛇形长椅是知名建筑，MJ 容易硬塞。fallback：把 "terrace at Park Güell" 改成 "hilltop overlook above Barcelona"

## 5. 慕尼黑 — Englischer Garten 中国塔（候选）

```
A peaceful grassy meadow path in the Englischer Garten of Munich on a bright summer day, a five-story wooden Bavarian-style pagoda tower visible in the middle distance among tall lush green chestnut and oak trees, dappled sunlight filtering through the canopy creating warm light patterns on the grass, distant Bavarian church steeples and Frauenkirche twin domes faintly visible on the horizon, gentle breeze rustling leaves, fluffy white clouds in a fresh blue sky, soft wildflowers along the path edges, the lower third of the frame is a clear flat empty grassy meadow path providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

地标钩子：五层木塔（视觉描述代替专名）+ Frauenkirche 双塔
风险：MJ 可能把塔画成中式佛塔。fallback："five-story wooden Bavarian-style pagoda" → "ornate wooden Bavarian beer garden pavilion with green roofs"

## 6. 华盛顿 DC — Tidal Basin 樱花季（候选）

```
A peaceful paved walking path beside the Tidal Basin in Washington DC during cherry blossom peak bloom in early morning, abundant blooming pink and white cherry blossom trees creating a soft pink canopy overhead and lining the calm water's edge, the white marble domed Jefferson Memorial visible across the still water, the tall white Washington Monument obelisk rising elegantly in the distance, delicate pink petals floating gently in the air and resting on the water surface, soft golden morning sunlight catching the blossoms, fluffy white clouds in a soft blue sky, the lower third of the frame is a clear flat empty paved walking path with a few scattered pink petals providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

地标钩子：Jefferson Memorial 圆顶 + 华盛顿纪念碑方尖碑（双地标 = 必然 DC）
风险：纪念碑容易被画得过大压主体，或樱花画不到位。fallback：进一步强调 "soft pink canopy" 重复出现

---

## 7. 纽约 — 中央公园冬晨（候选）

```
A peaceful empty paved walking path inside Central Park New York on a sunny winter morning, light snow dusting the bare tree branches and ground, the distant midtown skyline silhouette across the frozen lake reservoir, soft golden morning sunlight catching the snow, bright pale blue sky with fluffy clouds, a small wrought-iron lamp post on the side, the lower third of the frame is a clear flat empty paved snowy path area with no objects providing open space for a figure to be placed, no benches no people no figures no human silhouettes, completely empty scene, painterly Studio Ghibli landscape illustration, Wingspan board game art style, soft cel-shaded, warm wholesome palette, hand-drawn anime background art, no text no UI no watermark --ar 16:9 --niji 6 --s 250
```

---

## 验收标准

每张跑出来检查：
- [ ] 画风 Ghibli/Wingspan 童话感（不写实、不电影感）
- [ ] **下 1/3 有干净空地**，没有杂物挡角色落点
- [ ] 没有人 / 长椅 / 任何椅子
- [ ] 城市识别度高（海牙不能像阿姆，香港要有维港天际线）
- [ ] 光线方向清晰（后续角色 PNG 要按这个光打）

跑完一城就停，把图保存进 `assets/cities/` 下，看一眼实际效果再跑下一城。
