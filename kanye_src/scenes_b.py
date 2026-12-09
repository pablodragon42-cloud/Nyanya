# Scenes 3-4: the music world, age 15 (29.7 - 56.3 s)
import math, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from fx import *
from figures import person, crowd
from scenes_a import night_city, flash_times, flash_amt, phone, GOLD, WHITE

PURP = (150, 90, 255)
CYAN = (90, 200, 255)


def label(im, txt, x, y, size=40, col=WHITE, alpha=1.0, anchor="l"):
    ti = text_img(txt, font("Montserrat-Black.ttf", size), col, spacing=6, shadow=6)
    cx = x + ti.width / 2 if anchor == "l" else x
    paste_c(im, ti, cx, y, alpha=alpha)


# ================================================================== S6: triptych music / fashion / ideas (29.7 - 34.9)
def panel_music(t, w, h):
    im = vgrad(w, h, [(0, (20, 18, 30)), (1, (10, 10, 16))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    n = 12
    for i in range(n):
        x = 50 + i * (w - 100) / (n - 1)
        # meter
        lvl = 0.35 + 0.35 * abs(math.sin(t * (3 + i * 0.37) + i)) + 0.25 * abs(math.sin(t * 7.1 + i * 2.3))
        segs = 14
        for k in range(segs):
            y = h * 0.42 - k * 14
            on = k / segs < lvl
            c = (80, 230, 120) if k < 9 else ((255, 210, 60) if k < 12 else (255, 70, 60))
            d.rectangle([x - 12, y - 10, x + 12, y], fill=c if on else (34, 34, 44))
            if on:
                L.rect([x - 12, y - 10, x + 12, y], c, 0.6)
        # knobs
        for k in range(2):
            ky = h * 0.5 + k * 46
            d.ellipse([x - 15, ky - 15, x + 15, ky + 15], fill=(60, 60, 72))
            a = math.radians(-220 + 260 * ((i * 0.13 + k * 0.4) % 1))
            d.line([(x, ky), (x + math.cos(a) * 13, ky + math.sin(a) * 13)], fill=(240, 240, 250), width=3)
        # fader
        d.rectangle([x - 3, h * 0.66, x + 3, h * 0.94], fill=(6, 6, 8))
        fy = h * (0.7 + 0.2 * (0.5 + 0.5 * math.sin(t * 0.9 + i * 0.8)))
        d.rounded_rectangle([x - 16, fy - 10, x + 16, fy + 10], radius=4, fill=(210, 210, 220))
    return add(im, L.get(blur=3, gain=1.0))


def panel_fashion(t, w, h, prog):
    im = vgrad(w, h, [(0, (236, 226, 210)), (1, (214, 202, 184))])
    d = ImageDraw.Draw(im)
    # swatches
    for i, col in enumerate(((40, 40, 46), (190, 160, 120), (120, 30, 40), (230, 230, 226), (90, 100, 70))):
        x, y = w - 170, 40 + i * 92
        d.rectangle([x, y, x + 120, y + 76], fill=col)
        d.ellipse([x + 52, y - 8, x + 68, y + 8], fill=(200, 40, 40))
    # croquis + long coat, drawn progressively
    strokes = [
        [(330, 60), (360, 52), (378, 70), (372, 100), (350, 110), (330, 98), (326, 76), (330, 60)],
        [(352, 110), (352, 130)],
        [(290, 140), (352, 128), (414, 140)],
        [(290, 140), (268, 300), (250, 470)],
        [(414, 140), (436, 300), (456, 470)],
        [(300, 150), (280, 300), (300, 480), (340, 480), (352, 260)],
        [(404, 150), (424, 300), (406, 480), (366, 480), (352, 260)],
        [(352, 130), (352, 470)],
        [(320, 480), (316, 540)], [(386, 480), (392, 540)],
        [(330, 200), (352, 230), (374, 200)],
    ]
    total = sum(len(s) - 1 for s in strokes)
    nshow = prog * total
    c = 0
    sx, sy = 1.15, 1.0
    for s in strokes:
        for i in range(len(s) - 1):
            if c >= nshow:
                break
            f = min(1, nshow - c)
            (x0, y0), (x1, y1) = s[i], s[i + 1]
            d.line([(x0 * sx, y0 * sy), ((x0 + (x1 - x0) * f) * sx, (y0 + (y1 - y0) * f) * sy)], fill=(30, 26, 30), width=4)
            c += 1
    # pencil
    d.polygon([(560, 470), (590, 440), (700, 330), (720, 350), (610, 460)], fill=(240, 190, 60))
    d.polygon([(560, 470), (590, 440), (582, 478)], fill=(40, 30, 30))
    return im


def panel_ideas(t, w, h):
    im = vgrad(w, h, [(0, (150, 110, 70)), (1, (120, 86, 54))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    rnd = random.Random(9)
    pins = []
    for i in range(7):
        x, y = 80 + (i % 4) * 240 + rnd.uniform(-20, 20), 70 + (i // 4) * 250 + rnd.uniform(-20, 20)
        cv = Image.new("RGBA", (150, 170), (245, 245, 240, 255))
        ImageDraw.Draw(cv).rectangle([12, 12, 138, 130], fill=rnd.choice(((60, 80, 130), (130, 60, 70), (200, 160, 90),
                                                                             (60, 110, 90), (40, 40, 50))))
        cv = cv.rotate(rnd.uniform(-10, 10), expand=True, resample=Image.BILINEAR)
        im.paste(cv, (int(x), int(y)), cv)
        pins.append((x + 75, y + 14))
    for a, b in ((0, 5), (5, 2), (2, 6), (1, 4), (4, 3)):
        d.line([pins[a], pins[b]], fill=(210, 40, 40), width=3)
    for p in pins:
        d.ellipse([p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9], fill=(230, 50, 50))
    # glowing idea bulb
    bx, by = w / 2, h * 0.55
    glow = 0.7 + 0.3 * math.sin(t * 6)
    L.disc(bx, by, 150, (255, 220, 120), 0.6 * glow)
    d.ellipse([bx - 60, by - 70, bx + 60, by + 50], fill=(255, 236, 160))
    d.rectangle([bx - 28, by + 40, bx + 28, by + 86], fill=(150, 150, 160))
    for k in range(3):
        d.line([(bx - 28, by + 52 + k * 12), (bx + 28, by + 52 + k * 12)], fill=(90, 90, 100), width=3)
    for i in range(8):
        a = i * math.tau / 8
        L.line([(bx + math.cos(a) * 95, by - 10 + math.sin(a) * 95), (bx + math.cos(a) * 150, by - 10 + math.sin(a) * 150)],
               (255, 230, 150), 12, glow)
    return add(im, L.get(blur=4, gain=1.2))


def s_triptych(t):
    im = vgrad(W, H, [(0, (10, 8, 16)), (1, (18, 12, 24))])
    L = Lights()
    bokeh(L, 61, 30, (0, 0, W, H), 20, 60, [PURP, CYAN, (255, 180, 120)], t, drift=(8, -6), tw=1.2, alpha=0.4)
    im = add(im, L.get(blur=6))
    pw, ph = 1000, 540
    # the music panel starts alone in the centre (bigger), then moves up when fashion arrives
    mv = eout((t - 32.55) / 0.45)
    items = [(29.75, lerp(900, 285, mv), panel_music(t, pw, ph), "МУЗЫКА", -1, lerp(1.0, 0.85, mv)),
             (32.85, 780, None, "МОДА", 1, 0.85), (33.45, 1275, panel_ideas(t, pw, ph), "ИДЕИ", -1, 0.85)]
    for ts, cy, pnl, lab, side, sc in items:
        if t < ts:
            continue
        if pnl is None:
            pnl = panel_fashion(t, pw, ph, clamp01((t - ts) / 1.4))
        k = eout((t - ts) / 0.45)
        x = lerp(W / 2 + side * 1200, W / 2, k)
        frame = Image.new("RGB", (pw + 12, ph + 12), (240, 240, 245))
        frame.paste(pnl, (6, 6))
        frame = frame.resize((int(frame.width * sc), int(frame.height * sc)), Image.BILINEAR)
        im.paste(frame, (int(x - frame.width / 2), int(cy - frame.height / 2)))
        label(im, lab, x - frame.width / 2 + 26, cy - frame.height / 2 + 44, int(46 * sc),
              WHITE if lab != "МОДА" else (30, 26, 30), alpha=k)
    z = lerp(1.0, 1.04, (t - 29.7) / 5.2)
    return cam(im, W / 2, H / 2, z)


# ================================================================== S7: the studio door (34.9 - 37.2)
def s_door(t):
    lt = t - 34.9
    im = vgrad(W, H, [(0, (10, 9, 14)), (0.75, (20, 18, 24)), (1, (8, 8, 10))])
    d = ImageDraw.Draw(im)
    x0, x1, y0, y1 = 360, 720, 480, 1480
    d.rectangle([0, 1480, W, H], fill=(14, 13, 18))
    f = 0.06 + 0.8 * ease((t - 35.6) / 1.0)
    # room behind the door
    room = vgrad(x1 - x0, y1 - y0, [(0, (70, 40, 140)), (0.6, (120, 70, 200)), (1, (40, 30, 80))])
    rd = ImageDraw.Draw(room)
    rnd = random.Random(3)
    for i in range(40):
        x, y = rnd.uniform(0, x1 - x0), rnd.uniform(200, 900)
        c = rnd.choice(((120, 255, 160), (255, 200, 80), (255, 90, 90), (120, 200, 255)))
        rd.rectangle([x, y, x + 6, y + 4], fill=c)
    im.paste(room, (x0, y0))
    L = Lights()
    L.rect([x0, y0, x0 + (x1 - x0) * (1 - f * 0.85) + 4, y1], PURP, 0.5 * f + 0.1)
    # light wedge on the floor
    xr = x1 - (x1 - x0) * f * 0.85
    L.poly([(x0, y1), (xr + (x1 - xr), y1), (x1 + 600 * f + 60, H), (x0 - 200 * f, H)], (170, 120, 255), 0.35 * f + 0.05)
    im = add(im, L.get(blur=8))
    d = ImageDraw.Draw(im)
    # door leaf swinging open toward us (hinge on the left)
    d.polygon([(x0, y0), (xr, y0 - 50 * f), (xr, y1 + 50 * f), (x0, y1)], fill=(26, 22, 30))
    d.ellipse([xr - 30 - 20 * (1 - f), (y0 + y1) / 2 - 8, xr - 14 - 20 * (1 - f), (y0 + y1) / 2 + 8], fill=(120, 110, 120))
    d.rectangle([x0 - 22, y0 - 22, x0, y1], fill=(36, 32, 40))
    d.rectangle([x1, y0 - 22, x1 + 22, y1], fill=(36, 32, 40))
    d.rectangle([x0 - 22, y0 - 22, x1 + 22, y0], fill=(36, 32, 40))
    # child walking to the door
    m, md = new_mask()
    k = clamp01(lt / 2.0)
    person(md, 560, lerp(1880, 1640, eout(k)), lerp(4.4, 3.5, eout(k)), "child", "back", "walk" if lt < 1.6 else "stand",
           t * 9)
    im = rim_composite(im, m, body=(12, 10, 16), rim=(180, 140, 255), rim_w=6, light_dir=(0, -1), halo=0.6 * f + 0.1)
    return cam(im, 540, 1000, lerp(1.0, 1.08, ease(lt / 2.3)))


# ================================================================== S8: inside the studio (37.2 - 41.75)
@lru_cache(None)
def studio_bg():
    w, h = 1400, 1920
    im = vgrad(w, h, [(0, (16, 10, 30)), (0.6, (30, 18, 52)), (1, (10, 8, 16))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # acoustic panels
    for r_ in range(3):
        for c_ in range(7):
            x, y = 40 + c_ * 200, 120 + r_ * 210
            d.rectangle([x, y, x + 180, y + 190], fill=(24, 16, 40))
            for k in range(6):
                d.rectangle([x + 10 + k * 28, y + 10, x + 26 + k * 28, y + 180], fill=(30, 20, 50))
    # LED strip on the ceiling
    d.rectangle([0, 60, w, 72], fill=(190, 140, 255))
    L.rect([0, 40, w, 92], PURP, 0.9)
    # speakers on stands
    for x in (190, 1210):
        d.rectangle([x - 90, 760, x + 90, 1060], fill=(14, 12, 18))
        d.ellipse([x - 60, 870, x + 60, 990], fill=(30, 28, 36))
        d.ellipse([x - 25, 790, x + 25, 840], fill=(30, 28, 36))
        d.rectangle([x - 10, 1060, x + 10, 1400], fill=(12, 10, 16))
    return add(im, L.get(blur=10, gain=1.0))


def daw_screen(t, w, h):
    im = Image.new("RGB", (w, h), (24, 26, 32))
    d = ImageDraw.Draw(im)
    lanes = 8
    lh = (h - 40) / lanes
    rnd = random.Random(5)
    cols = [(240, 90, 120), (90, 200, 255), (255, 190, 80), (140, 230, 140), (190, 120, 255), (255, 130, 90), (120, 160, 255),
            (230, 230, 120)]
    d.rectangle([0, 0, w, 30], fill=(36, 38, 46))
    for i in range(lanes):
        y = 36 + i * lh
        d.rectangle([0, y, 70, y + lh - 4], fill=(44, 46, 56))
        d.rectangle([6, y + 6, 18, y + lh - 10], fill=cols[i])
        x = 80
        while x < w - 20:
            cw = rnd.randint(60, 200)
            filled = rnd.random() < 0.6
            if filled:
                d.rectangle([x, y + 3, x + cw, y + lh - 6], fill=tuple(int(c * 0.55) for c in cols[i]))
                for k in range(0, cw, 4):
                    a = (lh * 0.3) * abs(math.sin(k * 0.21 + i)) * rnd.uniform(0.4, 1.0)
                    d.line([(x + k, y + lh / 2 - a), (x + k, y + lh / 2 + a)], fill=cols[i], width=2)
            else:
                d.rectangle([x, y + 3, x + cw, y + lh - 6], outline=tuple(int(c * 0.6) for c in cols[i]), width=2)
            x += cw + rnd.randint(6, 60)
    px = 80 + ((t * 120) % (w - 100))
    d.line([(px, 30), (px, h)], fill=(255, 255, 255), width=3)
    return im


def s_studio(t):
    lt = t - 37.2
    im = studio_bg().copy()
    w, h = im.size
    L = Lights(w, h, 4)
    # big screen
    sx0, sy0, sx1, sy1 = 360, 430, 1040, 840
    im.paste(daw_screen(t, sx1 - sx0, sy1 - sy0), (sx0, sy0))
    ImageDraw.Draw(im).rectangle([sx0 - 10, sy0 - 10, sx1 + 10, sy1 + 10], outline=(8, 8, 12), width=12)
    L.rect([sx0, sy0, sx1, sy1], (120, 160, 255), 0.35)
    L.poly([(sx0, sy1), (sx1, sy1), (sx1 + 300, 1500), (sx0 - 300, 1500)], (110, 140, 255), 0.12)
    im = add(im, L.get(blur=12))
    # people: two producers + the father at the keys (backs to us), hidden below by the console
    m, d = new_mask(w, h)
    person(d, 300, 1640, 4.0, "adult", "back", "stand", hair="headphones", hood=False)
    person(d, 1110, 1650, 4.1, "adult", "back", "stand", hair="cap", hood=False)
    sway = math.sin(t * 2.4) * 6
    person(d, 700 + sway, 1660, 4.6, "adult", "back", "stand", hair="short", hood=True)
    im = rim_composite(im, m, body=(10, 8, 16), rim=(150, 170, 255), rim_w=6, light_dir=(0, -1), halo=0.6)
    # console in the foreground with live meters
    d = ImageDraw.Draw(im)
    top, bot = 1330, h
    d.polygon([(120, top), (1280, top), (1460, bot), (-60, bot)], fill=(20, 18, 26))
    d.polygon([(120, top), (1280, top), (1290, top + 18), (110, top + 18)], fill=(60, 56, 70))
    L2 = Lights(w, h, 4)
    for r_ in range(5):
        f = r_ / 4
        y = top + 50 + f * 450
        xl = lerp(140, 0, f) + 30
        xr = lerp(1260, 1400, f) - 30
        n = 22
        for i in range(n):
            x = lerp(xl, xr, i / (n - 1))
            sz = 5 + 4 * f
            if r_ < 2:
                lvl = abs(math.sin(t * (4 + i * 0.3) + i * 1.7 + r_))
                c = (80, 230, 120) if lvl < 0.6 else ((255, 200, 60) if lvl < 0.85 else (255, 70, 60))
                d.rectangle([x - sz, y - sz * 0.6, x + sz, y + sz * 0.6], fill=c)
                L2.disc(x, y, sz * 2.4, c, 0.7)
            else:
                d.ellipse([x - sz * 1.4, y - sz, x + sz * 1.4, y + sz], fill=(70, 66, 80))
    im = add(im, L2.get(blur=4, gain=1.0))
    # the child watching at the left edge
    m2, d2 = new_mask(w, h)
    person(d2, lerp(250, 290, lt / 4.5), 1960, 4.2, "child", "side", "stand", facing=1)
    im = rim_composite(im, m2, body=(8, 6, 12), rim=(170, 180, 255), rim_w=7, light_dir=(1, -0.4), halo=0.7)
    return cam(im, lerp(560, 760, ease(lt / 4.5)), 990, lerp(1.03, 1.1, ease(lt / 4.5)))


# ================================================================== age cards
@lru_cache(None)
def card_bg(kind):
    if kind == 15:
        base = night_city(1080, 1920, 1250, seed=9, warm=False)
    else:
        base = vgrad(1080, 1920, [(0, (40, 24, 18)), (0.6, (110, 66, 40)), (1, (30, 18, 14))])
    im = base.filter(ImageFilter.GaussianBlur(22))
    return ImageEnhance.Brightness(im).enhance(0.55)


def s_card(t, t0, num):
    lt = t - t0
    im = card_bg(num).copy()
    L = Lights()
    bokeh(L, num, 40, (0, 0, W, H), 20, 80, [(120, 160, 255), (255, 190, 120)] if num == 15 else [(255, 190, 120), (255, 150, 90)],
          t, drift=(0, -20), tw=1.5, alpha=0.6)
    im = add(im, L.get(blur=8))
    k = eout(lt / 0.5)
    t1 = text_img("ТЕБЕ", font("Montserrat-Black.ttf", 90), WHITE, spacing=int(lerp(40, 18, k)), shadow=10)
    paste_c(im, t1, W / 2, 700, alpha=k)
    k2 = eout((lt - 0.25) / 0.45)
    if k2 > 0:
        num_im = text_img(str(num), font("Montserrat-Black.ttf", 520), GOLD, shadow=24)
        g = Lights()
        g.ell(W / 2, 1010, 330 * k2, 220 * k2, (255, 170, 80), 0.45)
        im = add(im, g.get(blur=20))
        paste_c(im, num_im, W / 2, 1010, scale=lerp(1.4, 1.0, k2) * (1 + 0.02 * lt), alpha=k2)
        # light sweep across the number
        sx = lerp(-300, 1400, clamp01((lt - 0.5) / 0.7))
        sw_ = Lights()
        sw_.poly([(sx - 60, 700), (sx + 20, 700), (sx - 180, 1320), (sx - 260, 1320)], (255, 255, 255), 0.5)
        im = add(im, sw_.get(blur=6))
    return im


def s_card15(t):
    return s_card(t, 41.75, 15)


def s_card18(t):
    return s_card(t, 56.3, 18)


# ================================================================== S9: compared to the father (43.1 - 45.9)
def bubble(txt, size=38, bg=(250, 250, 252), fg=(20, 20, 26), avatar=(255, 198, 92)):
    f = font("Montserrat-SemiBold.ttf", size)
    tw = f.getlength(txt)
    bw, bh = int(tw + 130), int(size * 2.1)
    im = Image.new("RGBA", (bw + 30, bh + 30), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([15, 21, bw + 15, bh + 21], radius=bh // 2, fill=(0, 0, 0, 140))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([15, 15, bw + 15, bh + 15], radius=bh // 2, fill=bg)
    r = bh * 0.32
    d.ellipse([15 + bh * 0.5 - r, 15 + bh / 2 - r, 15 + bh * 0.5 + r, 15 + bh / 2 + r], fill=avatar)
    d.text((15 + bh * 0.95, 15 + bh / 2), txt, font=f, fill=fg, anchor="lm")
    return im


def float_bubbles(im, t, items, rise=60, life=None):
    for txt, ts, x, y, kind in items:
        if t < ts:
            continue
        k = eout((t - ts) / 0.3)
        if life is not None:
            k *= 1 - clamp01((t - ts - life) / 0.3)
            if k <= 0:
                continue
        dy = (t - ts) * rise
        if kind == "bad":
            b = bubble(txt, bg=(255, 70, 80), fg=WHITE, avatar=(255, 255, 255))
        elif kind == "good":
            b = bubble(txt, avatar=(120, 210, 140))
        else:
            b = bubble(txt, avatar=random.Random(txt).choice(((255, 198, 92), (120, 160, 255), (255, 130, 160))))
        paste_c(im, b, x, y - dy, scale=lerp(0.6, 1.0, k), alpha=k)


def s_compare(t):
    lt = t - 43.1
    im = vgrad(W, H, [(0, (8, 8, 14)), (1, (16, 12, 22))])
    L = Lights()
    cards = [(285, (255, 170, 90), "ОТЕЦ", "adult", 44.0), (795, (110, 160, 255), "ТЫ", "teen", 44.5)]
    for x, col, lab, age, ts in cards:
        k = eout((lt - (0.0 if age == "adult" else 0.2)) / 0.4)
        L.rect([x - 225, 560, x + 225, 1330], col, 0.25 * k)
        L.disc(x, 1100, 260, col, 0.35 * k)
    im = add(im, L.get(blur=14))
    d = ImageDraw.Draw(im)
    for x, col, lab, age, ts in cards:
        d.rounded_rectangle([x - 230, 555, x + 230, 1335], radius=28, outline=col, width=4)
    m, md = new_mask()
    person(md, 285, 1300, 3.7, "adult", "front", "pockets", hair="short", hood=False)
    person(md, 795, 1300, 3.85, "teen", "front", "pockets")
    im = rim_composite(im, m, body=(10, 9, 14), rim=(255, 230, 200), rim_w=6, light_dir=None, halo=0.4)
    for x, col, lab, age, ts in cards:
        label(im, lab, x, 500, 58, col, anchor="c")
    vs = text_img("VS", font("Montserrat-Black.ttf", 120), WHITE, shadow=14)
    kv = eout((lt - 0.3) / 0.3)
    g = Lights()
    g.disc(540, 940, 120 * kv, (255, 255, 255), 0.5)
    im = add(im, g.get(blur=10))
    paste_c(im, vs, 540, 940, scale=lerp(1.8, 1.0, kv) * (1 + 0.04 * math.sin(t * 8)), alpha=kv)
    float_bubbles(im, t, [("весь в отца", 44.2, 360, 1640, "good"), ("до отца ему далеко", 44.75, 690, 1780, "bad"),
                          ("копия папы", 45.2, 330, 330, "")], rise=40)
    return cam(im, W / 2, H / 2, lerp(1.0, 1.05, lt / 2.8))


# ================================================================== S10: walking the city under phones (45.9 - 50.9)
@lru_cache(None)
def street_bg():
    w, h = 1080, 1920
    vx, vy = 540, 860
    im = vgrad(w, h, [(0, (8, 8, 20)), (0.45, (30, 20, 50)), (0.46, (20, 16, 30)), (1, (12, 10, 18))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    L.ell(vx, vy, 300, 120, (255, 150, 200), 0.5)
    # buildings on both sides in perspective
    for side in (-1, 1):
        xo = 0 if side < 0 else w
        d.polygon([(xo, 0), (vx + side * 120, vy - 360), (vx + side * 120, vy + 40), (xo, 1500)], fill=(16, 14, 26))
        rnd = random.Random(7 + side)
        for i in range(26):
            f = rnd.random()
            gx = lerp(vx + side * 130, xo - side * 30, f ** 1.6)
            top = lerp(vy - 340, 60, f ** 1.6)
            bot = lerp(vy + 30, 1450, f ** 1.6)
            gy = lerp(top, bot, rnd.uniform(0.05, 0.7))
            sz = lerp(4, 40, f ** 1.6)
            col = rnd.choice(((255, 80, 170), (80, 220, 255), (255, 200, 90), (180, 120, 255)))
            if rnd.random() < 0.45:
                d.rectangle([gx - sz * 1.6, gy - sz * 0.5, gx + sz * 1.6, gy + sz * 0.5], fill=col)
                L.rect([gx - sz * 1.6, gy - sz * 0.5, gx + sz * 1.6, gy + sz * 0.5], col, 0.9)
            else:
                d.rectangle([gx - sz * 0.5, gy, gx + sz * 0.5, gy + sz * 0.7], fill=mix(col, (255, 230, 180), 0.6))
        # street lamps
        for i in range(5):
            f = (i + 1) / 5
            x = lerp(vx + side * 140, vx + side * 600, f ** 1.5)
            y = lerp(vy - 60, vy - 700, f ** 1.5)
            L.disc(x, y, 8 + 30 * f, (255, 220, 170), 1.0)
    # road + wet reflections
    d.polygon([(vx - 120, vy + 40), (vx + 120, vy + 40), (w + 400, h), (-400, h)], fill=(20, 18, 28))
    rnd = random.Random(3)
    for i in range(30):
        x = vx + rnd.uniform(-1, 1) * 500
        col = rnd.choice(((255, 80, 170), (80, 220, 255), (255, 200, 90)))
        L.rect([x - 6, vy + 100 + rnd.uniform(0, 300), x + 6, vy + 500 + rnd.uniform(0, 600)], col, 0.25)
    return add(im, L.get(blur=6, gain=1.0))


ST_FL = flash_times(71, 8, 46.0, 51.0, rate=1.4)
ST_BUBBLES = [("снова он в трендах", 46.05, 330, 330, ""), ("а сам он что умеет?", 46.75, 700, 500, "bad"),
              ("стиль огонь", 47.45, 300, 670, "good"), ("видели вчерашнее видео?", 48.15, 600, 330, ""),
              ("ошибка дня: сын звезды", 48.85, 480, 500, "bad"), ("без фамилии был бы никем", 49.6, 560, 670, "bad")]


def s_street(t):
    lt = t - 45.9
    im = street_bg().copy()
    m, d = new_mask()
    k = lt / 5.0
    person(d, 540, lerp(1540, 1640, k), lerp(4.0, 4.6, k), "teen", "front", "walk", t * 7.5)
    im = rim_composite(im, m, body=(8, 8, 14), rim=(255, 150, 210), rim_w=7, light_dir=None, halo=0.8)
    # phones held up in the foreground
    m2, d2 = new_mask()
    L = Lights()
    hands = [(130, 1730, -14, 0.0), (950, 1700, 12, 0.6), (40, 1300, -24, 1.2), (1040, 1250, 22, 1.7)]
    for i, (x, y, r, ph) in enumerate(hands):
        bob = math.sin(t * 2 + ph) * 10
        d2.polygon([(x - 60, H), (x + 60, H), (x + 34, y + 80 + bob), (x - 34, y + 80 + bob)], fill=255)
    im = rim_composite(im, m2, body=(10, 8, 14), rim=(120, 100, 160), rim_w=4, light_dir=(0, -1))
    for i, (x, y, r, ph) in enumerate(hands):
        bob = math.sin(t * 2 + ph) * 10
        scr = vgrad(220, 400, [(0, (60, 40, 90)), (1, (20, 16, 30))])
        sd = ImageDraw.Draw(scr)
        sd.ellipse([80, 160, 140, 220], fill=(10, 10, 14))
        sd.rectangle([70, 220, 150, 330], fill=(10, 10, 14))
        sd.ellipse([96, 26, 124, 54], fill=(255, 60, 60))
        phone(im, x, y + bob, 200, 360, scr, rot=r)
        a = sum(flash_amt(t, ft) for j, ft in ST_FL if j == i)
        L.disc(x, y + bob, 160, (200, 180, 255), 0.25)
        flash_star(L, x + 40, y - 150 + bob, 22, min(1, a))
    for j, ft in ST_FL:
        if j >= len(hands):
            a = flash_amt(t, ft)
            r2 = random.Random(j)
            flash_star(L, r2.uniform(100, 980), r2.uniform(900, 1400), 18, a)
    im = add(im, L.get(blur=3, gain=1.2))
    float_bubbles(im, t, ST_BUBBLES, rise=18, life=2.0)
    # live viewers chip
    v = int(1200 + 11200 * clamp01((t - 46.5) / 4.0))
    chip = Image.new("RGBA", (420, 80), (0, 0, 0, 0))
    cd = ImageDraw.Draw(chip)
    cd.rounded_rectangle([0, 0, 419, 79], radius=40, fill=(230, 30, 50, 230))
    cd.text((34, 40), f"LIVE  {fmt(v)} смотрят", font=font("Montserrat-Black.ttf", 34), fill=WHITE, anchor="lm")
    paste_c(im, chip, 270, 170, alpha=clamp01((t - 46.2) / 0.3))
    dx, dy = math.sin(t * 1.3) * 6, math.cos(t * 1.1) * 6
    return cam(im, W / 2 + dx, H / 2 + dy, lerp(1.02, 1.1, ease(k)))


def fmt(n):
    return f"{int(n):,}".replace(",", " ")


# ================================================================== S11: the name opens doors (50.9 - 54.5)
@lru_cache(None)
def hall_bg():
    w, h = 1080, 1920
    vx, vy = 540, 900
    im = vgrad(w, h, [(0, (18, 14, 12)), (0.5, (30, 24, 20)), (1, (14, 12, 10))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # floor (polished, perspective lines)
    d.polygon([(0, 1250), (w, 1250), (w, h), (0, h)], fill=(40, 32, 28))
    for i in range(-8, 9):
        d.line([(vx + i * 30, 1250), (vx + i * 260, h)], fill=(52, 42, 36), width=3)
    for k in range(10):
        y = 1250 + (k ** 1.8) * 9
        d.line([(0, y), (w, y)], fill=(52, 42, 36), width=2)
    # columns
    for side in (-1, 1):
        for i in range(4):
            f = i / 3
            x = lerp(vx + side * 330, vx + side * 520, f ** 1.3)
            cw = lerp(36, 110, f ** 1.5)
            top = lerp(420, -20, f ** 1.3)
            bot = lerp(1260, 1700, f ** 1.3)
            d.rectangle([x - cw / 2, top, x + cw / 2, bot], fill=(34, 28, 24))
            L.rect([x - cw / 2, top, x - cw / 2 + cw * 0.18, bot], (255, 200, 140), 0.3)
    # wall sconces
    for side in (-1, 1):
        for i in range(3):
            f = i / 2
            x = lerp(vx + side * 300, vx + side * 470, f)
            L.disc(x, lerp(800, 700, f), lerp(14, 30, f), (255, 210, 150), 1.0)
    return add(im, L.get(blur=8, gain=1.0))


def s_doors(t):
    lt = t - 50.9
    im = hall_bg().copy()
    d = ImageDraw.Draw(im)
    x0, x1, y0, y1 = 360, 720, 560, 1250
    f = ease((t - 53.2) / 1.1)
    # light behind the doors
    L = Lights()
    gap = (x1 - x0) / 2 * f
    d.rectangle([540 - gap, y0, 540 + gap, y1], fill=(255, 236, 190))
    L.rect([540 - gap, y0, 540 + gap, y1], (255, 210, 140), 1.0)
    L.poly([(540 - gap, y1), (540 + gap, y1), (540 + gap * 3.5, H), (540 - gap * 3.5, H)], (255, 200, 130), 0.45)
    beams(L, (540, (y0 + y1) / 2), [70, 80, 90, 100, 110], 1500, 140, (255, 210, 150), 0.18 * f)
    # door leaves (opening inward: they narrow as they swing)
    for side in (-1, 1):
        inner = 540 - side * gap * 0 + side * gap
        outer = 540 + side * (x1 - x0) / 2
        dw = (outer - inner)
        d.polygon([(inner, y0 + 20 * f), (outer, y0), (outer, y1), (inner, y1 - 20 * f)], fill=(60, 36, 24))
        if abs(dw) > 30:
            d.rectangle([min(inner, outer) + abs(dw) * 0.15, y0 + 60, max(inner, outer) - abs(dw) * 0.15, y0 + 300],
                        outline=(200, 160, 90), width=4)
            d.rectangle([min(inner, outer) + abs(dw) * 0.15, y0 + 360, max(inner, outer) - abs(dw) * 0.15, y1 - 60],
                        outline=(200, 160, 90), width=4)
    d.rectangle([x0 - 30, y0 - 40, x1 + 30, y0], fill=(80, 60, 36))
    im = add(im, L.get(blur=8, gain=1.0))
    m, md = new_mask()
    k = clamp01(lt / 3.6)
    person(md, 540, lerp(1820, 1560, k), lerp(4.4, 3.4, k), "teen", "back", "walk", t * 7)
    im = rim_composite(im, m, body=(10, 8, 8), rim=(255, 210, 150), rim_w=6, light_dir=(0, -1) if f < 0.3 else None,
                       halo=0.3 + 0.9 * f)
    return cam(im, 540, 1020, lerp(1.0, 1.1, ease(lt / 3.6)))


# ================================================================== S12: alone by the window (54.5 - 56.3)
@lru_cache(None)
def window_bg():
    w, h = 1080, 1920
    im = Image.new("RGB", (w, h), (8, 8, 14))
    city = night_city(w, 1500, 950, seed=13, warm=False)
    im.paste(city, (0, 120))
    d = ImageDraw.Draw(im)
    # rain streaks on glass
    rnd = random.Random(4)
    ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for i in range(160):
        x, y = rnd.uniform(0, w), rnd.uniform(120, 1620)
        ln = rnd.uniform(10, 60)
        od.line([(x, y), (x + 2, y + ln)], fill=(200, 220, 255, 60), width=2)
    im.paste(ov, (0, 0), ov)
    # frame
    d.rectangle([0, 0, w, 120], fill=(10, 10, 16))
    d.rectangle([0, 1620, w, h], fill=(12, 12, 18))
    d.rectangle([520, 120, 540, 1620], fill=(12, 12, 18))
    d.rectangle([0, 1600, w, 1620], fill=(30, 32, 44))
    return im


def s_window(t):
    lt = t - 54.5
    im = window_bg().copy()
    m, d = new_mask()
    person(d, 690, 1980, 6.0, "teen", "back", "pockets")
    # faint reflection in the glass
    refl = m.resize((int(m.width * 0.5), int(m.height * 0.5))).transpose(Image.FLIP_LEFT_RIGHT)
    ghost = Image.new("L", m.size, 0)
    ghost.paste(refl, (180, 560))
    a = to_arr(im)
    gm = np.asarray(ghost.filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255.0
    a = a * (1 - gm * 0.25) + np.array([90, 110, 150], np.float32) * gm * 0.12
    im = to_im(a)
    im = rim_composite(im, m, body=(6, 6, 10), rim=(140, 180, 255), rim_w=6, light_dir=(0, -1), halo=0.5)
    return cam(im, 600, 1000, lerp(1.0, 1.08, ease(lt / 2.0)))
