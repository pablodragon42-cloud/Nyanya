#!/usr/bin/env bash
# Собирает из исходной озвучки (MP3):
#   audio/VO_master_timed_48k.wav — озвучка с паузами по мастер-таймлайну (класть на таймлайн с 00:00)
#   audio/vo_scenes/sceneN_vo.wav — сырые фрагменты по сценам
#   subtitles_ru.srt              — субтитры по мастер-таймлайну
# Использование (из папки earth_stop_5s): bash src/build_audio.sh путь/к/озвучке.mp3
set -euo pipefail
SRC="${1:?укажите путь к MP3 озвучки}"
cd "$(dirname "$0")/.."
mkdir -p audio/vo_scenes
FC="$(python3 src/timeline.py ffmpeg x)"
ffmpeg -hide_banner -loglevel error -y -i "$SRC" -filter_complex "$FC;[out]aresample=48000[o]" -map "[o]" \
  -ac 1 -c:a pcm_s16le audio/VO_master_timed_48k.wav
python3 src/timeline.py scenes | while read -r n a b _ _; do
  ffmpeg -nostdin -hide_banner -loglevel error -y -i "$SRC" -af "atrim=$a:$b,asetpts=PTS-STARTPTS,aresample=48000" \
    -ac 1 -c:a pcm_s16le "audio/vo_scenes/scene${n}_vo.wav"
done
python3 src/timeline.py srt subtitles_ru.srt
echo "OK: audio/VO_master_timed_48k.wav, audio/vo_scenes/*.wav, subtitles_ru.srt"
