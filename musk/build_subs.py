# Subtitle timing: script text (exact wording) aligned 1:1 to whisper word timestamps,
# word edges snapped out of detected pauses. Output: subs.js
import json, re, subprocess
TEXT = ("Представь, | что ты родился | сыном Илона Маска. | Твоё детство | начинается необычно. | Пока другие дети | получают имена | вроде Артём | или Максим, | твой отец | называет тебя… | Экс Эш | Эй Твелв. | "
        "Да, это не пароль | от секретной базы. | Это твоё | настоящее имя. | В три года | ты уже знаешь, | что такое ракеты, | искусственный интеллект | и электромобили. | "
        "Вместо обычных игрушек | у тебя миниатюрные | Tesla, | а вместо сказок | на ночь отец | рассказывает тебе | о колонизации Марса. | "
        "В семь лет | ты идёшь в школу. | Учительница спрашивает | твоё имя. | Ты отвечаешь… | и она просто | решает записать тебя | как Икс. | "
        "В пятнадцать лет | одноклассники просят | у родителей деньги | на новый телефон, | а ты просишь | у отца миллиард | долларов | на собственный | космический стартап. | "
        "Но есть | одна проблема. | Ты просто хочешь | погулять с друзьями, | а отец уже планирует | отправить тебя | на Марс. | "
        "Вот такая жизнь, | когда твой папа — | Илон Маск. | А ты бы хотел | родиться его сыном?")
raw_tokens = TEXT.replace(' — ', '\u00a0— ').split(' ')
breaks = set(); tokens = []
for tk in raw_tokens:
    if tk == '|': breaks.add(len(tokens) - 1)
    else: tokens.append(tk)
W = json.load(open('words.json'))
assert len(tokens) == len(W), (len(tokens), len(W))
# pauses
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", "voice.mp3", "-af", "silencedetect=noise=-38dB:d=0.22", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
sil = list(zip(st, en))
words = []
for tok, w in zip(tokens, W):
    a, b = w['a'], w['b']
    for s0, s1 in sil:
        if s0 - 0.25 <= a < s1 and b > s1: a = s1
        elif s0 <= a < s1: a = s1
        if s0 < b <= s1 + 0.05 and a < s0: b = s0
    words.append([tok.replace(' ', ' '), round(a, 2), round(max(b, a + 0.12), 2)])
# fix the spoken name: "тебя…" ends at the pause, name spans the next phrase
for i, (t, a, b) in enumerate(words):
    if t == 'тебя…': words[i][2] = min(b, 11.73)
    if t == 'Экс': words[i][1] = max(a, 12.13)
KEY = {
 'Илона': 'y', 'Маска.': 'y', 'необычно.': 'y', 'Артём': 'o', 'Максим,': 'o', 'Экс': 'm', 'Эш': 'm', 'Эй': 'm', 'Твелв.': 'm',
 'пароль': 'y', 'секретной': 'y', 'базы.': 'y', 'настоящее': 'y', 'имя.': 'y', 'три': 'y', 'года': 'y',
 'ракеты,': 'c', 'искусственный': 'c', 'интеллект': 'c', 'электромобили.': 'c', 'Tesla,': 'c', 'сказок': 'y',
 'колонизации': 'o', 'Марса.': 'o', 'семь': 'y', 'школу.': 'y', 'Учительница': 'y', 'Икс.': 'm',
 'пятнадцать': 'y', 'новый': 'y', 'телефон,': 'y', 'миллиард': 'g', 'долларов': 'g', 'космический': 'c', 'стартап.': 'c',
 'одна': 'r', 'проблема.': 'r', 'погулять': 'y', 'друзьями,': 'y', 'Марс.': 'o', 'Илон': 'y', 'Маск.': 'y', 'хотел': 'y', 'сыном?': 'y'}
# 'лет' only after numbers
for i, wd in enumerate(words):
    k = KEY.get(wd[0])
    if wd[0] == 'лет' and words[i - 1][0] in ('семь', 'пятнадцать'): k = 'y'
    wd.append(k or '')
# chunking
chunks, cur = [], []
def flush():
    global cur
    if cur: chunks.append(cur); cur = []
for i, wd in enumerate(words):
    cur.append(wd)
    if i in breaks: flush()
flush()
res = []
for i, c in enumerate(chunks):
    a = c[0][1] - 0.04; b = c[-1][2] + 0.3
    if i + 1 < len(chunks): b = min(max(b, chunks[i + 1][0][1] - 0.04 if chunks[i + 1][0][1] - c[-1][2] < 0.7 else b), chunks[i + 1][0][1] - 0.04)
    res.append({'a': round(a, 2), 'b': round(b, 2), 'w': c})
open('subs.js', 'w').write('window.SUBS=' + json.dumps(res, ensure_ascii=False) + ';')
for r in res: print(f"{r['a']:6.2f}-{r['b']:6.2f}  " + ' '.join(x[0] + ('*' if x[3] else '') for x in r['w']))
