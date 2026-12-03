# Что, если Земля остановится на 5 секунд? План производства

**Low Poly 3D · научно-популярный ролик для YouTube · 16:9 · 1920×1080 · 2:19.7**

> Документ собирается из `src/shots.yaml` скриптом `src/render_plan.py`. Правки по кадрам вносите в YAML и пересобирайте документ: тогда план, CSV-шотлист и таймкоды не разойдутся.

**Содержание**

0. Паспорт проекта и озвучка
1. Визуальная библия
2. Референсы (сгенерировать первыми)
3. Дизайн-система информационных карточек
4. Пайплайн производства
5. Сцены и кадры (33 кадра с промптами)
6. Звук и сведение
7. Монтаж: чек-лист и экспорт
8. Научная корректность
9. Файлы проекта

---

## 0. Паспорт проекта и озвучка

| Параметр | Значение |
|---|---|
| Формат | YouTube, 16:9, 1920×1080, 24 fps, прогрессивная развёртка |
| Длительность | **2:19.7**: озвучка 1:51.7 + смысловые паузы 16.0 с + вопрос и финальный титр 12.0 с |
| Сцены и кадры | 6 сцен, 33 кадра по 3.0–6.2 с (в среднем около 4 с) |
| Стиль | Low Poly 3D + 2D motion graphics (полупрозрачные карточки) |
| Озвучка | Приложенный MP3 — это мастер. Он нарезан и разложен по таймлайну с паузами: `audio/VO_master_timed_48k.wav` |
| Аниматик | `animatic_slates.mp4`: слайды всех 33 кадров с таймкодами на мастер-озвучке, основа для монтажа |
| Субтитры | `subtitles_ru.srt`, по мастер-таймлайну |
| Шрифты | Unbounded (заголовки и цифры), Manrope (текст), JetBrains Mono (таймер). Все бесплатные (Google Fonts, лицензия OFL) и с кириллицей |

### 0.1 Озвучка: две важные находки

**1. Запись отличается от TXT по формулировкам.** MP3 расшифрован с пословными таймкодами. Смысл каждой сцены совпадает с TXT, но текст местами другой (таблица ниже). **План синхронизирован с записью**, потому что в ролике звучит именно она. Тексты карточек взяты только из формулировок TXT и записи, новых фактов в них нет.

**2. Длительность.** В TXT заявлено 3:25, а запись длится 1:51.7. Даже дословная перезапись по TXT при нормальном темпе даст около 2 минут: в тексте примерно 250 слов. Если растянуть ролик паузами до 3 минут и больше, он станет вялым. Поэтому заложено 16 секунд **смысловых** пауз (удары, тишина, время на чтение карточек, переходы) и 12 секунд финала. Итог: 2:19.7. Чтобы получить 3 минуты и больше, нужен дополнительный текст с новыми фактами, а придумывать их нельзя по условиям задания.

| Сцена | Текст в TXT | Текст в записи (MP3), по которому собран план |
|---|---|---|
| 1 | совпадает | совпадает |
| 2 | «На экваторе поверхность движется со скоростью примерно 1670 километров в час.» | «На экваторе скорость её поверхности составляет примерно 1670 километров в час.» |
| 2 | «Это называется инерцией — тело продолжает двигаться, пока внешняя сила не изменит его движение.» | «Это называется инерцией. Простыми словами, всё продолжает двигаться, даже если поверхность под ним резко остановилась.» |
| 3 | «Океаны тоже обладают инерцией. Вода не смогла бы мгновенно остановиться вместе с поверхностью планеты. Возникли бы огромные перемещения водных масс. При таком невероятном сценарии прибрежные районы оказались бы в серьёзной опасности.» | «А теперь представь, что произойдёт с океанами. Вода не смогла бы мгновенно остановиться вместе с планетой. Огромные массы воды продолжили бы движение, создавая катастрофические последствия для прибрежных территорий.» |
| 4 | «А теперь вспомним про воздух. Атмосфера тоже движется вместе с Землёй. Если поверхность планеты внезапно остановится, воздух продолжит движение по инерции. Возникли бы экстремальные ветры. Это стало бы ещё одной причиной глобальной катастрофы.» | «Но океан — это ещё не всё. Вокруг Земли находится огромная атмосфера. И она тоже движется вместе с планетой. Если поверхность Земли внезапно остановится, воздух продолжит двигаться по инерции. Возникли бы экстремальные ветры, способные вызвать масштабные разрушения.» |
| 5 | «…Но это не значит, что всё вернётся на свои места. Движение океанов и атмосферы, а также последствия резкой остановки никуда не исчезнут. И даже пять секунд такого события могли бы иметь катастрофические последствия.» | «А теперь самое интересное. Допустим, через пять секунд Земля снова начинает вращаться. Думаешь, всё вернётся на свои места? Нет. Океаны и атмосфера не остановятся мгновенно. Последствия такого события никуда не исчезнут. Даже пять секунд могло бы хватить для катастрофы планетарного масштаба.» |
| 6 | «…Но теперь ты знаешь: даже привычное вращение нашей планеты — одна из причин, почему на ней возможна жизнь. А что, если следующим исчезнет Луна?» | «…Но теперь ты знаешь, насколько важным является обычное вращение нашей планеты. А теперь представь другое. Что, если однажды исчезнет Луна?» |

- Определение инерции на карточке взято **из TXT**, как требует задание: «Тело сохраняет своё движение, если внешняя сила его не изменила». Оно не противоречит записи.
- Фразы из TXT, которой нет в записи («вращение — одна из причин, почему на ней возможна жизнь»), на экране тоже нет.
- Если решите перезаписать озвучку дословно по TXT, структура кадров сохранится, изменятся только таймкоды. Поправьте таблицу `CLIPS` в `src/timeline.py`, затем запустите `src/build_audio.sh` и `src/render_plan.py`.
- Расшифровка сделана автоматически (Whisper) и сверена с TXT по смыслу. Перед финальным монтажом прослушайте субтитры.

### 0.2 Мастер-таймлайн

| Сцена | Таймкод | Длит. | Кадры | Клипы озвучки |
|---|---|---|---|---|
| 1. Земля замирает | 00:00.0–00:23.4 | 23.4 с | 1.1–1.6 (6) | C01–C03 |
| 2. Почему всё продолжит двигаться? | 00:23.4–00:49.6 | 26.2 с | 2.1–2.6 (6) | C04–C07 |
| 3. Что будет с океанами? | 00:49.6–01:05.2 | 15.6 с | 3.1–3.4 (4) | C08–C09 |
| 4. Атмосфера не остановится | 01:05.2–01:25.6 | 20.4 с | 4.1–4.5 (5) | C10–C11 |
| 5. А если Земля снова запустится? | 01:25.6–01:49.6 | 24.0 с | 5.1–5.6 (6) | C12–C15 |
| 6. Финал | 01:49.6–02:19.7 | 30.1 с | 6.1–6.6 (6) | C16–C17 + финальный титр |
| **Итого** | 00:00.0–02:19.7 | 139.7 с | 33 | C01–C17 |

### 0.3 Нарезка озвучки

Исходный MP3 разрезан по естественным паузам диктора. Перед клипами вставлены паузы, они уже есть в `audio/VO_master_timed_48k.wav`. Если положить этот файл на таймлайн с 00:00, все таймкоды документа совпадут. Сырые фрагменты по сценам, без добавленных пауз, лежат в `audio/vo_scenes/`.

| Клип | Сцена | Исходный MP3 (с) | Мастер-таймлайн | Пауза перед | Зачем пауза |
|---|---|---|---|---|---|
| C01 | 1 | 0.00–6.92 | 00:03.0–00:09.9 | 3.0 с | холодное открытие: пролёт в космосе |
| C02 | 1 | 6.92–10.91 | 00:11.3–00:15.3 | 1.4 с | глухой удар и тишина после остановки |
| C03 | 1 | 10.91–17.43 | 00:16.1–00:22.6 | 0.8 с | титр «5 СЕКУНД» держится + наезд |
| C04 | 2 | 17.43–25.94 | 00:23.6–00:32.1 | 1.0 с | whip-pan, переход в сцену 2 |
| C05 | 2 | 25.94–33.65 | 00:32.7–00:40.5 | 0.6 с | время дочитать карточку «1670 КМ/Ч» |
| C06 | 2 | 33.65–35.87 | 00:40.5–00:42.7 | 0.0 с | — |
| C07 | 2 | 35.87–41.94 | 00:43.0–00:49.0 | 0.3 с | естественный вдох |
| C08 | 3 | 41.94–45.12 | 00:50.2–00:53.4 | 1.2 с | куб приземляется + «водяной» переход |
| C09 | 3 | 45.12–55.73 | 00:53.8–01:04.4 | 0.4 с | естественный вдох |
| C10 | 4 | 55.73–63.88 | 01:05.4–01:13.6 | 1.0 с | вал у побережья, взлёт сквозь облака |
| C11 | 4 | 63.88–74.30 | 01:14.1–01:24.5 | 0.5 с | смена кадра 4.2 → 4.3 |
| C12 | 5 | 74.30–76.48 | 01:26.0–01:28.2 | 1.5 с | пик ветра → обрыв в тишину космоса |
| C13 | 5 | 76.48–80.60 | 01:28.6–01:32.7 | 0.4 с | таймер тикает |
| C14 | 5 | 80.60–83.80 | 01:33.3–01:36.5 | 0.6 с | звук «запуска» Земли |
| C15 | 5 | 83.80–95.04 | 01:37.2–01:48.4 | 0.7 с | тишина после «Нет.» |
| C16 | 6 | 95.04–106.43 | 01:50.0–02:01.4 | 1.6 с | музыкальный пик → спокойный переход |
| C17 | 6 | 106.43–111.73 | 02:02.4–02:07.7 | 1.0 с | Луна выходит из-за Земли |
| финал | 6 | — | 02:07.7–02:19.7 | 12.0 с | вопрос на экране 3 с + затемнение 1 с + титр канала 8 с |

---

## 1. Визуальная библия

### 1.1 Стилевое ядро

Каждый промпт изображения в этом документе уже заканчивается этим хвостом. Не меняйте его ни в одной генерации:

```text
low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

Негативный промпт для генераторов, которые его поддерживают:

```text
photorealistic, realistic textures, smooth high-poly surfaces, 2D cartoon, flat vector illustration, anime, sketch, line art, text, letters, numbers, captions, subtitles, watermark, logo, blood, injuries, gore, victims, graphic destruction, debris, distorted geometry, melting shapes, extra limbs, noisy grain, overexposed
```

Хвост, который добавлен к каждому промпту анимации:

```text
Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

- **Midjourney:** допишите `--ar 16:9`, `--sref <ссылка на R1>` (стиль) и ссылку на объект или персонажа (`--oref` или `--cref`, в зависимости от версии) на R4 для кадров с героем.
- **Другие генераторы:** соотношение сторон 16:9 и прикреплённые референсы из раздела 2.

### 1.2 Палитра

| Роль | HEX | Где используется |
|---|---|---|
| Космос, основной тон | `#0A1030` | фон всех космических планов |
| Космос, низ градиента | `#1B1446` | градиент к фиолетовому |
| Туманность | `#1FB5B0` (10–20%) | дальний план космоса |
| Океан, глубина | `#1F4FD1` | Земля, океаны, тележка |
| Океан, мелководье | `#22C3C9` | Земля, волны, вода в схемах |
| Суша, лес | `#2FA84F` | материки |
| Суша, светлая зелень | `#7DCB4A` | материки, деревья |
| Пустыни и горы | `#F29E4C` | материки |
| Порода и кора | `#B5653A` | разрез бассейна, кора |
| Мантия / ядро | `#FF7A2F` / `#FFC93C` | разрез Земли |
| Лёд и облака | `#F2F8FF` | полярные шапки, облака |
| Свечение атмосферы | `#6FE3FF` | ореол, слои атмосферы |
| Луна, свет / тень | `#A9A7C7` / `#6E6A98` | Луна |
| Герой: худи / брюки / кожа / волосы | `#FFA62B` / `#1FA4A9` / `#E8B48A` / `#4A2E1F` | персонаж |
| Интерьер: диван / подушки / дерево | `#2BB3A8` / `#FF8A3D` / `#C98B55` | гостиная |
| Пляж | `#F7D58B` | побережье |
| UI-панель | `#0B1A3A` (55–65%) | фон карточек |
| UI-циан | `#5CE1FF` | обводки, метки «стоп», нейтральные стрелки |
| UI-оранжевый | `#FF8A3D` | всё, что продолжает двигаться (инерция) |
| Янтарный | `#FFC23D` | только предупреждение ⚠ |
| Коралловый | `#FF5A5F` | только штамп ✕ |
| Текст | `#FFFFFF` / `#BFD7FF` | основной и вторичный текст |

### 1.3 Свет и камера

- **Космос.** Тёплое «солнце» сверху слева (`#FFE3B0`), терминатор справа, холодный циановый контровой свет по краю атмосферы, лёгкая объёмная дымка.
- **Интерьер.** Тёплая лампа (`#FFC78A`) и закатный свет из окна (оранжевый и фиолетовый), мягкие тени.
- **Схемы и лаборатория.** Студийный свет: тёплый ключевой, холодный контровой, мягкие тени, без пересветов.
- **Город и побережье.** Дневной кинематографический боковой свет, длинные тени.
- **Камера всегда в движении**, кроме намеренных стоп-моментов. Даже на «статичных» планах есть дрейф 1–3% кадра в секунду. Оптика: космос «35–50 мм», интерьер «28–35 мм», диорамы с эффектом tilt-shift. Глубина резкости мягкая.

### 1.4 Hero-ассеты: одинаковые во всех сценах

- **Земля.** Гранёная сфера примерно на 1 280 граней (икосфера, 3 подразделения). Материки приподняты на 1–2% радиуса, затенение плоское. Океан в два тона (глубина и мелководье), полярные шапки белые. Облака — отдельные «пухлые» low-poly кластеры на высоте около 1.03 R. Атмосфера — тонкая полупрозрачная циановая оболочка на 1.06 R со свечением по краю (френель). Ось слегка наклонена. **Основной ракурс:** Европа, Африка и Атлантика, север вверху. **Вращение всегда слева направо**, с запада на восток.
- **Луна.** Гранёный шар примерно на 320 граней, серо-лавандовый, с плоскими вмятинами-кратерами и холодным контровым светом. Видимый размер около 1/4 Земли (художественное допущение).
- **Герой.** Low-poly человечек с округлыми коренастыми пропорциями, ростом около 4 голов. Лицо — глаза-точки и брови: эмоции передаются бровями и пластикой. Короткие тёмно-каштановые гранёные волосы, горчично-оранжевое худи, бирюзовые брюки, белые кеды. Возраст и пол нейтральные. Персонаж одинаковый во всех кадрах, генерировать только с референсом R4.
- **Гостиная.** Бирюзовый диван с оранжевыми подушками **слева**, большое окно с закатом и гранёным силуэтом города **справа**. Деревянный столик с попкорном и керамической кружкой, ноутбук, торшер, растение.
- **Лаборатория инерции.** Градиентный фон от тёмно-синего к бирюзовому, матовый пол со светящейся сеткой. Рельсы слева направо, синяя тележка (`#1F4FD1` с бирюзовой окантовкой), оранжевый куб с фаской, тёмный стопор, мягкий мат.
- **Побережье.** Песчаный пляж, белые домики с оранжевыми крышами, маяк в полоску, пальмы, деревянный пирс. **Без людей.**
- **Миниатюрный город.** Кубические дома (белые, бирюзовые, оранжевые), деревья-конусы, парк, ветряки, флаги. **Без людей.**
- **Диорама-плитка** (2.4 и 5.3). Парящий кусок поверхности с травой и дорожкой. Объекты: деревянный ящик, светящаяся бирюзовая фигурка-пиктограмма, белое облачко.

### 1.5 Правила непрерывности

1. **Направление вращения.** Земля всегда вращается слева направо (север вверху). Если генератор выдал обратное вращение, разверните клип (Reverse), но **не отражайте его по горизонтали**: зеркало переворачивает материки.
2. **Направление инерции — восток, то есть вправо по экрану, во всех сценах.** Это касается предметов в комнате (1.6), куба (2.6), воды (3.2–3.3) и ветра (4.4–4.5). Стрелки инерции всегда оранжевые и смотрят вправо.
3. **Цветовой код графики.** Оранжевый — то, что продолжает двигаться. Бирюзовый — поверхность, «стоп» и нейтральные подписи. Янтарный — только ⚠. Коралловый — только ✕.
4. **Свет в космосе** всегда сверху слева, терминатор справа. Исключение — кадр 6.3, где терминатор специально проходит по диску.
5. **Одна и та же Земля.** Каждый космический кадр генерировать с референсом R1 (для разреза — с R2). Материки и облака не должны «плыть» между кадрами.
6. **Один герой** в одной одежде (R4), **одна раскладка комнаты** (R5).
7. **Склейки на движении.** Направление движения камеры на выходе из кадра совпадает с направлением на входе в следующий (см. поле «Переход» у каждого кадра).
8. **Текст никогда не генерируется нейросетью.** Все надписи добавляются в монтаже (п. 4 «Важно для монтажа» в TXT).

### 1.6 Цветовой сценарий

| Сцена | Доминанта | Настроение |
|---|---|---|
| 1. Земля замирает | индиго и фиолет космоса + тёплый закат комнаты | уют, затем шок |
| 2. Почему всё продолжит двигаться? | кобальт, чистый бирюзовый, белый «лабораторный» | ясность, любопытство |
| 3. Что будет с океанами? | глубокий синий, бирюза, янтарные акценты | тревога |
| 4. Атмосфера не остановится | небесный циан, белые потоки, тёплый город | масштаб, сила |
| 5. А если Земля снова запустится? | индиго + бирюзовые импульсы | драма, кульминация |
| 6. Финал | тёплый закат, спокойный космос, лаванда Луны | облегчение, загадка |

---

## 2. Референсы: сгенерировать первыми

Порядок: R1 → R2 → R3 → R4 → R5–R8. Из каждой генерации выберите один лучший вариант, сохраните его seed и используйте как image reference или style reference во всех кадрах с этим объектом (колонка «Где используется»).

| Реф. | Объект | Где используется |
|---|---|---|
| R1 | Земля (hero) | все космические кадры |
| R2 | Земля в разрезе | 4.2, 4.3 |
| R3 | Луна | 6.4, 6.5 |
| R4 | Герой (лист персонажа) | 1.2, 1.5, 1.6, 6.1, 6.2 |
| R5 | Гостиная | 1.2, 1.5, 1.6, 6.1, 6.2 |
| R6 | Лаборатория инерции | 2.5, 2.6 |
| R7 | Побережье | 3.4 |
| R8 | Миниатюрный город | 4.5, 6.2 (вид из окна) |

**R1. Земля (hero)**
```text
Hero reference of a low poly planet Earth, perfectly centered on a deep indigo background, north up, faceted Africa, Europe and the Atlantic ocean facing the camera, about 1300 flat-shaded triangular faces, continents slightly raised, two-tone faceted ocean in cobalt blue and turquoise, green and light green forests, warm orange deserts and mountains, white faceted polar caps, separate chunky low poly white clouds floating just above the surface, thin semi-transparent glowing cyan atmosphere shell with a fresnel rim, sunlight from the upper left, soft terminator on the right, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R2. Земля в разрезе**
```text
The same low poly planet Earth with a wedge-shaped cutaway section removed like an orange slice, revealing faceted inner layers: thin brown crust, thick orange mantle, glowing yellow-orange core, surrounded by two or three semi-transparent faceted light blue atmosphere shells at increasing distance, white chunky clouds in the first shell, deep indigo background, soft volumetric light from the left, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R3. Луна**
```text
Hero reference of a low poly Moon, centered on a deep indigo background, about 320 flat-shaded triangular faces, grey-lavender color palette, flat faceted crater dents, cool bluish rim light from the right, soft warm key light from the upper left, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R4. Герой: лист персонажа**
```text
Character turnaround sheet of a stylized low poly character with chunky rounded proportions about four heads tall, simple dot eyes and small expressive eyebrows, short dark brown faceted hair, mustard orange hoodie, teal trousers, white sneakers, gender-neutral and friendly, shown in front view, three-quarter view, side view and back view, plus three small expression heads: calm, surprised, relieved, neutral light grey background, even studio lighting, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R5. Гостиная**
```text
Empty cozy low poly living room at dusk, turquoise faceted sofa with orange cushions on the left, wooden coffee table with a bowl of popcorn, a ceramic mug and a laptop, floor lamp with warm light, potted plant, big window on the right with an orange and violet sunset sky and a faceted city skyline, soft warm shadows, wide establishing shot, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R6. Лаборатория инерции**
```text
Minimalist low poly science lab stage, soft gradient backdrop from navy to teal, matte floor with a subtle glowing cyan grid, a straight rail track running left to right, a low poly cobalt blue cart platform with turquoise trim on the rails, a faceted orange cube with beveled edges on top of the cart, a dark stopper block and a soft grey cushion pad at the right end, warm key light and cool rim light, wide side view, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R7. Побережье**
```text
Stylized low poly coastline seen from the sea, sandy faceted beach, small white houses with orange roofs, a red and white striped lighthouse, palm trees, a wooden pier, faceted turquoise and cobalt waves in the foreground, chunky white clouds, bright daylight with warm side light, no people, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**R8. Миниатюрный город**
```text
Miniature low poly city diorama with tilt-shift look, blocky buildings in white, teal and orange, rounded cone-shaped trees, a small park, wind turbines on a hill, flags on poles, chunky white clouds above, bright cinematic daylight, no people, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

---

## 3. Дизайн-система информационных карточек

Карточки дополняют 3D-анимацию, а не закрывают её. Одновременно на экране не больше двух информационных элементов, бейдж в углу не считается. Все элементы сделаны в одном дизайне.

### 3.1 Типы элементов

| Тип | Назначение | Пример из ролика | Размер на 1920×1080 |
|---|---|---|---|
| **A** | карточка-число | «≈ 1670 КМ/Ч» + подпись | 620×300 px, цифры 150 px |
| **B** | карточка-определение | «ИНЕРЦИЯ» + определение | 760×300 px; мини-версия 380×90 px |
| **C** | подпись к схеме | «ВОДА ПРОДОЛЖАЕТ ДВИЖЕНИЕ» | текст 64–72 px + анимированное подчёркивание |
| **D** | метка-пилюля с выноской | «ЭКВАТОР», «⏸ ПОВЕРХНОСТЬ: СТОП» | высота 48 px, текст 26–30 px |
| **E** | таймер | «00:05» → «00:00» | цифры 120 px в кольце-шкале Ø 260 px |
| **F** | титр-удар | «5 СЕКУНД», «А ЧТО, ЕСЛИ ИСЧЕЗНЕТ ЛУНА?» | «5» — 420 px, слова 120–140 px |
| **G** | бейдж | «СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ» | высота 40 px, текст 22–24 px |

### 3.2 Панель («стекло»)

- Заливка `#0B1A3A` с непрозрачностью 55–65% + размытие фона 24 px (Backdrop Blur или размытая копия фона под маской).
- Обводка 1.5 px `#7FE7FF` с непрозрачностью 50%. Внутренний блик сверху: градиент от белого 10% к 0.
- Скругление 24 px у A и B; у D и G края полностью скруглены.
- Акцентная полоса 6 px `#FF8A3D` слева у A и B.
- Тень: смещение 12 px, размытие 40 px, чёрный 30%.
- Внутренние поля 32 px. Иконки линейные, 2.5 px, белые (в стиле Lucide или Phosphor).

### 3.3 Типографика

- Заголовки и цифры: **Unbounded Bold/Black**, ВЕРХНИЙ РЕГИСТР, трекинг +2%.
- Текст: **Manrope SemiBold** 34–40 px, межстрочный интервал 1.25, цвет `#EAF4FF`. Не больше 2 строк по ~35 знаков.
- Метки: **Manrope Bold** 26–30 px, верхний регистр, трекинг +8%.
- Таймер: **JetBrains Mono Bold**. Моноширинные цифры не «прыгают».
- Значки ⏸ ⏪ ✕ ⚠ ↻ → в текстах карточек — это **иконки**. Рисуйте их векторными иконками (Lucide, Phosphor или Shape Layer), а не набирайте символами: во многих шрифтах, включая Unbounded и Manrope, этих глифов нет, и вместо них появится пустой квадрат.

### 3.4 Анимация (24 fps)

- **Появление**, 12 кадров: непрозрачность 0 → 100%, масштаб 94 → 100%, размытие 12 → 0 px, сдвиг по вертикали +20 → 0 px, кривая ease-out (cubic). Иконки — с лёгким перелётом (back, 1.2).
- **Текст** появляется построчно по маске, с задержкой 3 кадра между строками. Заголовки — по буквам, 2 кадра на букву, но не дольше 0.5 с.
- **Цифры** — счётчик (number roll) за 18 кадров с замедлением в конце.
- **Стрелки** — прорисовка (Trim Paths) за 10 кадров + бегущий пунктир. Толщина 8 px, концы скруглённые.
- **Перечёркивание** — линия 6 px `#FF8A3D` за 6 кадров.
- **Исчезновение**, 8 кадров: непрозрачность → 0, масштаб → 98%, размытие 0 → 8 px.
- **Время на экране** — не меньше 1 с + 0.3 с на каждое слово.
- **Карточки «живые»:** лёгкое покачивание ±4 px с периодом 4 с и параллакс относительно 3D-фона (трекинг камеры или 2.5D). Карточка не должна выглядеть приклеенной.

### 3.5 Компоновка

- Все элементы — внутри зоны безопасности 90% (отступы 96 px по бокам, 54 px сверху и снизу).
- Нижние 15% кадра держать свободными под субтитры YouTube. Исключение — финальный титр.
- Карточки не перекрывают центр Земли и главное действие: только правая или левая треть или верх кадра.
- Последние 8 секунд (кадр 6.6) — только зоны под элементы конечной заставки YouTube.

### 3.6 Звуковой UI-кит (один на весь ролик)

- **Появление карточки** — мягкий стеклянный «пинг» + воздушный whoosh, на 18 dB тише голоса.
- **Метка-пилюля** — короткий «поп» или щелчок.
- **Титр-удар** — импакт с хвостом и reverse swell за 0.5 с до него.
- **Счётчик** — быстрые тики и финальный «динь».
- **Перечёркивание** — короткий «скретч».

### 3.7 Все надписи ролика (для вычитки)

| Кадр | Текст на экране |
|---|---|
| 1.4 | ЧАС (перечёркнуто) · МИНУТА (перечёркнуто) · **5 СЕКУНД** |
| 1.5 | ? (иконка) |
| 2.1 | ОСЬ ВРАЩЕНИЯ |
| 2.2 | ЭКВАТОР · **≈ 1670 КМ/Ч** · Скорость вращения поверхности на экваторе |
| 2.3 | → → (стрелки) |
| 2.4 | ПРЕДМЕТЫ · ЛЮДИ · АТМОСФЕРА · ⏸ ПОВЕРХНОСТЬ: СТОП |
| 2.5–2.6 | **ИНЕРЦИЯ** · Тело сохраняет своё движение, если внешняя сила его не изменила · v → · ⏸ ПЛАТФОРМА: СТОП · → КУБ ДВИЖЕТСЯ ДАЛЬШЕ |
| 3.2–4.5 | СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ (бейдж, 00:54.0–01:24.5) |
| 3.2 | СУША: СТОП · ВОДА → |
| 3.3 | **ВОДА ПРОДОЛЖАЕТ ДВИЖЕНИЕ** |
| 3.4 | ⚠ ПРИБРЕЖНЫЕ ТЕРРИТОРИИ |
| 4.2 | АТМОСФЕРА · ↻ ВМЕСТЕ С ПЛАНЕТОЙ |
| 4.3 | ⏸ ПОВЕРХНОСТЬ: СТОП |
| 4.4 | **АТМОСФЕРА ОБЛАДАЕТ ИНЕРЦИЕЙ** |
| 4.5 | ЭКСТРЕМАЛЬНЫЕ ВЕТРЫ |
| 5.1–5.2 | 00:05 · 00:04 · 00:03 · 00:02 · 00:01 · 00:00 |
| 5.3 | ⏪ ? · ✕ |
| 5.4 | ОКЕАНЫ ↻ · АТМОСФЕРА ↻ |
| 5.6 | 5 СЕКУНД (полупрозрачная метка) |
| 6.1 | МЫСЛЕННЫЙ ЭКСПЕРИМЕНТ |
| 6.4 | ЛУНА · Следующий мысленный эксперимент |
| 6.5 | А ЧТО, ЕСЛИ / **ИСЧЕЗНЕТ ЛУНА?** |
| 6.6 | [название канала] · «Гипотетический сценарий. Реальные последствия зависят от того, как именно и насколько быстро происходила бы остановка. Визуализация схематична.» |

---

## 4. Пайплайн производства

### 4.1 Порядок работы

1. Создать проект 1920×1080, 24 fps, 48 кГц. Положить `audio/VO_master_timed_48k.wav` на таймлайн с 00:00, а `animatic_slates.mp4` — на видеодорожку поверх. Это скелет ролика: каждый кадр уже стоит на своём месте и показывает свой номер.
2. Сгенерировать и утвердить референсы R1–R8 (раздел 2).
3. Сгенерировать стартовые кадры по полю «Промпт изображения» с референсами. Для кадров с полем «Финальный кадр» сгенерировать и его.
4. Анимировать по полю «Промпт анимации» (image-to-video). Генерировать 5-секундные клипы; для 2.2 и 5.6 — 10-секундные с последующей обрезкой. Делать 2–4 варианта и выбирать лучший.
5. Заменять слайды аниматика готовыми клипами точно по таймкодам.
6. Добавить монтажные эффекты (раздел 4.3): стоп-кадры, speed ramp, тряску, склейки.
7. Добавить карточки и надписи (раздел 3) в After Effects, Fusion или CapCut.
8. Собрать звук: музыка, атмосферы, SFX, сведение (раздел 6).
9. Выполнить цветокоррекцию в единый стиль и экспорт (раздел 7).

### 4.2 Инструменты (любой вариант)

- **Изображения:** Midjourney (`--ar 16:9`, `--sref` на R1, ссылка на персонажа на R4), Flux (Kontext — для правок с сохранением объекта), Ideogram, GPT-image, Leonardo.
- **Видео из изображения:** Kling (режим start/end frame — для 1.5, 2.6, 6.2), Runway (референсы), Luma (keyframes), Google Veo, Hailuo/MiniMax. Звук генерации отключать: весь звук собирается отдельно.
- **Монтаж:** DaVinci Resolve (монтаж + Fusion + Fairlight) или Premiere Pro + After Effects. Облегчённый вариант — CapCut Desktop.
- **3D (по желанию):** Blender, бесплатно (см. 4.4).

### 4.3 Монтажные приёмы

- **Резкая остановка Земли** (1.3, 2.3, 4.3): стоп-кадр + тряска камеры на 4–8 кадров + вспышка свечения. В звуке — удар, затем тишина.
- **Повторный запуск** (5.2): стоп-кадр → speed ramp 0 → 100% за 12 кадров + толчок камеры + световое кольцо.
- **Неправильное направление вращения:** Reverse, а не Flip.
- **Клип короче нужного:** Optical Flow или интерполяция кадров до 80% скорости, либо функция extend в генераторе. **Клип длиннее:** обрезать по лучшему фрагменту.
- **«Поверхность стоп, оболочка движется дальше»** (2.3, 3.2, 4.3): два слоя — замороженная планета и движущийся слой облаков или потоков (режим Screen или Add) + Directional Blur.
- **Склейки на движении** (whip-pan, match-cut, проход сквозь экран или окно): 4–6 кадров motion blur на стыке.
- **Тряска камеры только здесь:** 1.3, 1.4 (титр), 2.3, 3.3, 3.4, 4.3, 4.5, 5.2, 5.3. Во всех остальных кадрах камера движется плавно.
- **Параллакс карточек:** привязать карточки к 3D-трекингу (Camera Tracker) или вручную добавить смещение на 1–2% вслед за камерой.
- **Единый грейд:** тёплые света и бирюзовые тени, лёгкое свечение (Glow, порог 80%), виньетка 10–15%. Плёночное зерно не нужно: low poly любит чистоту.

### 4.4 Гибридный вариант: Blender для кадров с точной физикой

Кадры, где важны точная остановка, синхрон и физика: **1.3, 2.1, 2.3, 2.6, 4.2–4.3, 5.2**. Их надёжнее отрендерить в 3D, а остальное сделать генерацией.

- **Земля:** Add → Ico Sphere (Subdivisions 3–4). В режиме Edit выделить грани материков и выдавить их по нормалям на 0.01–0.02 (Extrude along normals), затем Shade Flat. Материалы назначить по граням: океан в два тона, суша, пустыни, лёд.
- **Облака:** несколько Ico Sphere (Subdivisions 1), сгруппировать в кластеры, Shade Flat, белый материал с лёгким Emission.
- **Атмосфера:** копия сферы с масштабом 1.06, материал Transparent + Emission через Layer Weight / Fresnel, цвет `#6FE3FF`.
- **Разрез (4.2):** Boolean Difference клином. Внутренние слои — вложенные сферы: кора, мантия, ядро с Emission.
- **Остановка:** ключи вращения по оси Z с интерполяцией Constant в кадре остановки, тогда стоп будет ровно на нужном таймкоде. Перезапуск — кривая Ease In.
- **Куб (2.6):** Rigid Body. Тележка — Animated (ключи с резкой остановкой на 00:47.9), куб — Active, мат — Passive с высоким трением.
- **Рендер:** EEVEE, мягкие тени, свечение (в Blender 4.2+ — нода Glare в композиторе), 1920×1080, 24 fps.

---

## 5. Сцены и кадры

Обозначения в каждом кадре: таймкоды указаны по мастер-таймлайну (ММ:СС.с). Время карточек и звуков задано абсолютным таймкодом, без «ММ:» значит «00:». Промпты на английском: генераторы изображений и видео понимают его точнее, чем русский. Смысл каждого кадра описан по-русски в поле «На экране».

## Сцена 1. Земля замирает

`00:00.0–00:23.4` · 23.4 с · кадры 1.1–1.6 · озвучка C01–C03

- **Задача сцены.** Зацепить зрителя за 5 секунд: красивый космос → «ты дома» → резкая остановка планеты → тишина → титр «5 СЕКУНД» → комичный, но тревожный намёк «всё вокруг продолжает двигаться».
- **Музыка.** 00:00–09.3 — тёмный космический эмбиент (низкий дрон в ре миноре, мерцающие «кристальные» арпеджио с 04.0). 09.3 — музыка обрывается в ноль. 11.3 — возвращается тихий пульс-«часовой механизм» (~100 BPM) под графику «5 СЕКУНД». 15.8 — лёгкое игривое пиццикато в комнате, на 19.0 обрывается. 19.8–23.4 — замедленный «растянутый» звук и райзер в сцену 2. Поиск в стоках: «dark ambient space drone», «cinematic suspense minimal», «playful pizzicato light».
- **Атмосфера (ambience).** Космос — низкий гул (саб 40–60 Гц). Комната — тихий room tone, далёкий вечерний город, неразборчивый звук видео из ноутбука.
- **Тишина и паузы.** 09.4–11.3 — полная тишина после глухого удара (допускается едва слышный высокий «звон» на −40 dB). 19.0 — короткий обрыв музыки на слове «проблема».

### Кадр 1.1 · 00:00.0–00:04.0 · 4.0 с

**Озвучка:** (3 секунды без голоса) «Представь:»

**На экране:** Тёмный космос с гранёными звёздами-кристаллами. Камера плавно пролетает мимо двух low-poly астероидов (передний план, в расфокусе). Впереди — маленькая сияющая Земля с голубым ореолом атмосферы, вращается слева направо. Чистый кадр, без графики.

**Камера:** Плавный долли-вперёд сквозь астероиды, лёгкий крен 3–5°, сильный параллакс переднего плана.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Fade-in низкого космического гула 00.0–02.0; «шелест» пролёта астероида на 01.5 (панорама L→R); тихие хрустальные «звёздочки».

**Переход:** Склейка на движении (match on action) в комнату: зритель переносится «к себе домой».

**Промпт изображения, стартовый кадр (EN):**

```text
Deep space scene, camera drifting past two faceted low poly asteroids in the dark foreground, out of focus, a small glowing low poly planet Earth in the distance at the right third of the frame, cobalt blue faceted oceans, green and orange faceted continents, white chunky low poly clouds, thin cyan atmospheric glow, star field made of tiny crystal-like faceted stars, deep indigo to violet space gradient, soft turquoise nebula far away, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Slow cinematic forward dolly through space, the asteroids drift past the camera toward the left edge with strong parallax, the distant Earth slowly grows and rotates steadily from left to right (west to east), stars twinkle subtly, gentle nebula shimmer. Smooth and calm, 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 1.2 · 00:04.0–00:07.2 · 3.2 с

**Озвучка:** «ты спокойно сидишь дома, смотришь видео…»

**На экране:** Уютная вечерняя low-poly гостиная. Герой удобно сидит на бирюзовом диване, ноутбук на коленях, на столике — миска попкорна и кружка. За окном — закат и гранёный силуэт города. На экране ноутбука — та же вращающаяся low-poly Земля (визуальная связка с 1.1). Герой жуёт попкорн и покачивает ногой.

**Камера:** Медленный наезд из-за плеча героя к экрану ноутбука (over-the-shoulder push-in), финал — почти крупный план экрана.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Тихий room tone, приглушённый неразборчивый звук видео из ноутбука, хруст попкорна (05.0), лёгкий скрип дивана.

**Переход:** Match-cut «сквозь экран»: камера влетает в экран ноутбука, и Земля на экране становится настоящей Землёй в космосе (кадр 1.3).

**Промпт изображения, стартовый кадр (EN):**

```text
Cozy evening living room interior, a stylized low poly character with chunky rounded proportions, simple dot eyes, short dark brown faceted hair, mustard orange hoodie, teal trousers, white sneakers, sitting relaxed on a turquoise faceted sofa with orange cushions, a glowing laptop on the lap, the laptop screen shows a small rotating low poly Earth, wooden coffee table with a bowl of popcorn and a ceramic mug, big window with an orange and violet sunset sky and a faceted city skyline, warm floor lamp light, potted plant, three-quarter view over the character's shoulder, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Slow push-in toward the laptop screen over the character's shoulder, the character casually eats popcorn and swings one foot, steam rises gently from the mug, curtains sway very lightly, the tiny Earth on the laptop screen rotates from left to right. Calm, cozy mood, 3–4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 1.3 · 00:07.2–00:11.3 · 4.1 с

**Озвучка:** «И вдруг Земля останавливается.»

**На экране:** Камера вылетает «из экрана» в космос: гранёная Земля быстро заполняет кадр (Европа, Африка, Атлантика, север вверху), облака плывут, планета вращается. На ударном слоге «-ва-» (≈ 00:09.3) вращение резко замирает: облака застывают, ореол атмосферы на миг вспыхивает и гаснет, камера «вздрагивает». Затем — неподвижность и тишина.

**Камера:** Быстрый наезд → на стопе микро-тряска 6–8 кадров (затухающая, 6–10 px) → статика с едва заметным «дыханием» камеры, чтобы кадр не выглядел зависшим.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Гул космоса нарастает 07.2–09.3; на 09.3 — короткий глухой удар (саб-бум 40 Гц + металлический «тук», 0.4 с); затем ПОЛНАЯ тишина до 11.3.

**Переход:** Прямая склейка в тишине → кадр 1.4 (та же Земля, но в расфокусе).

**Промпт изображения, стартовый кадр (EN):**

```text
Close cinematic view of a low poly planet Earth filling 80 percent of the frame, north up, faceted Africa, Europe and the Atlantic ocean facing the camera, cobalt and turquoise faceted ocean, green and orange faceted continents slightly raised, white chunky low poly clouds floating above the surface, thin glowing cyan atmosphere rim, white faceted polar cap, sunlight from the upper left, soft terminator shadow on the right side, dark indigo space with tiny faceted stars, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Fast push-in toward the planet, the Earth rotates steadily from left to right (west to east) and the clouds drift with it, the cyan atmosphere rim glows softly. Planet shape stays perfectly rigid. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

**Как сделать:** Остановку делать в монтаже: сгенерировать ровное вращение, на 00:09.3 поставить стоп-кадр (freeze frame), добавить camera shake 6–8 кадров и вспышку ореола (Glow +40% → 0 за 10 кадров). Нейросети плохо делают «резкую остановку» — так надёжнее и точнее по синхрону.

---

### Кадр 1.4 · 00:11.3–00:15.8 · 4.5 с

**Озвучка:** «Не на час, не на минуту — всего на пять секунд.»

**На экране:** Застывшая Земля на заднем плане, в лёгком расфокусе и затемнена на 20%. Поверх — 2D-графика: «ЧАС» появляется и перечёркивается, «МИНУТА» появляется и перечёркивается, затем удар — огромная надпись «5 СЕКУНД» по центру. Короткая пауза — и быстрый наезд камеры сквозь надпись.

**Камера:** Статика с микро-дрейфом; 15.3–15.8 — резкий punch-in (масштаб 100→130% за 8 кадров, ease-in) сквозь титр.

**Карточки и надписи:**

- 11.8 — плашка-«пилюля» «ЧАС» (тип D) слева от Земли; 12.3 — оранжевая линия перечёркивает её (6 кадров), плашка тускнеет до 40%.
- 12.7 — «МИНУТА» справа; перечёркивание на 13.2.
- 14.1 — титр-удар «5 СЕКУНД» (тип F): «5» вылетает из глубины (scale 160→100%, motion blur), «СЕКУНД» раскрывается по маске; тряска кадра 4 кадра. «ЧАС» и «МИНУТА» уходят (fade 6 кадров).
- 15.3 — титр улетает на зрителя вместе с punch-in.

**Звук:** 11.8 и 12.7 — мягкие UI-«тики»; 12.3 и 13.2 — короткий «скретч» перечёркивания; тиканье часов (тихо) 11.3–15.3; 13.6–14.1 — reverse swell, 14.1 — мощный удар-«хит» с хвостом; 15.3 — whoosh наезда.

**Переход:** Whoosh punch-in → белая вспышка 2 кадра → кадр 1.5 (комната).

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly planet Earth frozen still in deep space, centered and slightly smaller in frame, slightly darker exposure, cobalt and turquoise faceted oceans, green and orange faceted continents, white chunky clouds, thin cyan atmosphere rim, deep indigo space with tiny faceted stars, lots of clean negative space around the planet for graphics, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Almost static shot with a very slow subtle camera drift, the planet does not rotate at all, clouds are frozen, only faint twinkling of distant stars. At the very end a fast punch-in toward the planet. 4–5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 1.5 · 00:15.8–00:19.8 · 4.0 с

**Озвучка:** «Кажется, ничего страшного? Но есть одна проблема:»

**На экране:** Снова комната. Герой пожимает плечами и отпивает из кружки — «ну и что?». На слове «проблема» (19.0) камера резко переходит на крупный план кружки: поверхность чая начинает наклоняться вбок (вправо).

**Камера:** Средний план (статика с лёгким дрейфом) → на 19.0 crash-zoom на кружку.

**Карточки и надписи:**

- 16.8 — маленькая иконка «?» (тип D) рядом с героем, уходит на 18.3.

**Звук:** Глоток, шорох одежды при пожатии плечами, игривое пиццикато; на 19.0 — музыка обрывается, низкий bass drop + звук наезда.

**Переход:** Склейка на движении жидкости → кадр 1.6 (slow motion).

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly living room at dusk, the same stylized low poly character in a mustard orange hoodie and teal trousers sitting on a turquoise sofa, holding a ceramic mug of tea with both hands, shrugging in a relaxed carefree pose, laptop beside them, coffee table with a popcorn bowl, big window with an orange-violet sunset and faceted city skyline, warm lamp light, medium shot, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт изображения, финальный кадр (EN, для режима start/end frame):**

```text
Extreme close-up of a low poly ceramic mug held in a hand, the faceted tea surface inside tilting strongly to the right side, warm lamp light, shallow depth of field, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The character shrugs casually and takes a sip from the mug, relaxed body language. Then the tea surface inside the mug starts to tilt to the right as if pushed sideways, and the camera quickly pushes in on the mug. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 1.6 · 00:19.8–00:23.4 · 3.6 с

**Озвучка:** «всё вокруг продолжает двигаться.»

**На экране:** Замедленная съёмка: попкорн, листы бумаги, подушка и кепка плавно «уплывают» вправо (на восток), шторы вытягиваются в ту же сторону, чай выплёскивается из кружки дугой, у героя широко раскрытые глаза, волосы развеваются. Всё комично и безопасно: никто не падает и не травмируется. В конце — стремительный whip-pan вправо.

**Камера:** Медленный орбитальный облёт (~15°) в slow-mo → 22.9–23.4 резкий whip-pan вправо (по направлению движения предметов).

**Карточки и надписи:** нет, кадр чистый.

**Звук:** «Растянутое» время: низкое замедленное «вууум», все звуки через lowpass, хлопок бумаги в slow-mo; 22.9 — whoosh whip-pan + райзер в сцену 2.

**Переход:** Whip-pan вправо → кадр 2.1 (движение вправо продолжается вращением глобуса).

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly living room in a dramatic slow motion moment, popcorn kernels, sheets of paper, an orange cushion and a cap floating in mid-air and drifting to the right, curtains stretched sideways to the right, a faceted arc of tea splashing out of a mug toward the right, the stylized low poly character in a mustard orange hoodie on the sofa with wide surprised eyes and hair blown to the right, warm lamp light with floating dust particles, playful and safe, wide shot, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Ultra slow motion: all loose objects (popcorn, paper sheets, cushion, cap, tea splash) glide smoothly from left to right across the frame, curtains ripple to the right, the character's eyes widen and they grip the sofa, hair flutters to the right. Camera slowly orbits a little to the left, then a fast whip pan to the right at the very end. Playful, safe, nobody gets hurt. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

## Сцена 2. Почему всё продолжит двигаться?

`00:23.4–00:49.6` · 26.2 с · кадры 2.1–2.6 · озвучка C04–C07

- **Задача сцены.** Объяснить два факта — скорость поверхности на экваторе и инерцию — красиво и наглядно: глобус со стрелкой → пике к экватору с карточкой «1670 КМ/Ч» → «поверхность стоп, слой движется» → лаборатория инерции с кубом.
- **Музыка.** Любопытный «научный» пульс ~100 BPM: маримба/пиццикато + мягкий синт-бас. На кадрах с карточками аранжировка разрежается, чтобы не спорить с голосом. 47.9 — один такт обрывается (стоп тележки), затем музыка продолжается. Поиск: «curious science explainer pulse», «light electronic marimba 100 bpm».
- **Атмосфера (ambience).** Воздушный тон космоса на кадрах с глобусом; чистый «лабораторный» room tone в демонстрации с кубом.
- **Тишина и паузы.** 47.9–48.2 — пауза в музыке в момент остановки тележки (звучит только металлический «клац»).

### Кадр 2.1 · 00:23.4–00:26.4 · 3.0 с

**Озвучка:** «Земля вращается вокруг своей оси.»

**На экране:** Земля целиком, ось слегка наклонена. Через полюса проходит светящаяся бирюзовая ось, вокруг северного полюса скользит изогнутая оранжевая 3D-стрелка — направление вращения (на видимой стороне — слева направо).

**Камера:** Плавный облёт (arc) вправо ~20°, Земля по центру.

**Карточки и надписи:**

- 24.2 — метка с выноской «ОСЬ ВРАЩЕНИЯ» (тип D) у северного полюса; уходит на 26.0.

**Звук:** Мягкий непрерывный «свист вращения» (фильтрованная whoosh-петля); UI-«тик» на появлении метки.

**Переход:** Склейка на движении: камера продолжает движение к экватору (кадр 2.2).

**Промпт изображения, стартовый кадр (EN):**

```text
Full view of the low poly planet Earth in space, slightly tilted, a thin glowing turquoise axis line passing through the north and south poles and extending beyond them, a curved glossy orange 3D arrow circling around the north pole showing the direction of rotation, cobalt and turquoise faceted oceans, green and orange faceted continents, white chunky clouds, cyan atmospheric glow, deep indigo space, centered composition, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet rotates steadily from left to right around the glowing axis, the curved orange arrow slides around the north pole in the same direction, clouds move with the planet, slow gentle arc of the camera to the right. 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 2.2 · 00:26.4–00:32.6 · 6.2 с

**Озвучка:** «На экваторе скорость её поверхности составляет примерно 1670 километров в час.»

**На экране:** Камера пикирует к экватору. Вдоль экватора загорается светящаяся линия. По поверхности бегут тонкие световые штрихи слева направо — ощущение огромной скорости. На «1670» (29.2) появляется крупная карточка со счётчиком.

**Камера:** Пике (crane down + push-in) к экватору → трекинг вдоль экватора слева направо, голландский угол 5°.

**Карточки и надписи:**

- 26.5 — метка «ЭКВАТОР» на светящейся линии (тип D).
- 29.2 — карточка тип A (правый верхний угол): счётчик 0 → 1670 за 18 кадров, крупно «≈ 1670 КМ/Ч», ниже — «Скорость вращения поверхности на экваторе», иконка спидометра (стрелка уходит вправо). Держать до 32.4, уход — slide вправо + fade.

**Звук:** Нарастающий whoosh пике; 26.5 — UI-«тик»; 29.2 — чёткий щелчок + быстрые тики счётчика (0.7 с) с финальным «динь»; под всем — свист скорости.

**Переход:** Плавный отъезд к общему плану Земли (кадр 2.3).

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly Earth seen from low orbit close to the equator, the planet curvature filling the lower two thirds of the frame, a thin glowing cyan line running along the equator, faceted green rainforest and orange savanna of Africa, cobalt and turquoise faceted Atlantic ocean, white chunky clouds below the camera, thin streaks of light gliding over the surface from left to right suggesting high speed, dark indigo space with stars in the top third, empty space in the upper right for an info card, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Camera dives from high orbit down toward the glowing equator line and then tracks along it, the planet surface moves fast from left to right beneath the camera, thin light streaks race along the equator, clouds glide past in parallax. Energetic but smooth, 6 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 2.3 · 00:32.6–00:36.0 · 3.4 с

**Озвучка:** «И если представить, что планета внезапно остановилась,»

**На экране:** Общий план вращающейся Земли. На «остановилась» (35.5) твёрдая поверхность резко замирает (тот же приём, что в 1.3, но мягче), а полупрозрачная голубая оболочка атмосферы с облаками продолжает скользить вправо, оставляя светящиеся следы.

**Камера:** Статичный общий план, микро-тряска 4 кадра на 35.5.

**Карточки и надписи:**

- 35.5 — оранжевые «инерционные» 2D-стрелки вдоль атмосферы, направо (→ →), прорисовываются за 8 кадров.

**Звук:** Свист вращения обрывается на 35.5 (короткий «тук» + low thud), но поверх продолжает звучать воздушный «шелест» — воздух движется дальше.

**Переход:** Склейка на движении: наезд на участок поверхности (кадр 2.4).

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly planet Earth in space, three-quarter view, north up, the solid faceted surface with cobalt oceans and green and orange continents, a separate semi-transparent glowing cyan shell of atmosphere with white chunky low poly clouds slightly offset to the right with soft motion trails, deep indigo space, clean composition, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet rotates from left to right, then the solid surface suddenly stops, while the semi-transparent atmosphere shell and the clouds keep sliding to the right with soft glowing motion trails. Camera holds steady with a tiny shake at the stop moment. 3–4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

**Как сделать:** Если генератор не справляется с «поверхность стоп / оболочка дальше», собрать в монтаже из двух слоёв: (1) Земля без облаков → freeze на 35.5; (2) слой облаков и атмосферы (отдельная генерация на чёрном фоне в режиме Screen или 3D-рендер) продолжает движение + Directional Blur.

---

### Кадр 2.4 · 00:36.0–00:40.4 · 4.4 с

**Озвучка:** «предметы, люди и атмосфера не остановились бы вместе с ней.»

**На экране:** Схематичный «макет»: кусок поверхности планеты как парящая плитка-диорама (трава, дорожка). Над ней — три стилизованных объекта: деревянный ящик (предметы), простая светящаяся фигурка-пиктограмма (люди), облачко (атмосфера). Плитка стоит, а объекты по очереди соскальзывают вправо с оранжевыми шлейфами. Абстрактно и безопасно — это инфографика, не сцена с людьми.

**Камера:** Боковой трекинг вправо (truck right) вслед за объектами.

**Карточки и надписи:**

- Подписи (тип D) синхронно со словами: 36.0 «ПРЕДМЕТЫ» (у ящика), 37.2 «ЛЮДИ» (у фигурки), 37.8 «АТМОСФЕРА» (у облака).
- 38.6 — над плиткой маленькая бирюзовая плашка «⏸ ПОВЕРХНОСТЬ: СТОП».

**Звук:** Три мягких «поп» на подписях (лесенка по высоте тона); мягкое скольжение на каждый объект.

**Переход:** Объекты уезжают за правый край → светлая «лабораторная» шторка (white wipe) → кадр 2.5.

**Промпт изображения, стартовый кадр (EN):**

```text
A floating low poly diorama tile of the Earth surface with faceted green grass and a small road, standing still, above it three stylized objects arranged left to right: a small wooden crate, a simple glowing turquoise pictogram figure of a person, and a white chunky low poly cloud, each with a soft orange motion trail pointing to the right, clean dark indigo gradient background, infographic-like composition, playful and abstract, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The diorama tile stays still. One after another the crate, the pictogram figure and the cloud glide smoothly to the right with orange motion trails, as if continuing their motion while the ground has stopped. Slow lateral camera truck to the right following them. Abstract and safe, 4–5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 2.5 · 00:40.4–00:44.0 · 3.6 с

**Озвучка:** «Это называется инерцией.» (и начало: «Простыми словами…»)

**На экране:** «Лаборатория инерции»: минималистичная студия с сине-бирюзовым градиентом и светящейся сеткой на полу. Из летящих треугольников собираются рельсы, синяя тележка-платформа и оранжевый куб на ней. Справа — карточка-определение «ИНЕРЦИЯ».

**Камера:** Медленный наезд с лёгким подъёмом камеры (pedestal up).

**Карточки и надписи:**

- 41.4 — карточка тип B справа: заголовок «ИНЕРЦИЯ» (по буквам, маска), ниже — «Тело сохраняет своё движение, если внешняя сила его не изменила» (по строкам, 0.15 с между строками), иконка «куб со стрелкой». Держится до 44.3, затем уменьшается и уезжает в мини-формат в правый верхний угол (см. 2.6).

**Звук:** 40.4–41.4 — каскад мелких «стеклянных» щелчков сборки; 41.4 — акцент карточки (glass ping + мягкий whoosh); «лабораторный» room tone.

**Переход:** Тот же сет: камера уходит в боковой вид (кадр 2.6). Можно делать одним клипом.

**Промпт изображения, стартовый кадр (EN):**

```text
Minimalist low poly science lab stage, soft gradient backdrop from navy to teal, matte floor with a subtle glowing grid, a short straight rail track running left to right, a low poly cobalt blue cart platform with turquoise trim standing on the rails, a faceted orange cube with beveled edges resting on top of the platform, a small dark stopper block and a soft cushion pad at the right end of the rails, soft studio lighting with a warm key light and a cool rim light, clean empty space on the right side for an info card, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Build-in animation: the rails, the blue cart and the orange cube assemble from scattered low poly triangles flying into place, then settle with a tiny satisfying bounce. Slow push-in with a slight upward camera move. 3–4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 2.6 · 00:44.0–00:49.6 · 5.6 с

**Озвучка:** «Простыми словами, всё продолжает двигаться, даже если поверхность под ним резко остановилась.»

**На экране:** Боковой вид. Тележка с кубом едет вправо по рельсам (сетка на полу помогает считывать скорость). На «резко» (47.9) тележка упирается в стопор и мгновенно встаёт, а куб по инерции продолжает скользить вперёд, съезжает с платформы и мягко приземляется на мат с маленьким отскоком.

**Камера:** Боковой трекинг вправо вместе с тележкой; на 47.9 камера тормозит вместе с ней (с лёгким overshoot), куб «уезжает» вперёд по кадру; 49.0–49.6 — быстрый whip вправо за кубом.

**Карточки и надписи:**

- 44.3 — карточка «ИНЕРЦИЯ» в мини-формате (правый верхний угол), чтобы не мешать демонстрации.
- 45.0 — над тележкой и кубом общий вектор «v →» (оранжевый).
- 47.9 — над тележкой бирюзовая плашка «⏸ ПЛАТФОРМА: СТОП», над кубом стрелка вытягивается дальше: «→ КУБ ДВИЖЕТСЯ ДАЛЬШЕ» (оранжевая).
- 49.0 — все метки и мини-карточка уходят.

**Звук:** 44.0–47.9 — ритмичный стук колёс по рельсам; 47.9 — металлический «клац» стопора + 0.3 с паузы в музыке; шуршание скольжения куба, мягкий «плюх» на мат 48.8; 49.0 — whoosh перехода.

**Переход:** Whip вправо → «водяная» шторка: экран заливает бирюзовая волна, из неё — океан (кадр 3.1).

**Промпт изображения, стартовый кадр (EN):**

```text
Side view of the minimalist low poly science lab, a cobalt blue cart platform moving to the right along straight rails, a faceted orange cube riding on top, motion streaks behind the cart, matte floor with a glowing grid, a dark stopper block and a soft cushion pad at the right end of the rails, soft gradient backdrop from navy to teal, studio lighting, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт изображения, финальный кадр (EN, для режима start/end frame):**

```text
Side view of the minimalist low poly science lab, the cobalt blue cart stopped against the stopper block at the right end of the rails, the faceted orange cube has slid forward off the cart and rests on the soft cushion pad, an orange motion trail fading behind the cube, glowing grid floor, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The blue cart rolls smoothly to the right along the rails carrying the orange cube, then abruptly stops against the stopper block; the cube keeps sliding forward off the cart due to inertia and lands softly on the cushion pad with a small bounce. Camera tracks right with the cart and stops with it. Physically plausible motion, 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

**Как сделать:** Самый «физический» кадр — лучше всего сделать простой 3D-анимацией (Blender / Cinema 4D, rigid body, см. раздел 4.4) или режимом start + end frame в генераторе видео. Остановка тележки — точно на 47.9.

---

## Сцена 3. Что будет с океанами?

`00:49.6–01:05.2` · 15.6 с · кадры 3.1–3.4 · озвучка C08–C09

- **Задача сцены.** Показать инерцию воды схематично и убедительно: красивый океан → «суша стоп, вода течёт» → разрез бассейна с подписью «ВОДА ПРОДОЛЖАЕТ ДВИЖЕНИЕ» → вал у условного побережья (без людей и разрушений).
- **Музыка.** Темнее: глубокий басовый дрон + низкие удары в духе тайко; с 57.7 — тремоло струнных, крещендо к 01:04.2; всё сдержанно под голосом. Поиск: «dark cinematic tension taiko», «deep ocean tension underscore».
- **Атмосфера (ambience).** Шум океана — от спокойного прибоя (49.6) до тяжёлого рокота (01:04); ветер над водой.
- **Тишина и паузы.** Полной тишины нет; 01:04.2–01:05.2 звук «засасывает» (reverse swell) в переход.

### Кадр 3.1 · 00:49.6–00:53.6 · 4.0 с

**Озвучка:** «А теперь представь, что произойдёт с океанами.»

**На экране:** Вид сверху на бескрайний low-poly океан: гранёные волны переливаются синим и бирюзовым, солнечные блики на гранях, тени облаков скользят по воде. Камера летит низко и быстро вперёд.

**Камера:** Аэро-пролёт (drone fly-over) вперёд сверху под углом 70–90°, к концу камера плавно наклоняется к горизонту.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Всплеск на входе из шторки (49.6); ровный шум океана, ветер над водой; музыка — низкий дрон.

**Переход:** Камера взмывает в стратосферу (склейка на движении) → кадр 3.2.

**Промпт изображения, стартовый кадр (EN):**

```text
Top-down aerial view of an endless low poly ocean, faceted triangular waves in deep cobalt blue and turquoise, sparkling sun highlights on the flat facets, soft white foam made of small low poly shapes on the wave crests, a few chunky low poly clouds casting soft shadows on the water, bright cinematic daylight, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Camera flies fast and low forward over the ocean, the faceted waves undulate rhythmically, triangles shift and catch the sunlight, cloud shadows glide across the water, at the end the camera tilts up toward the horizon. Smooth drone-like flight, 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 3.2 · 00:53.6–00:57.5 · 3.9 с

**Озвучка:** «Вода не смогла бы мгновенно остановиться вместе с планетой.»

**На экране:** Земля с орбиты, крупно — Атлантика. Суша «замерла»: материки в холодной, слегка обесцвеченной тонировке (= «стоп»), а водный слой продолжает течь на восток — по океану бегут светящиеся бирюзовые линии тока и стрелки слева направо.

**Камера:** Медленный наезд + лёгкий крен.

**Карточки и надписи:**

- 54.0 — бейдж тип G «СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ» (левый нижний угол, 60% непрозрачности) — висит до 01:24.5.
- 55.1 — метки тип D: «СУША: СТОП» (бирюзовая, на материке) и «ВОДА →» (оранжевая, на океане).

**Звук:** 54.0 — глубокий басовый удар; нарастающий «поток» воды (фильтрованный rush) с панорамой L→R.

**Переход:** Склейка по направлению стрелок → схема в разрезе (кадр 3.3).

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly Earth seen from orbit, close view of the Atlantic ocean between Africa and South America, the continents look frozen with a cool slightly desaturated tint, the faceted ocean layer has glowing turquoise flow lines and stylized arrows streaming from left to right across the water, white chunky clouds, cyan atmosphere rim at the edge, dark indigo space in a corner, schematic infographic look, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The continents stay completely still while glowing turquoise flow lines move continuously across the ocean surface from left to right, the faceted water shimmers and shifts eastward, slow push-in. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 3.3 · 00:57.5–01:01.0 · 3.5 с

**Озвучка:** «Огромные массы воды продолжили бы движение,»

**На экране:** Схема в разрезе: «ванночка» океанского бассейна из гранёных слоёв породы, наполненная полупрозрачной водой. Бассейн останавливается, а вода по инерции накатывает к правому (восточному) краю и поднимается гранёной волной. Над водой бегут стрелки → → →.

**Камера:** Статичный фронтальный «научный» план, лёгкий наезд, тряска 4 кадра в начале.

**Карточки и надписи:**

- 59.1 — подпись тип C «ВОДА ПРОДОЛЖАЕТ ДВИЖЕНИЕ» (верх по центру) + три оранжевые стрелки над водой (stagger 4 кадра). Держать до 01:00.8.

**Звук:** 57.7 — низкий «бух» массы воды (slosh); 59.1 — акцент карточки (низкий glass hit); нарастающее ворчание океана.

**Переход:** Камера «ныряет» в волну на схеме → вылет над настоящими волнами (кадр 3.4).

**Промпт изображения, стартовый кадр (EN):**

```text
Cross-section diagram in low poly 3D style: a chunky slice of an ocean basin made of brown and orange faceted rock layers, filled with translucent faceted turquoise and cobalt water, the water mass piling up toward the right edge of the basin as a large faceted wave, clean dark navy studio background, schematic educational look, soft rim lighting, empty space at the top for a caption, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The rock basin stops abruptly, the translucent faceted water keeps moving and sloshes toward the right side, rising into a large faceted wave against the right wall, then begins to roll back. Slight camera shake at the stop. 3–4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 3.4 · 01:01.0–01:05.2 · 4.2 с

**Озвучка:** «создавая катастрофические последствия для прибрежных территорий.»

**На экране:** Камера летит низко над гранёными волнами к условному low-poly побережью: пляж, белые домики с оранжевыми крышами, маяк, пальмы, пирс — людей нет. Вода движется относительно берега: огромный гранёный вал поднимается и надвигается на берег. Береговая линия обводится янтарным пунктиром. За миг до контакта камера взмывает вверх — сам удар волны не показываем.

**Камера:** Низкий быстрый пролёт над водой → резкий crane-up за 0.8 с до конца; лёгкая тряска.

**Карточки и надписи:**

- 01:03.1 — метка тип D с иконкой ⚠ «ПРИБРЕЖНЫЕ ТЕРРИТОРИИ» + янтарный пунктирный контур береговой линии (прорисовка 12 кадров).

**Звук:** Рокот океана нарастает до пика на 01:03.5; глубокий бас; 01:04.2 — reverse swell («засасывание»), воздушный whoosh взлёта камеры.

**Переход:** Взлёт сквозь облака → белый «облачный» переход в кадр 4.1.

**Промпт изображения, стартовый кадр (EN):**

```text
Low flying view over faceted low poly ocean waves toward a stylized low poly coastline, sandy beach, small white houses with orange roofs, a striped lighthouse, palm trees, a wooden pier, no people, a huge faceted turquoise and cobalt water swell rising in the foreground and moving toward the shore, dramatic warm side light, clouds gathering, cinematic and tense but not graphic, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Camera skims fast over the waves toward the coast, a massive faceted swell rises and advances toward the shoreline, foam shapes break on its crest, palm trees sway. Right before the water reaches the houses the camera rises steeply upward into the clouds. Light camera shake. No destruction shown, no people. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

## Сцена 4. Атмосфера не остановится

`01:05.2–01:25.6` · 20.4 с · кадры 4.1–4.5 · озвучка C10–C11

- **Задача сцены.** Показать атмосферу как отдельный движущийся слой: взлёт сквозь облака → Земля в разрезе со слоями атмосферы → «поверхность стоп, воздух дальше» → карточка «АТМОСФЕРА ОБЛАДАЕТ ИНЕРЦИЕЙ» → пролёт через ветреный миниатюрный город.
- **Музыка.** Воздушно и с подъёмом: пэды и мягкий пульс (4.1–4.2, «величие»), с 4.3 нарастает тревожное остинато, в 4.5 — полный билд с перкуссией, пик на 01:24.5 и резкий обрыв. Поиск: «epic build airy pads ostinato», «cinematic wind rise».
- **Атмосфера (ambience).** Высотный ветер; в городе — сильный свист ветра, шелест листвы, хлопанье флагов, гул ветряков.
- **Тишина и паузы.** 01:24.9–01:25.6 — резкий обрыв ветра и музыки в тишину космоса (мост в сцену 5).

### Кадр 4.1 · 01:05.2–01:08.4 · 3.2 с

**Озвучка:** «Но океан — это ещё не всё.»

**На экране:** Камера пробивает слой гранёных облаков и выходит в верхние слои атмосферы: внизу в разрывах — океан, впереди — изогнутый светящийся горизонт, небо темнеет до космоса.

**Камера:** Вертикальный взлёт (crane up) + плавный разворот к горизонту.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Порыв ветра на проходе облаков, разреженный высотный свист; музыка переходит в воздушные пэды.

**Переход:** Продолжение отлёта → общий план Земли в разрезе (кадр 4.2), склейка на движении.

**Промпт изображения, стартовый кадр (EN):**

```text
View from just above a layer of chunky low poly clouds rising into the upper atmosphere, the faceted blue ocean visible through gaps far below, the curved horizon of the low poly Earth glowing with a thin cyan atmospheric band, sky transitioning from bright blue to deep indigo space above, soft sun flare from the left, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Camera rises vertically through the chunky low poly clouds, cloud puffs pass by the lens, the curved glowing horizon appears and the sky darkens into space. Smooth upward flight, 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 4.2 · 01:08.4–01:13.8 · 5.4 с

**Озвучка:** «Вокруг Земли находится огромная атмосфера. И она тоже движется вместе с планетой.»

**На экране:** Low-poly Земля в разрезе: вырезан сектор, как долька апельсина, видны гранёные слои — кора, оранжевая мантия, светящееся жёлто-оранжевое ядро. Вокруг планеты — 2–3 полупрозрачных голубых гранёных слоя атмосферы; они вращаются вместе с планетой, облака движутся синхронно.

**Камера:** Медленный орбитальный облёт (~30°) и лёгкое отдаление.

**Карточки и надписи:**

- 01:10.0 — метка тип D «АТМОСФЕРА» с выноской на внешний слой (на слове «атмосфера»).
- 01:11.8 — изогнутые бирюзовые стрелки вдоль слоёв + маленькая подпись «↻ ВМЕСТЕ С ПЛАНЕТОЙ»; уходят на 01:13.6.

**Звук:** Мягкий «стеклянный» гул вращения слоёв, UI-«тик» метки, лёгкий «вдох» ветра.

**Переход:** Без склейки (продолжение того же плана) → кадр 4.3.

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly planet Earth with a wedge-shaped cutaway section removed like an orange slice, revealing faceted inner layers: thin brown crust, thick orange mantle, glowing yellow-orange core, the outer surface with cobalt oceans and green continents, surrounded by two or three semi-transparent faceted light blue atmosphere shells at increasing distance, white chunky clouds within the first shell, deep indigo space, soft volumetric light from the left, educational and cinematic, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The cut planet rotates slowly from left to right, the semi-transparent atmosphere shells rotate together with it at the same speed, clouds travel with the surface, slow orbit of the camera around the planet. Calm and majestic, 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 4.3 · 01:13.8–01:17.0 · 3.2 с

**Озвучка:** «Если поверхность Земли внезапно остановится,»

**На экране:** Та же Земля в разрезе. На «остановится» (01:16.4) поверхность и разрез замирают (холодная тонировка), а слои атмосферы продолжают вращаться, скользя над поверхностью со светлыми штрихами.

**Камера:** Статичный средне-общий план, микро-толчок на 01:16.4.

**Карточки и надписи:**

- 01:16.4 — короткая бирюзовая метка «⏸ ПОВЕРХНОСТЬ: СТОП» у поверхности (тип D).

**Звук:** 01:16.4 — глухой «тук» (как в 1.3, но тише); свист ветра не стихает, а усиливается.

**Переход:** Наезд на атмосферный слой → кадр 4.4.

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly Earth with a wedge cutaway showing crust, orange mantle and glowing core, the surface tinted slightly cooler and frozen, semi-transparent faceted light blue atmosphere shells sliding past the surface to the right with soft white motion streaks, deep indigo space, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet surface and its cutaway abruptly stop rotating, while the semi-transparent atmosphere shells keep rotating from left to right, sliding past the frozen surface with soft white streaks. Small camera jolt at the stop. 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

**Как сделать:** Стоп поверхности — freeze-frame слоя планеты; слои атмосферы — отдельным слоем (генерация на чёрном фоне или 3D).

---

### Кадр 4.4 · 01:17.0–01:20.2 · 3.2 с

**Озвучка:** «воздух продолжит двигаться по инерции.»

**На экране:** Крупнее: край планеты и толстый атмосферный слой; поверх 3D скользят вправо белые и бирюзовые ленты-потоки воздуха. Облака вытягиваются в ту же сторону.

**Камера:** Медленный наезд, лёгкий крен по направлению потока.

**Карточки и надписи:**

- 01:18.7 (на «по инерции») — подпись тип C «АТМОСФЕРА ОБЛАДАЕТ ИНЕРЦИЕЙ» (левый верхний угол), подчёркивание прорисовывается слева направо; 2D-стрелки → → вдоль потоков. Держать до 01:20.0.

**Звук:** Акцент карточки (glass hit); свист ветра нарастает, панорама L→R.

**Переход:** Камера «ныряет» вниз по потоку в город → кадр 4.5 (whoosh вниз).

**Промпт изображения, стартовый кадр (EN):**

```text
Close view of the edge of the low poly Earth from orbit, the frozen faceted surface with continents and clouds below, a thick semi-transparent cyan atmosphere layer above it filled with flowing white and turquoise ribbon-like air streams curving from left to right, deep indigo space above, empty area at the top left for a caption, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The air stream ribbons flow continuously from left to right along the curved atmosphere and accelerate, while the planet surface below stays still; clouds stretch and drift to the right. Slow push-in. 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 4.5 · 01:20.2–01:25.6 · 5.4 с

**Озвучка:** «Возникли бы экстремальные ветры, способные вызвать масштабные разрушения.»

**На экране:** Миниатюрный low-poly город с эффектом диорамы (tilt-shift): кубические дома, парк, ветряки. Схематичные потоки воздуха — светлые ленты — проносятся между зданиями вправо. Деревья и облака наклоняются в одну сторону, флаги натянуты, листья летят, ветряки бешено крутятся. Камера быстро пролетает между зданиями. «Разрушения» — только намёком: дрожат вывески, пара черепиц приподнимается; без людей и без обломков. В конце (01:24.5) камера выстреливает вверх, в небо.

**Камера:** Быстрый FPV-пролёт между зданиями, крен 10–15° на поворотах, лёгкая тряска; 01:24.5 — резкий взлёт вверх.

**Карточки и надписи:**

- 01:21.2 (на «ветры») — небольшая метка тип D с иконкой ветра «ЭКСТРЕМАЛЬНЫЕ ВЕТРЫ» (справа сверху), уходит на 01:23.2.
- 01:24.5 — бейдж «СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ» уходит.

**Звук:** Сильный свист ветра, шелест листвы, хлопанье флагов, дребезг вывески, гул ветряков; «вжух»-пролёты мимо зданий с панорамой; музыка на максимуме; 01:24.5 — взлёт; 01:24.9 — всё обрывается в тишину.

**Переход:** Взлёт вверх → hard cut в тишину космоса (кадр 5.1). Контраст «громко → тихо».

**Промпт изображения, стартовый кадр (EN):**

```text
Miniature low poly city diorama with a tilt-shift look, blocky buildings in white, teal and orange, rounded cone-shaped trees bending strongly to the right, wind turbines spinning, flags stretched to the right, clouds stretched and leaning to the right, bright translucent white and cyan ribbons of wind streaming between the buildings from left to right, leaves flying, no people, dramatic but not destructive, cinematic low angle between the buildings, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Fast camera fly-through between the buildings following the wind ribbons from left to right, trees bend and shake, flags flap violently, leaves and small paper pieces fly past the lens, turbines spin fast, a few roof tiles rattle. At the end the camera shoots straight up into the sky. Light camera shake. No people, no collapsing buildings. 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

## Сцена 5. А если Земля снова запустится?

`01:25.6–01:49.6` · 24.0 с · кадры 5.1–5.6 · озвучка C12–C15

- **Задача сцены.** Драматургический пик: тишина → таймер 5…0 → Земля «запускается» → «всё вернётся?» — «Нет.» → океаны и атмосфера продолжают бурлить → медленный отъезд на всю планету под музыкальный пик.
- **Музыка.** Сначала почти тишина + тиканье (обратный отсчёт). 01:32.1 — запуск: большой музыкальный подъём (струнные + барабаны). Напряжение до «Нет.», затем крещендо через 5.4–5.6, пик на 01:48.2, спад в спокойный переход 01:48.4–01:49.6. Поиск: «cinematic countdown ticking», «hybrid trailer rise».
- **Атмосфера (ambience).** Космический гул; в 5.4–5.5 — глухой рокот океана и вихревой свист (через lowpass).
- **Тишина и паузы.** 01:25.6–01:27.1 — почти тишина (только гул −30 dB). 01:35.8–01:37.2 — тишина после «Нет.» (самая важная пауза ролика).

### Кадр 5.1 · 01:25.6–01:28.6 · 3.0 с

**Озвучка:** «А теперь самое интересное.»

**На экране:** Тишина космоса. Застывшая Земля издалека, облака неподвижны — мы всё ещё внутри тех самых пяти секунд. На 01:27.1 справа появляется таймер «00:05».

**Камера:** Очень медленный наезд, почти статика.

**Карточки и надписи:**

- 01:27.1 — таймер тип E «00:05» (правая треть): крупные моноширинные цифры, вокруг — кольцо-шкала, пульсирует на каждом тике.
- 01:28.1 — «00:04».

**Звук:** Почти тишина; с 01:27.1 — тик часов каждую секунду.

**Переход:** Непрерывный наезд → кадр 5.2.

**Промпт изображения, стартовый кадр (EN):**

```text
Wide shot of the low poly planet Earth motionless in deep space, slightly left of center, frozen white chunky clouds, faint cyan atmosphere glow, deep indigo space with faceted stars, quiet and suspenseful, empty space on the right for a timer, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Very slow camera drift toward the planet, the planet is completely still, clouds frozen, only faint star twinkle. Quiet, suspenseful, 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 5.2 · 01:28.6–01:33.2 · 4.6 с

**Озвучка:** «Допустим, через пять секунд Земля снова начинает вращаться.»

**На экране:** Ближе к Земле, таймер продолжает отсчёт. На «0» (01:32.1, ударный слог «вра-ЩАТЬ-ся») Земля «включается»: толчок, вращение разгоняется до нормальной скорости, облака снова плывут, по экватору расходится световое кольцо-импульс.

**Камера:** Медленный наезд; на 01:32.1 — толчок камеры (2–3 кадра) и лёгкий отъезд от «запуска».

**Карточки и надписи:**

- Таймер: «00:03» 01:29.1 → «00:02» 01:30.1 → «00:01» 01:31.1 → «00:00» 01:32.1 — на нуле вспыхивает бирюзовым и схлопывается в точку (8 кадров).

**Звук:** Тиканье; 01:30.1–01:32.1 — reverse riser; 01:32.1 — мощный «запуск» (deep boom + восходящий синт-свип + звук раскрутки турбины); музыка — большой подъём.

**Переход:** Склейка на вращении → кадр 5.3.

**Промпт изображения, стартовый кадр (EN):**

```text
Medium close view of the low poly planet Earth in space, north up, Europe and Africa facing the camera, white chunky clouds, glowing cyan atmosphere rim, a bright thin ring of light pulse expanding around the planet along the equator, deep indigo space, empty space on the right for a timer, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet stays still for the first 3 seconds, then jolts and starts rotating from left to right, accelerating smoothly to normal speed, clouds start drifting again, a ring of light pulses outward from the equator. Slow push-in. 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

**Как сделать:** Надёжнее в монтаже: до 01:32.1 — стоп-кадр (Земля стоит), с 01:32.1 — клип с вращением + speed ramp 0 → 100% за 12 кадров. Световое кольцо — отдельный слой (After Effects: Shape Layer «эллипс» + Glow).

---

### Кадр 5.3 · 01:33.2–01:37.2 · 4.0 с

**Озвучка:** «Думаешь, всё вернётся на свои места? Нет.»

**На экране:** Возврат к диораме из кадра 2.4: на плитке светятся контуры-«гнёзда», где стояли ящик, фигурка-пиктограмма и облачко. Объекты пытаются «отмотаться» назад (эффект перемотки, лёгкий VHS-глитч), подлетают к гнёздам… и замирают, не дотянув. На «Нет.» (01:35.8) — коралловый штамп ✕, удар, тишина.

**Камера:** Статика; на 01:35.8 — punch-in до 110% за 3 кадра.

**Карточки и надписи:**

- 01:33.5 — иконки «⏪» и «?» (тип D) сверху.
- 01:35.8 — штамп «✕» (коралловый, scale 140→100% + тряска 4 кадра). Без текста: слово «Нет» звучит в озвучке.

**Звук:** 01:33.5–01:35.5 — звук перемотки плёнки; 01:35.8 — жёсткий низкий удар → тишина до 01:37.2.

**Переход:** Резкая склейка из тишины → кадр 5.4.

**Промпт изображения, стартовый кадр (EN):**

```text
The same floating low poly diorama tile of the Earth surface with green grass and a small road, three glowing outline sockets on it marking where objects used to stand, a wooden crate, a glowing turquoise pictogram figure and a white chunky cloud hovering to the right of their sockets and slightly misaligned, clean dark indigo gradient background, playful infographic look, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Rewind effect: the crate, the pictogram figure and the cloud drift backward to the left toward their outline sockets, slow down, then freeze just short of them, not fitting back in. Subtle glitch flicker. Static camera. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 5.4 · 01:37.2–01:40.4 · 3.2 с

**Озвучка:** «Океаны и атмосфера не остановятся мгновенно.»

**На экране:** Земля снова вращается, но на океанах — огромные бирюзовые водовороты и линии тока, рассогласованные с вращением; облака над океанами закручиваются в спиральные вихри. Схематично.

**Камера:** Медленная дуга (arc) влево, средний план.

**Карточки и надписи:**

- 01:37.3 — метка «ОКЕАНЫ ↻» на океане; 01:38.1 — «АТМОСФЕРА ↻» на облачном вихре (обе тип D); уходят на 01:40.2.

**Звук:** Глухой рокот океана + вихревой свист (через lowpass); музыка — тревожное остинато.

**Переход:** Плавный отъезд (непрерывно) → кадр 5.5.

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly Earth from orbit, the faceted ocean covered with large swirling turquoise flow lines and stylized eddies, white chunky clouds twisted into spiral vortices above the oceans, glowing cyan atmosphere rim, deep indigo space, schematic and cinematic, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet rotates from left to right while the ocean flow lines and cloud vortices keep swirling and lag out of sync with the surface, eddies spin slowly. Slow arc of the camera. 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 5.5 · 01:40.4–01:43.6 · 3.2 с

**Озвучка:** «Последствия такого события никуда не исчезнут.»

**На экране:** Общий план: Земля вращается, а по океанам расходятся мягкие концентрические светящиеся кольца-«эхо», облачные спирали сохраняются. Ощущение, что след события остаётся.

**Камера:** Медленный отъезд.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Низкие «эхо»-пульсации (каждое кольцо — мягкий саб-пульс); музыка продолжает нарастать.

**Переход:** Непрерывный отъезд → кадр 5.6.

**Промпт изображения, стартовый кадр (EN):**

```text
Low poly Earth in space, three-quarter view, soft concentric glowing rings rippling outward across the faceted oceans like echoes, white chunky clouds still twisted in spiral patterns, faint cyan atmosphere glow, deep indigo space with faceted stars, ominous yet beautiful, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet rotates steadily from left to right, concentric glowing rings keep rippling outward across the oceans, cloud spirals slowly rotate, the camera slowly pulls back. 3 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 5.6 · 01:43.6–01:49.6 · 6.0 с

**Озвучка:** «Даже пять секунд могло бы хватить для катастрофы планетарного масштаба.»

**На экране:** Камера медленно отдаляется, показывая Землю целиком; планета продолжает вращение. На «планетарного» (01:46.8) по всей атмосфере проходит мягкая волна свечения. Пауза на музыкальном пике, затем всё стихает.

**Камера:** Медленный отъезд + лёгкий подъём; 01:48.4–01:49.6 — камера плавно замедляется до остановки.

**Карточки и надписи:**

- 01:44.1 — полупрозрачная метка «5 СЕКУНД» (тип D) под Землёй — визуальная рифма с 1.4; тает к 01:46.0.

**Звук:** Музыкальный подъём (струнные + барабаны) → пик на 01:48.2 (удар + нарастание тарелки), затем хвост реверберации и пэд.

**Переход:** Мягкий dissolve (12 кадров) по свету → сцена 6 (комната).

**Промпт изображения, стартовый кадр (EN):**

```text
Wide cinematic shot of the full low poly planet Earth rotating in deep space, centered, cobalt and turquoise faceted oceans, green and orange faceted continents, white chunky clouds, a soft wave of cyan light glowing across the whole atmosphere, vast indigo space with faceted stars and a faint turquoise nebula, epic and contemplative, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Camera slowly pulls back and slightly up, revealing the whole planet rotating steadily from left to right, a soft wave of light passes over the atmosphere around the globe, stars drift with parallax. Majestic, 6 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

## Сцена 6. Финал

`01:49.6–02:19.7` · 30.1 с · кадры 6.1–6.6 · озвучка C16–C17 + финальный титр

- **Задача сцены.** Спокойная развязка и крючок на следующий выпуск: герой «выныривает» из мысленного эксперимента → пролёт из окна в космос → красивая вращающаяся Земля → из-за неё выходит Луна → вопрос «А ЧТО, ЕСЛИ ИСЧЕЗНЕТ ЛУНА?» → затемнение → титр канала.
- **Музыка.** Спокойно и загадочно: мягкое пианино + тёплый пэд, ~70 BPM; с выходом Луны (02:02.6) — загадочный мотив на челесте; 02:07.6 — короткий звуковой акцент под вопрос; финальный титр — лёгкий outro. Поиск: «calm mysterious piano celesta ambient», «wonder ambient outro».
- **Атмосфера (ambience).** Room tone и вечерний город в 6.1–6.2, затем мягкий космический гул.
- **Тишина и паузы.** 02:10.7–02:11.7 — затемнение с почти беззвучным хвостом перед титром канала.

### Кадр 6.1 · 01:49.6–01:53.2 · 3.6 с

**Озвучка:** «К счастью, это только мысленный эксперимент.»

**На экране:** Комната из сцены 1 — всё на своих местах. Герой моргает и «выныривает» из мысленного эксперимента: облачко мысли с маленькой Землёй над его головой лопается и рассыпается искрами-полигонами. Герой облегчённо выдыхает и откидывается на диван. Чай в кружке ровный.

**Камера:** Мягкий наезд, тёплый свет.

**Карточки и надписи:**

- 01:51.5 — бейдж тип G «МЫСЛЕННЫЙ ЭКСПЕРИМЕНТ» (верх по центру, иконка колбы, появление штампом); уходит на 01:53.0.

**Звук:** «Поп» облачка мысли с хрустальной россыпью; облегчённый выдох; тихий room tone, вечерний город; спокойное пианино.

**Переход:** Камера разворачивается к окну → кадр 6.2.

**Промпт изображения, стартовый кадр (EN):**

```text
Cozy low poly living room at dusk, everything neat and in place, the stylized low poly character in a mustard orange hoodie and teal trousers leaning back on the turquoise sofa with a relieved smile, a thought bubble above their head containing a tiny low poly Earth, a steady mug of tea on the coffee table, popcorn bowl, laptop, big window with a warm sunset and faceted city skyline, warm lamp light, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The character blinks, the thought bubble with the tiny Earth pops into sparkling low poly fragments that fade away, the character exhales with relief and sinks back into the sofa, steam rises from the mug. Gentle slow push-in. 3–4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 6.2 · 01:53.2–01:57.8 · 4.6 с

**Озвучка:** «Земля не собирается внезапно останавливаться.» (и начало: «Но теперь ты знаешь…»)

**На экране:** Герой стоит у окна, спиной к нам. Камера проходит мимо него, вылетает через окно над вечерним low-poly городом и одним непрерывным движением поднимается сквозь облака к космосу.

**Камера:** Непрерывный пролёт: проход сквозь окно → crane-up над городом → вертикальный взлёт к горизонту.

**Карточки и надписи:** нет, кадр чистый.

**Звук:** Лёгкий ветерок, городские звуки уходят вниз, переход в мягкий космический гул.

**Переход:** Непрерывно (match-move) → кадр 6.3.

**Промпт изображения, стартовый кадр (EN):**

```text
View through a big window of a cozy low poly room toward an evening low poly city, faceted skyline with warm lit windows, sunset sky fading from orange to violet, the stylized character in a mustard orange hoodie standing at the window seen from behind, low poly clouds above the city, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт изображения, финальный кадр (EN, для режима start/end frame):**

```text
High above a low poly city at dusk, the faceted city lights small below, chunky low poly clouds, the curved horizon of the Earth with a thin glowing cyan atmosphere, sky transitioning to deep indigo space with the first faceted stars, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Camera moves past the character, flies out through the window over the evening city and rises smoothly up through the clouds toward space, city lights twinkle below, the horizon curves. One continuous graceful upward flight, 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 6.3 · 01:57.8–02:02.6 · 4.8 с

**Озвучка:** «…насколько важным является обычное вращение нашей планеты.»

**На экране:** Земля в космосе — спокойная и красивая: линия терминатора, на ночной стороне мерцают огоньки городов, облака плывут, вращение ровное. Вокруг полюса — мягкая светящаяся стрелка вращения (тот же дизайн, что в 2.1).

**Камера:** Медленный облёт (arc) вправо, средне-общий план.

**Карточки и надписи:**

- 01:58.8 (на «обычное вращение») — стрелка вращения ↻ мягко подсвечивается, без текста: визуальная рифма с 2.1.

**Звук:** Тёплый пэд + пианино; очень тихий «шелест» вращения.

**Переход:** Облёт продолжается и открывает Луну → кадр 6.4.

**Промпт изображения, стартовый кадр (EN):**

```text
Beautiful calm view of the low poly planet Earth in space, half in sunlight and half in night, a clear day-night terminator line, tiny warm city lights twinkling on the night side, cobalt and turquoise faceted oceans, green and orange faceted continents, white chunky clouds, glowing cyan atmosphere rim, a soft translucent curved orange arrow around the north pole indicating rotation, deep indigo space, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The planet rotates calmly from left to right, the terminator line slowly sweeps across, city lights twinkle on the night side, clouds drift, the soft rotation arrow glides around the pole. Slow orbit of the camera. Peaceful, 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 6.4 · 02:02.6–02:07.6 · 5.0 с

**Озвучка:** «А теперь представь другое. Что, если однажды исчезнет Луна?»

**На экране:** Камера облетает Землю, и из-за её края медленно выходит гранёная low-poly Луна (серо-лавандовая, с плоскими кратерами). К слову «Луна» (02:07.0) она видна полностью; по её граням пробегает едва заметное мерцание — намёк на «исчезновение».

**Камера:** Медленный облёт (arc) влево вокруг Земли; финальная композиция — Земля слева, Луна справа.

**Карточки и надписи:**

- 02:04.0 — мини-карточка тип B возле Луны: «ЛУНА» / «Следующий мысленный эксперимент», иконка полумесяца; уходит на 02:07.2.

**Звук:** Загадочный мотив (челеста + низкий пэд); мягкое «сияние» при выходе Луны; 02:07.2 — едва слышное мерцание (glitch-shimmer).

**Переход:** Наплыв титра поверх того же плана → кадр 6.5.

**Промпт изображения, стартовый кадр (EN):**

```text
The low poly Earth in the left half of the frame and a faceted low poly Moon in grey-lavender tones with flat faceted craters emerging from behind the Earth on the right, cool rim light on the Moon, soft warm sunlight on the Earth, deep indigo space with faceted stars, mysterious calm mood, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Slow orbit of the camera around the Earth, the faceted Moon slowly emerges from behind the planet's edge and moves into full view, at the end a faint flicker ripples across the Moon's facets. Calm and mysterious, 5 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 6.5 · 02:07.6–02:11.7 · 4.1 с

**Озвучка:** — (пауза после вопроса)

**На экране:** Финальный вопрос «А ЧТО, ЕСЛИ ИСЧЕЗНЕТ ЛУНА?» на фоне Земли и Луны. Луна на миг рассыпается на светящиеся треугольники и собирается обратно (тизер). Затем — затемнение в чёрный (02:10.7–02:11.7).

**Камера:** Почти статика, очень медленный наезд.

**Карточки и надписи:**

- 02:07.6 — титр тип F в две строки: «А ЧТО, ЕСЛИ» (мелко, сверху) и «ИСЧЕЗНЕТ ЛУНА?» (крупно); появление по маске + лёгкое мерцание букв; уходит вместе с затемнением.

**Звук:** 02:07.6 — короткий звуковой акцент (глубокий «бум» + хрустальный звон); спокойная загадочная музыка; 02:10.7 — затухание.

**Переход:** Затемнение в чёрный (1.0 с) → кадр 6.6.

**Промпт изображения, стартовый кадр (EN):**

```text
The low poly Earth on the left and the faceted grey-lavender low poly Moon on the right, the Moon partially dissolving into small glowing triangular fragments drifting away, deep indigo space, mysterious mood, empty space at the top center for a title, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
Static composition with a very slow push-in, the Moon briefly dissolves into glowing triangular fragments and reassembles, the Earth keeps rotating slowly, then everything slowly fades to black. 4 seconds. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---

### Кадр 6.6 · 02:11.7–02:19.7 · 8.0 с

**Озвучка:** — (без голоса)

**На экране:** Финальный титр канала / конечная заставка YouTube: тёмный фон, маленькая вращающаяся low-poly Земля сверху по центру, название канала, кнопка подписки и два слота под рекомендуемые видео (элементы конечной заставки добавляются в YouTube Studio — зоны оставить пустыми). Внизу мелко — научная оговорка.

**Камера:** Статика.

**Карточки и надписи:**

- 02:11.9 — название канала (верх, под Землёй).
- Зоны под элементы конечной заставки: два прямоугольника 16:9 слева и справа, круг подписки по центру снизу.
- 02:12.5 — оговорка внизу (мелко, 70% непрозрачности): «Гипотетический сценарий. Реальные последствия зависят от того, как именно и насколько быстро происходила бы остановка. Визуализация схематична.»

**Звук:** 02:11.7 — лёгкий outro-акцент; далее мягкий пэд, fade-out 02:18.7–02:19.7.

**Переход:** Конец ролика.

**Промпт изображения, стартовый кадр (EN):**

```text
Dark deep indigo background with a subtle faceted star field, a small low poly Earth slowly rotating at the top center, soft cyan glow, lots of clean empty space for end screen elements, minimal and elegant, low poly 3D animation style, faceted flat-shaded triangular polygons, clean geometric silhouettes, stylized miniature look, saturated palette of cobalt blue, turquoise, emerald green and warm orange, soft volumetric cinematic lighting, soft shadows, gentle ambient occlusion, subtle rim light, high quality 3D render, 16:9, no text, no letters, no watermark
```

**Промпт анимации (EN):**

```text
The small Earth rotates slowly from left to right, stars twinkle softly, extremely subtle camera drift. 8 seconds, seamless loop. Keep the low poly flat-shaded style and rigid geometry, consistent design with the reference, no morphing, no flicker, no text.
```

---


---

## 6. Звук и сведение

### 6.1 Музыка

Лучше всего одна музыкальная тема или пакет стемов одного автора: тогда шесть сцен звучат как одно целое. Если собирать музыку из стоков (YouTube Audio Library, Artlist, Epidemic Sound, Musicbed), возьмите 3–4 трека одного автора или пака. Переходите между ними на склейках сцен: кроссфейд 1–2 с или обрыв в моменты тишины. Музыкальная драматургия и поисковые запросы для каждой сцены указаны в разделе 5, в шапке сцены.

| Сцена | Музыкальная функция |
|---|---|
| 1 | тёмный космический эмбиент → обрыв в тишину → тикающий пульс → игривое пиццикато → райзер |
| 2 | любопытный «научный» пульс, ~100 BPM, разреженный под карточки |
| 3 | басовый дрон, низкие удары, крещендо струнных |
| 4 | воздушные пэды → тревожное остинато → полный билд → обрыв |
| 5 | тишина и тиканье → большой подъём на запуске → удар «Нет» → крещендо → пик |
| 6 | спокойное пианино → загадочная челеста → акцент под вопрос → outro |

### 6.2 Уровни и сведение

- **Голос:** −16…−14 LUFS (short-term), пики не выше −3 dBFS. Обработка: срез низа (HPF) на 80 Гц, лёгкий де-эссер, компрессор 3:1 с подавлением 3–4 dB, немного «воздуха» на 10–12 кГц. Исходник — моно MP3 44.1 кГц, поэтому на таймлайн уже кладётся WAV 48 кГц.
- **Музыка под голосом** — на 14–18 dB тише голоса, в паузах без голоса — на 6 dB громче. Сайдчейн-дакинг 4–6 dB (атака 50 мс, релиз 300 мс) или ручная автоматизация громкости.
- **SFX** — на 12–20 dB тише голоса. Звуки карточек тихие, не громче −18 dB относительно голоса.
- **Атмосферы** (ambience) — фон, на 24–30 dB тише голоса.
- **Панорама:** голос всегда по центру. Движущиеся SFX (пролёты, ветер, вода) панорамируются по направлению движения, слева направо — на восток.
- **Мастер:** −14 LUFS integrated, true peak −1 dBTP.

### 6.3 Ключевые моменты тишины

| Таймкод | Что происходит | Зачем |
|---|---|---|
| 00:09.4–00:11.3 | полная тишина после глухого удара | шок от остановки |
| 00:19.0 | музыка обрывается на слове «проблема» | интрига |
| 00:47.9–00:48.2 | пауза в музыке на остановке тележки | подчеркнуть инерцию |
| 01:24.9–01:25.6 | ветер обрывается в тишину космоса | контраст перед кульминацией |
| 01:25.6–01:27.1 | почти тишина | ожидание перед отсчётом |
| 01:35.8–01:37.2 | тишина после «Нет.» | главный драматический акцент |
| 02:10.7–02:11.7 | затемнение | точка перед титром канала |

### 6.4 Список SFX (подобрать из одной библиотеки)

- **Космос:** гул и дрон, саб-бум, импакт, металлический «тук», reverse swell, райзер, мерцание, глитч-мерцание.
- **Движение:** whoosh (короткий, длинный, whip), пролёт мимо камеры, раскрутка турбины.
- **UI:** стеклянный пинг, поп и щелчок, тики счётчика, тиканье часов, «скретч», перемотка плёнки.
- **Вода:** прибой → тяжёлый рокот, всплеск, «бух» массы воды (slosh), фильтрованный поток.
- **Ветер:** лёгкий, сильный, свистящий; шелест листвы, хлопанье флагов, дребезг вывески, гул ветряков.
- **Лаборатория:** стук колёс по рельсам, металлический «клац», скольжение, мягкий «плюх» на мат.
- **Комната:** хруст попкорна, глоток, шорох одежды, скрип дивана, room tone, вечерний город, «поп» облачка мысли с хрустальной россыпью, облегчённый выдох.
- **Финал:** короткий звуковой акцент (outro sting).

---

## 7. Монтаж: чек-лист и экспорт

- [ ] Проект 1920×1080, 24 fps, 48 кГц; VO-мастер стоит с 00:00, аниматик лежит поверх.
- [ ] Все 33 кадра заменены, длительности совпадают с таймкодами (±2 кадра).
- [ ] Земля, Луна, герой и комната одинаковые во всех кадрах; вращение везде слева направо.
- [ ] Стоп-моменты точно на 00:09.3, 00:35.5, 00:47.9 и 01:16.4; запуск — на 01:32.1; «Нет» — на 01:35.8.
- [ ] Карточки стоят по таймкодам, внутри зоны безопасности и не перекрывают Землю; текст вычитан (раздел 3.7).
- [ ] Бейдж «СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ» стоит на 00:54.0–01:24.5, оговорка — в финальном титре.
- [ ] Нет крови, травм, пострадавших и графичных разрушений.
- [ ] Музыка не перекрывает голос, моменты тишины работают.
- [ ] Субтитры `subtitles_ru.srt` загружены в YouTube Studio отдельным файлом, а не вшиты в видео.
- [ ] Элементы конечной заставки добавлены в YouTube Studio на 02:11.7–02:19.7.

**Экспорт:** H.264 (или H.265), 1920×1080, 24 fps, VBR в 2 прохода, 16–20 Мбит/с, профиль High; звук AAC-LC 320 кбит/с, 48 кГц, стерео; громкость −14 LUFS / −1 dBTP. На тёмных градиентах космоса возможен бандинг (ступеньки). Высокий битрейт и едва заметный шум 0.5% только на фоне (dithering) убирают его, не превращаясь в зерно.

---

## 8. Научная корректность

- Все цифры и формулировки на экране взяты из TXT-сценария или записанной озвучки: «≈ 1670 км/ч» на экваторе, определение инерции, «вода продолжает движение», «атмосфера обладает инерцией», «5 секунд». Новых научных фактов на экране нет.
- Карточка «1670 КМ/Ч» показывается над экватором (кадр 2.2), потому что эта цифра относится именно к экватору. Не переносите её на планы других широт.
- Земля вращается с запада на восток. Поэтому всё, что «продолжает двигаться», в ролике движется на восток — вправо по экрану при севере вверху. Это внутренняя логика изображения, отдельной надписью она не выводится.
- Оговорка из TXT (п. 6 «Важно для монтажа») реализована двумя способами: бейджем «СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ» на 00:54.0–01:24.5 и текстом в финальном титре. Вал у побережья и ветер в городе условные: без масштаба, без цифр, без прогнозов.
- «Люди» в кадрах 2.4 и 5.3 показаны пиктограммой, а не персонажем. В опасных сценах (3.4, 4.5) людей нет.

---

## 9. Файлы проекта

```text
earth_stop_5s/
├── PRODUCTION_PLAN.md            ← этот документ
├── shotlist.csv                  ← таблица 33 кадров: таймкоды, озвучка, промпты (UTF-8, открывается в Excel / Google Таблицах)
├── animatic_slates.mp4           ← аниматик: слайды кадров с таймкодами на мастер-озвучке
├── subtitles_ru.srt              ← русские субтитры по мастер-таймлайну
├── audio/
│   ├── VO_master_timed_48k.wav   ← озвучка с паузами, 2:19.7 — класть на таймлайн с 00:00
│   └── vo_scenes/scene1..6_vo.wav← сырые фрагменты озвучки по сценам (без добавленных пауз)
└── src/                          ← источник и скрипты пересборки
    ├── shots.yaml                ← все кадры (правки — здесь)
    ├── plan_template.md          ← общие разделы документа
    ├── timeline.py               ← нарезка озвучки и паузы → мастер-таймкоды
    ├── render_plan.py            ← собирает PRODUCTION_PLAN.md и shotlist.csv
    ├── build_audio.sh            ← собирает VO-мастер, фрагменты по сценам и субтитры
    └── animatic.py               ← собирает animatic_slates.mp4
```

Пересборка после правок (из папки `earth_stop_5s`):

```bash
python3 src/render_plan.py                                        # документ + CSV
bash src/build_audio.sh "путь/к/озвучке.mp3"                      # VO-мастер, фрагменты, субтитры
python3 src/animatic.py                                           # аниматик
```
