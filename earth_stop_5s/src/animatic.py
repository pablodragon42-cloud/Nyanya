#!/usr/bin/env python3
"""Собирает animatic_slates.mp4: слайд на каждый кадр (номер, таймкод, что на экране, озвучка, карточки)
поверх мастер-озвучки. Карточка подсвечивается в момент своего появления. Бегущий таймкод и прогресс-бар
рисует ffmpeg. Нужны: Pillow, PyYAML, ffmpeg. Запуск из папки earth_stop_5s: python3 src/animatic.py"""
import os, re, subprocess, sys, tempfile
import yaml
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import timeline as T

W, H = 1920, 1080
FONT_DIRS = ["/usr/share/fonts/opentype/inter", "/usr/share/fonts/truetype/dejavu"]
SCENE_COL = {1: (124, 92, 255), 2: (92, 225, 255), 3: (34, 195, 201), 4: (111, 227, 255), 5: (255, 138, 61), 6: (169, 167, 199)}
BG, TXT, DIM, ORANGE, CYAN = (10, 16, 48), (255, 255, 255), (150, 170, 210), (255, 138, 61), (92, 225, 255)
CUE_HOLD = 2.5  # сколько секунд карточка считается «текущей»

def font(weight, size):
    names = {"black": ["Inter-Black.otf", "DejaVuSans-Bold.ttf"], "bold": ["Inter-Bold.otf", "DejaVuSans-Bold.ttf"],
             "semi": ["Inter-SemiBold.otf", "DejaVuSans-Bold.ttf"], "reg": ["Inter-Regular.otf", "DejaVuSans.ttf"],
             "ital": ["Inter-Italic.otf", "DejaVuSans-Oblique.ttf"]}[weight]
    for d in FONT_DIRS:
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def sec(tc):
    m, s = tc.split(":"); return int(m) * 60 + float(s)

CUE_RE = re.compile(r"^\s*(\d{2}:\d{2}\.\d|\d{1,2}\.\d)\b")
def cue_time(card):
    m = CUE_RE.match(card)
    if not m: return None
    t = m.group(1)
    return sec(t) if ":" in t else float(t)

GLYPH_FIX = {"✕": "×", "⏸": "‖", "⏪": "<<"}  # символов нет в Inter — подменяем только в аниматике

def wrap(draw, text, fnt, width, max_lines=None):
    for k, v in GLYPH_FIX.items(): text = text.replace(k, v)
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if draw.textlength(test, font=fnt) <= width: cur = test
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    if max_lines and len(lines) > max_lines:
        lines = lines[:max_lines]; lines[-1] = lines[-1].rstrip(" ,.;:") + "…"
    return lines

def slate(sc, sh, active_idx, path):
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    for y in range(H):  # мягкий вертикальный градиент
        k = y / H; d.line([(0, y), (W, y)], fill=(int(10 + 17 * k), int(16 + 4 * k), int(48 + 22 * k)))
    col = SCENE_COL[sc["n"]]
    d.rectangle([0, 0, 14, H], fill=col)
    a, b = map(sec, sh["tc"])
    d.text((80, 50), f"СЦЕНА {sc['n']} · {sc['title'].upper()}", font=font("semi", 34), fill=col)
    d.text((80, 100), f"КАДР {sh['id']}", font=font("black", 120), fill=TXT)
    d.text((80, 245), f"{sh['tc'][0]}–{sh['tc'][1]}  ·  {b - a:.1f} с", font=font("semi", 38), fill=DIM)
    d.text((W - 80, 58), "АНИМАТИК · заменить клипом", font=font("reg", 26), fill=(110, 125, 170), anchor="ra")
    # левая колонка
    x, y, cw = 80, 330, 1000
    d.text((x, y), "НА ЭКРАНЕ", font=font("bold", 26), fill=CYAN); y += 42
    for ln in wrap(d, sh["screen"].strip(), font("reg", 31), cw, 12):
        d.text((x, y), ln, font=font("reg", 31), fill=TXT); y += 42
    y += 18
    d.text((x, y), "КАМЕРА", font=font("bold", 26), fill=CYAN); y += 42
    for ln in wrap(d, sh["camera"].strip(), font("reg", 29), cw, 4):
        d.text((x, y), ln, font=font("reg", 29), fill=DIM); y += 38
    # правая колонка
    x, y, cw = 1160, 330, 680
    d.text((x, y), "ОЗВУЧКА", font=font("bold", 26), fill=CYAN); y += 42
    for ln in wrap(d, sh["vo"].strip(), font("ital", 33), cw, 5):
        d.text((x, y), ln, font=font("ital", 33), fill=TXT); y += 44
    y += 22
    cards = sh.get("cards") or []
    d.text((x, y), "КАРТОЧКИ И НАДПИСИ" if cards else "КАРТОЧЕК НЕТ", font=font("bold", 26), fill=CYAN); y += 42
    for i, c in enumerate(cards):
        on = i == active_idx
        f = font("semi" if on else "reg", 26)
        lines = wrap(d, c.strip(), f, cw - 24, 4)
        h = len(lines) * 34
        if y + h > 990: break
        if on:
            d.rounded_rectangle([x - 14, y - 8, x + cw, y + h + 4], radius=12, fill=(60, 34, 20), outline=ORANGE, width=3)
        for ln in lines:
            d.text((x, y), ln, font=f, fill=ORANGE if on else DIM); y += 34
        y += 14
    img.save(path)

def main():
    with open(os.path.join(HERE, "shots.yaml"), encoding="utf-8") as fh:
        data = yaml.safe_load(fh)
    vo = os.path.join(ROOT, "audio", "VO_master_timed_48k.wav")
    if not os.path.exists(vo):
        sys.exit("Нет audio/VO_master_timed_48k.wav — сначала запустите src/build_audio.sh")
    total = T.build()[1]
    tmp = tempfile.mkdtemp(prefix="animatic_")
    segs = []  # (png, duration)
    for sc in data["scenes"]:
        for sh in sc["shots"]:
            a, b = map(sec, sh["tc"])
            cues = sorted((t, i) for i, c in enumerate(sh.get("cards") or []) if (t := cue_time(c)) is not None and a <= t < b)
            cuts = sorted({a, b} | {t for t, _ in cues} | {t + CUE_HOLD for t, _ in cues if t + CUE_HOLD < b})
            for k, (s, e) in enumerate(zip(cuts, cuts[1:])):
                live = [i for t, i in cues if t <= s + 1e-6 < t + CUE_HOLD]  # самая поздняя из «живых» карточек
                png = os.path.join(tmp, f"{sh['id']}_{k}.png")
                slate(sc, sh, live[-1] if live else None, png); segs.append((png, e - s))
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as fh:
        for p, dur in segs: fh.write(f"file '{p}'\nduration {dur:.4f}\n")
        fh.write(f"file '{segs[-1][0]}'\n")
    fnt = next((os.path.join(dd, n) for dd in FONT_DIRS for n in ("Inter-Bold.otf", "DejaVuSans-Bold.ttf") if os.path.exists(os.path.join(dd, n))), "")
    vf = (f"[0:v]fps=24,format=yuv420p,drawbox=x=0:y=1040:w=iw:h=40:color=0x070B22@1:t=fill,"
          f"drawtext=fontfile='{fnt}':text='%{{pts\\:hms}}':x=80:y=1046:fontsize=26:fontcolor=0xBFD7FF[v0];"
          f"color=c=0xFF8A3D:s={W}x8:r=24[bar];[v0][bar]overlay=x='-W+W*t/{total:.3f}':y=1032:shortest=1[v]")
    out = os.path.join(ROOT, "animatic_slates.mp4")
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                    "-i", vo, "-filter_complex", vf, "-map", "[v]", "-map", "1:a", "-t", f"{total:.3f}",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-tune", "stillimage", "-r", "24",
                    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], check=True)
    print(f"OK: {out} ({len(segs)} слайдов, {total:.1f} с)")

if __name__ == "__main__":
    main()
