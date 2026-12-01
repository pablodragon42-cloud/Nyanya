# Пеннивайз выбрал не того — исходники мультфильма

Вертикальный 2D-мультфильм (1080×1920, 30 fps, 49 с), нарисованный кодом на Canvas.
Готовое видео лежит в корне репозитория: `pennywise_vybral_ne_togo_9x16.mp4`.

| Файл | Что внутри |
|---|---|
| `lib.js` | камера, тряска, контуры, радиальные фоны, спидлайны, вспышки |
| `chars.js` | Саня, Дима и клоун: позы, мимика, squash & stretch |
| `scenes.js` | 26 шотов по таймингу озвучки, плашки рассказчика, баблы |
| `envelope.py` | громкость озвучки по кадрам → `env.js` (для липсинка) |
| `sound.py` | музыка (шкатулка-вальс, тромбон) и эффекты, сведение под голос → `mix.wav` |
| `render.js` | рендер кадров через Playwright + ffmpeg |
| `stills.js` | отдельные кадры для проверки: `node stills.js out 5.3 19.5` |

Пересборка:

```bash
python3 envelope.py && python3 -c "import json;open('env.js','w').write('window.ENV='+json.dumps(json.load(open('env.json')))+';')"
python3 sound.py
node render.js 3
ffmpeg -i build/video.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -shortest ../pennywise_vybral_ne_togo_9x16.mp4
```

Тайминги реплик берутся из пауз в `voice.mp3` (массив `VOICE` в `scenes.js`).
Если перезаписать озвучку, нужно обновить этот массив и времена шотов.
