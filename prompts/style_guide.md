# 全局风格指南（婚礼壁纸 4 城）

⚠️ **方向修正**：放弃 Shinkai 电影感，转向 **Ghibli / Wingspan 童话日间风**。
参考 `E:\demoWorkshop\跑流程专用\bird_game_demo\assets\bg_wingspan.webp` —— 蓝天棉花糖云、阳光鲜亮、painterly 但偏绘本插画感。

## 基础风格（贴在每条 prompt 末尾）

```
Studio Ghibli inspired, storybook illustration, bright daylight, soft cel-shaded anime, painterly but cheerful, fluffy white clouds in blue sky, warm wholesome palette, clean illustration not photorealistic, no text, no UI, no watermark
```

## 必加参数

- 城市背景图：`--ar 16:9 --v 6.1 --style raw --s 250`
- 角色立绘：`--ar 16:9 --v 6.1 --style raw --s 100 --cref <wife_url> <groom_url> --cw 80`

## 禁用词（之前踩过的雷）

❌ `cinematic` / `dramatic` / `moody` / `Makoto Shinkai` / `Your Name` / `dreamy sunset`
❌ `golden hour dusk` / `twilight` / `night` / `rainy`（除非该城就是这调性）
❌ `watercolor texture`（容易出 painterly 重阴影）
❌ `cinematic lighting`

## 推荐词

✅ `Studio Ghibli` / `Totoro style` / `Spirited Away daytime`
✅ `storybook illustration` / `children's book art` / `Wingspan board game art`
✅ `bright sunny daylight` / `soft morning light` / `clear blue sky` / `fluffy clouds`
✅ `cute` / `warm` / `cheerful` / `wholesome` / `serene`
✅ `cel-shaded` / `flat colors` / `clean lineart`

## 风格参考（--sref，强烈建议）

为统一 4 城画风，**先跑一次纯风格基准图**，挑一张做 `--sref`：

```
A cheerful Studio Ghibli daytime hillside meadow, blue sky with fluffy white clouds, wildflowers and tall grass, painterly storybook illustration, bright sunny daylight, Wingspan board game art style, no text, no watermark --ar 16:9 --v 6.1 --style raw --s 250
```

跑出来挑最满意的那张，复制 URL，后续所有 prompt 末尾加 `--sref <url> --sw 300`（sw 300 比之前的 200 高一些，因为 Ghibli 风需要更强的风格锁定）。

## 4 城调性分配（全部白天/清晨）

| 城市 | 时间 | 主调 |
|---|---|---|
| 海牙 | **晴朗午后** | 蓝天白云、海风、沙丘草、暖沙黄 + 海蓝 |
| 香港 | **清晨初阳** | 维港日出柔光、薄雾、米黄 + 天蓝（不要霓虹夜） |
| 惠州 | **春日上午** | 西湖荷塘、嫩绿柳条、湖面反光（**不要森林沼泽**！） |
| 纽约 | **冬日晴朗清晨** | 残雪、暖阳、淡蓝天空（不要阴沉雾蒙蒙） |
