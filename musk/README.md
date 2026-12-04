# Сын Илона Маска: исходники YouTube Shorts

Вертикальный 2D-мультфильм: 1080×1920, 30 fps, 65,5 с. Нарисован кодом на Canvas.
Готовое видео лежит в корне репозитория: `syn_ilona_maska_9x16.mp4`, обложки там же: `syn_ilona_maska_oblozhka_1.jpg` и `_2.jpg`.
Озвучка `voice.mp3` идёт в итоговый файл без изменений. Музыка и эффекты только подложены под неё.

| Файл | Что внутри |
|---|---|
| `transcribe.py` | пословные тайминги озвучки (faster-whisper) → `words.json` |
| `build_subs.py` | текст сценария + тайминги → субтитры `subs.js` (ключевые слова, цвета) |
| `lib.js` | камера, тряска, контуры, радиальные фоны, спидлайны, вспышки |
| `chars.js` | герой (малыш → подросток), Илон, мама, медсестра, учительница, одноклассники |
| `props.js` | ракета, электромобиль, робот, Марс, телефон, деньги, окна-попапы, стрелки, штампы |
| `scenes.js` | фоны и 27 шотов по таймингу речи, субтитры, финальный вопрос |
| `sound.py` | фоновая музыка и эффекты, сведение под голос → `mix.wav` |
| `render.js` | рендер кадров через Playwright + ffmpeg |
| `cover.js`, `cover.html`, `cover_render.js` | обложки 1080×1920: `node cover_render.js out a b` |
| `stills.js` | отдельные кадры для проверки: `node stills.js out 12.5 47.3` |

Пересборка:

```bash
python3 transcribe.py && python3 build_subs.py
python3 sound.py
node render.js 4
ffmpeg -i build/video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart ../syn_ilona_maska_9x16.mp4
```

Если заменить озвучку, нужно заново прогнать `transcribe.py` и `build_subs.py` и сверить времена шотов в `scenes.js`.
