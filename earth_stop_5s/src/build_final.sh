#!/usr/bin/env bash
# Склейка отрендеренных частей видео, мастеринг звука (−14 LUFS, TP −1 dBTP) и мультиплексирование.
# Использование: src/build_final.sh <каталог_с_частями p0.mp4..pN.mp4> <выходной.mp4>
set -euo pipefail
PARTS=${1:?parts dir}; OUT=${2:?out mp4}
HERE=$(cd "$(dirname "$0")/.." && pwd)
[ -n "${SKIP_MIX:-}" ] && [ -f "$HERE/audio/mix_premaster.wav" ] || python3 "$HERE/src/build_mix.py" "$HERE"
ls "$PARTS"/p*.mp4 | sort -V | sed "s|^|file '|; s|$|'|" > "$PARTS/list.txt"
ffmpeg -nostdin -y -hide_banner -loglevel error -f concat -safe 0 -i "$PARTS/list.txt" -c copy "$PARTS/video_only.mp4"
# двухпроходный loudnorm
J=$(ffmpeg -nostdin -hide_banner -i "$HERE/audio/mix_premaster.wav" -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -y -hide_banner -loglevel error -i "$HERE/audio/mix_premaster.wav" \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -ar 48000 "$HERE/audio/final_mix_48k.wav"
ffmpeg -nostdin -y -hide_banner -loglevel error -i "$PARTS/video_only.mp4" -i "$HERE/audio/final_mix_48k.wav" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$OUT"
ffmpeg -nostdin -hide_banner -i "$OUT" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A8 "Integrated loudness" | grep -E "I:|Peak:"
