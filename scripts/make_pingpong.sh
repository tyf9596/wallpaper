#!/usr/bin/env bash
# 把一个视频转成 ping-pong 循环（正放 + 倒放 concat），让 idle 循环无跳帧
#
# 用法：
#   bash scripts/make_pingpong.sh assets/videos/hague_idle_oneway.mp4 assets/videos/hague_idle.mp4
#
# 注意：只用于"idle 状态"视频。动作视频（如 lean_lookback）保持单向，
# 因为它们靠淡入淡出回到 idle，倒放会出现"动作回滚"的诡异感。

set -e

INPUT="${1:?usage: $0 <input.mp4> <output.mp4>}"
OUTPUT="${2:?usage: $0 <input.mp4> <output.mp4>}"

if [[ ! -f "$INPUT" ]]; then
  echo "错误：输入文件不存在: $INPUT" >&2
  exit 1
fi

echo "Generating ping-pong from $INPUT ..."

ffmpeg -y -i "$INPUT" \
  -filter_complex "[0:v]split=2[v1][v2];[v2]reverse[v3];[v1][v3]concat=n=2:v=1:a=0[outv]" \
  -map "[outv]" \
  -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -an \
  "$OUTPUT"

echo "Done → $OUTPUT"
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1 "$OUTPUT"
