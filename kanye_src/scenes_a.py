# Scenes 1-2: birth, childhood (0 - 29.7 s)
import math, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from fx import *
from figures import person, crowd

GOLD = (255, 198, 92)
WHITE = (255, 255, 255)


def flash_times(seed, n, t0, t1, rate=1.0):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        t = t0 + rnd.uniform(0, 0.8)
        while t < t1:
            out.append((i, t))
            t += rnd.uniform(0.35, 1.3) / rate
    return out


def flash_amt(t, ft, dur=0.12):
    dt = t - ft
    return math.exp(-dt / dur) if 0 <= dt < dur * 6 else 0.0


# ------------------------------------------------------------------ city skyline
def skyline(im, L, seed, base_y, hmin, hmax, wmin, wmax, col, win_col, density, win=(7, 10), gap=(14, 18),
            glow=0.8, x0=-20, x1=None):
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im)
    x1 = x1 or im.width + 20
    x = x0
    while x < x1:
        bw = rnd.randint(wmin, wmax)
        bh = rnd.randint(hmin, hmax)
        top = base_y - bh
        d.rectangle([x, top, x + bw, base_y + 400], fill=col)
        if rnd.random() < 0.3:
            d.rectangle([x + bw * 0.4, top - bh * 0.08, x + bw * 0.6, top], fill=col)
        if rnd.random() < 0.2:
            d.line([(x + bw * 0.5, top), (x + bw * 0.5, top - bh * 0.18)], fill=col, width=3)
            L.disc(x + bw * 0.5, top - bh * 0.18, 6, (255, 60, 60), 0.9)
        for wy in range(int(top + gap[1]), int(base_y), gap[1]):
            for wx in range(int(x + 6), int(x + bw - win[0]), gap[0]):
                if rnd.random() < density:
                    c = mix(win_col, (255, 255, 255), rnd.uniform(0, 0.3))
                    c = tuple(int(v * rnd.uniform(0.55, 1.0)) for v in c)
                    d.rectangle([wx, wy, wx + win[0], wy + win[1]], fill=c)
                    if glow:
                        L.disc(wx + win[0] / 2, wy + win[1] / 2, win[1] * 0.9, c, glow * 0.5)
        x += bw + rnd.randint(-6, 10)


@lru_cache(None)
def night_city(w, h, horizon, seed=1, warm=True):
    sky = vgrad(w, h, [(0, (6, 8, 22)), (horizon / h * 0.6, (18, 18, 48)), (horizon / h, (92, 50, 78) if warm else (40, 60, 110)),
                       (1, (20, 16, 30))])
    im = sky.copy()
    L = Lights(w, h, 4)
    rnd = random.Random(seed)
    for i in range(120):  # stars
        x, y = rnd.uniform(0, w), rnd.uniform(0, horizon * 0.6)
        ImageDraw.Draw(im).point((x, y), fill=(200, 200, 230))
    skyline(im, L, seed + 1, horizon, 120, 420, 60, 150, (28, 26, 48), (255, 214, 150) if warm else (180, 210, 255), 0.35,
            win=(4, 6), gap=(9, 12), glow=0.6)
    skyline(im, L, seed + 2, horizon + 60, 200, 700, 90, 220, (16, 15, 30), (255, 200, 130) if warm else (170, 200, 255), 0.3,
            win=(6, 9), gap=(13, 17), glow=0.7)
    return add(im, L.get(blur=4, gain=1.0))


# ================================================================== S1: hospital (0 - 3.4)
@lru_cache(None)
def hospital_bg():
    w, h = 1300, 2300
    im = night_city(w, h, 1050, seed=4).copy()
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # modern hospital facade
    fx0, fx1, ftop, fbot = 170, 1130, 520, 1640
    d.rectangle([fx0, ftop, fx1, fbot], fill=(30, 34, 52))
    d.rectangle([fx0, ftop, fx1, ftop + 26], fill=(60, 66, 90))
    rnd = random.Random(8)
    for r_ in range(12):
        for c_ in range(10):
            x = fx0 + 30 + c_ * 92
            y = ftop + 60 + r_ * 72
            lit = rnd.random() < 0.42
            col = (255, 214, 160) if rnd.random() < 0.75 else (180, 215, 255)
            col = col if lit else (38, 42, 64)
            kf = rnd.uniform(0.45, 0.8) if lit else 1.0
            col = tuple(int(v * kf) for v in col)
            d.rectangle([x, y, x + 66, y + 44], fill=col)
            if lit:
                L.rect([x, y, x + 66, y + 44], col, 0.35)
    # vertical fins
    for x in range(fx0, fx1, 92):
        d.rectangle([x + 12, ftop + 26, x + 20, fbot], fill=(22, 24, 38))
    # glowing sign panel with a cross (no text)
    d.rounded_rectangle([560, 410, 740, 500], radius=14, fill=(20, 70, 160))
    d.rectangle([636, 425, 664, 485], fill=WHITE)
    d.rectangle([620, 441, 680, 469], fill=WHITE)
    L.rect([560, 410, 740, 500], (60, 140, 255), 0.8)
    # entrance canopy + glass doors
    d.rectangle([fx0, 1640, fx1, 2300], fill=(18, 18, 26))
    d.rectangle([380, 1440, 920, 1640], fill=(255, 214, 160))
    for x in range(380, 921, 90):
        d.rectangle([x - 4, 1440, x + 4, 1640], fill=(40, 40, 50))
    L.rect([380, 1440, 920, 1640], (255, 200, 140), 0.9)
    d.polygon([(300, 1400), (1000, 1400), (1040, 1440), (260, 1440)], fill=(220, 225, 235))
    L.rect([300, 1430, 1000, 1450], (255, 240, 220), 0.6)
    # steps / plaza with reflected light
    for i in range(6):
        y = 1640 + i * 22
        d.rectangle([300 - i * 30, y, 1000 + i * 30, y + 22], fill=(48 - i * 4, 44 - i * 4, 52 - i * 4))
    L.poly([(380, 1640), (920, 1640), (1180, 2300), (120, 2300)], (255, 190, 130), 0.18)
    # plaza lamps
    for x in (90, 1210):
        d.rectangle([x - 5, 1350, x + 5, 1760], fill=(14, 14, 20))
        L.disc(x, 1345, 26, (255, 220, 170), 1.0)
    return add(im, L.get(blur=7, gain=1.0))


PAP = [(-1, 190, 2010, 2.5), (1, 470, 2030, 2.6), (2, 830, 2020, 2.55), (3, 1110, 2040, 2.6),
       (4, 320, 2240, 3.1), (5, 980, 2250, 3.2)]
PAP_FL = flash_times(11, len(PAP), 0.05, 4.0, rate=1.6)


def s_hospital(t):
    lt = t
    im = hospital_bg().copy()
    w, h = im.size
    m, d = new_mask(w, h)
    L = Lights(w, h, 4)
    tot = 0.0
    for i, (seed, x, y, s) in enumerate(PAP):
        sway = math.sin(t * 2 + i) * 6
        fpos = person(d, x + sway, y, s, "adult", "back", "camera", hair="short" if i % 2 else "cap", hood=False)
        a = sum(flash_amt(t, ft) for j, ft in PAP_FL if j == i)
        tot += a
        flash_star(L, fpos[0], fpos[1] - 10, 18, min(1.0, a))
    im = add(im, L.get(blur=3, gain=1.3))
    im = rim_composite(im, m, body=(8, 8, 12), rim=(255, 210, 160), rim_w=6, light_dir=(0, -1), halo=0.0)
    if tot > 0:
        im = add(im, np.full((h, w, 3), min(1.0, tot) * 28, np.float32))
    z = lerp(0.87, 0.95, ease(lt / 3.6))
    out = cam(im, 650, 1170 - lt * 6, z)
    shade = np.zeros((H, W, 3), np.float32)
    shade[:700] = (np.linspace(150, 0, 700, dtype=np.float32) ** 1.0)[:, None, None]
    out = to_im(to_arr(out) - shade)
    # title
    if t > 0.25:
        k = eout((t - 0.25) / 0.6)
        t1 = text_img("ЧТО, ЕСЛИ ТЫ", font("Montserrat-Black.ttf", 86), WHITE, spacing=int(lerp(24, 4, k)), shadow=10)
        paste_c(out, t1, W / 2, 270, alpha=k)
    if t > 0.75:
        k = eout((t - 0.75) / 0.6)
        t2 = text_img("РОДИЛСЯ СЫНОМ", font("Montserrat-Black.ttf", 86), WHITE, spacing=int(lerp(24, 4, k)), shadow=10)
        paste_c(out, t2, W / 2, 375, alpha=k, scale=min(1, 1000 / t2.width))
    if t > 1.7:
        k = eout((t - 1.7) / 0.5)
        t3 = text_img("КАНЬЕ УЭСТА?", font("Montserrat-Black.ttf", 118), GOLD, spacing=int(lerp(30, 6, k)), shadow=12)
        paste_c(out, t3, W / 2, 505, alpha=k, scale=min(1, 1000 / t3.width) * lerp(1.15, 1.0, k))
    return out


# ================================================================== S2a: gold records (3.4 - 5.95)
@lru_cache(None)
def records_bg():
    w, h = 1500, 1920
    im = vgrad(w, h, [(0, (22, 14, 12)), (0.7, (40, 26, 20)), (1, (14, 10, 10))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # wall panels
    for x in range(0, w, 250):
        d.rectangle([x, 0, x + 6, 1500], fill=(16, 10, 8))
    d.rectangle([0, 1500, w, h], fill=(12, 9, 9))
    for i, cx in enumerate((300, 750, 1200)):
        cy = 760
        # spotlight cone from ceiling
        L.poly([(cx - 30, 0), (cx + 30, 0), (cx + 300, 1500), (cx - 300, 1500)], (255, 190, 120), 0.12)
        L.ell(cx, 1500, 320, 40, (255, 190, 120), 0.25)
        # frame
        d.rectangle([cx - 200, cy - 260, cx + 200, cy + 260], fill=(10, 8, 8))
        d.rectangle([cx - 186, cy - 246, cx + 186, cy + 246], fill=(28, 22, 20))
        d.rectangle([cx - 170, cy + 150, cx + 170, cy + 210], fill=(40, 32, 26))
        d.rectangle([cx - 120, cy + 170, cx + 120, cy + 180], fill=(150, 120, 80))
        d.rectangle([cx - 90, cy + 188, cx + 90, cy + 194], fill=(110, 90, 60))
    return im, L.get(blur=10, gain=1.0)


def gold_disc(r, ang):
    s = 2 * r
    yy, xx = np.mgrid[0:s, 0:s].astype(np.float32)
    dx, dy = xx - r, yy - r
    rr = np.sqrt(dx * dx + dy * dy)
    th = np.arctan2(dy, dx)
    base = 0.55 + 0.45 * np.cos(2 * (th - ang)) ** 8 * (rr > r * 0.32)
    grooves = 0.9 + 0.1 * np.sin(rr * 1.4)
    v = (base * grooves)[..., None]
    col = np.array([255, 196, 90], np.float32) * v
    label = rr < r * 0.3
    col[label] = np.array([230, 170, 70], np.float32)
    col[rr < r * 0.04] = 10
    a = (rr < r).astype(np.float32) * 255
    return Image.fromarray(np.dstack([col.clip(0, 255), a]).astype(np.uint8), "RGBA")


def s_records(t):
    lt = t - 3.4
    bg, light = records_bg()
    im = bg.copy()
    for i, cx in enumerate((300, 750, 1200)):
        disc = gold_disc(150, lt * 0.8 + i * 1.3)
        im.paste(disc, (cx - 150, 760 - 150 - 40), disc)
    im = add(im, light)
    # microphone in the foreground
    m, d = new_mask(*im.size)
    mx = 1050 - lt * 30
    d.rounded_rectangle([mx - 55, 1080, mx + 55, 1290], radius=55, fill=255)
    d.rectangle([mx - 14, 1290, mx + 14, 1420], fill=255)
    d.rectangle([mx - 8, 1420, mx + 8, 1920], fill=255)
    d.ellipse([mx - 75, 1270, mx + 75, 1310], fill=255)
    im = rim_composite(im, m, body=(10, 8, 8), rim=(255, 200, 120), rim_w=7, light_dir=(-0.6, -1), halo=0.5)
    return cam(im, lerp(600, 840, ease(lt / 2.6)), 900, 1.0)


# ================================================================== S2b: glam mirror + covers (5.95 - 8.35)
@lru_cache(None)
def glam_bg():
    w, h = 1080, 1920
    im = vgrad(w, h, [(0, (40, 22, 30)), (1, (18, 10, 16))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # mirror
    mx0, my0, mx1, my1 = 230, 380, 850, 1180
    d.rounded_rectangle([mx0, my0, mx1, my1], radius=30, fill=(70, 48, 58))
    d.rounded_rectangle([mx0 + 30, my0 + 30, mx1 - 30, my1 - 30], radius=20, fill=(52, 38, 48))
    # mirror reflection: soft bokeh room
    for x in range(mx0 + 10, mx1, 76):
        for y in (my0 + 4, my1 - 4):
            d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=(255, 236, 200))
            L.disc(x, y, 34, (255, 210, 160), 0.9)
    for y in range(my0 + 80, my1 - 40, 76):
        for x in (mx0 + 4, mx1 - 4):
            d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=(255, 236, 200))
            L.disc(x, y, 34, (255, 210, 160), 0.9)
    # vanity table
    d.rectangle([120, 1180, 960, 1240], fill=(30, 18, 24))
    d.rectangle([140, 1240, 940, 1920], fill=(20, 12, 16))
    # bottles / brushes silhouettes
    for x, hh, ww in ((300, 90, 40), (360, 130, 26), (420, 70, 50), (660, 110, 34), (720, 60, 60), (790, 140, 20)):
        d.rounded_rectangle([x - ww / 2, 1180 - hh, x + ww / 2, 1180], radius=8, fill=(14, 8, 12))
    # magazine covers on the side walls (abstract, no text)
    rnd = random.Random(5)
    for i, (x, y, rot) in enumerate(((40, 300, 6), (40, 760, -4), (900, 280, -6), (920, 820, 5), (60, 1300, 3), (880, 1330, -3))):
        cw, ch = 220, 300
        cv = Image.new("RGB", (cw, ch), mix((230, 160, 180), (250, 240, 236), rnd.random()))
        cd = ImageDraw.Draw(cv)
        cd.rectangle([14, 14, cw - 14, 54], fill=(20, 16, 20))
        # abstract figure silhouette: head + long hair shape
        cd.ellipse([55, 80, 165, 230], fill=(50, 32, 40))
        cd.pieslice([20, 210, 200, 390], 180, 360, fill=(50, 32, 40))
        cd.ellipse([80, 105, 140, 180], fill=(150, 104, 90))
        cd.rectangle([98, 170, 122, 215], fill=(150, 104, 90))
        cd.rectangle([18, 200, 90, 210], fill=(20, 16, 20))
        cd.rectangle([18, 220, 70, 228], fill=(20, 16, 20))
        cv = cv.convert("RGBA").rotate(rot, expand=True, resample=Image.BILINEAR)
        im.paste(cv, (int(x - cv.width / 2 + cw / 2), int(y)), cv)
    return add(im, L.get(blur=8, gain=1.0))


GLAM_FL = flash_times(21, 4, 6.1, 8.4, rate=1.6)


def s_glam(t):
    lt = t - 5.95
    im = glam_bg().copy()
    L = Lights()
    tot = 0
    for i, ft in GLAM_FL:
        a = flash_amt(t, ft)
        tot += a
        flash_star(L, 330 + i * 140, 700 + (i % 2) * 180, 22, a)  # flashes reflected in the mirror
    im = add(im, L.get(blur=3, gain=1.2))
    if tot:
        im = add(im, np.full((H, W, 3), min(1, tot) * 22, np.float32))
    return cam(im, W / 2, 900, lerp(1.0, 1.1, ease(lt / 2.5)))


# ================================================================== S3: baby on a million screens (8.3 - 13.6)
@lru_cache(None)
def nursery_img(w=900, h=1600):
    im = vgrad(w, h, [(0, (70, 52, 60)), (0.6, (120, 92, 92)), (1, (60, 44, 48))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # window with soft moonlight
    d.rectangle([140, 140, 760, 760], fill=(40, 50, 90))
    L.rect([140, 140, 760, 760], (120, 150, 230), 0.5)
    d.rectangle([440, 140, 460, 760], fill=(50, 36, 40))
    d.rectangle([140, 440, 760, 460], fill=(50, 36, 40))
    # crib
    d.rectangle([90, 960, 810, 990], fill=(240, 228, 220))
    d.rectangle([90, 1330, 810, 1360], fill=(240, 228, 220))
    for x in range(100, 811, 52):
        d.rectangle([x, 960, x + 14, 1360], fill=(240, 228, 220))
    d.rectangle([80, 900, 112, 1500], fill=(250, 240, 232))
    d.rectangle([788, 900, 820, 1500], fill=(250, 240, 232))
    return add(im, L.get(blur=10, gain=1.0))


def baby_frame(t, w=900, h=1600):
    im = nursery_img(w, h).copy()
    d = ImageDraw.Draw(im)
    # swaddled baby behind the bars (drawn under bars: redraw bars after)
    d.ellipse([300, 1150, 600, 1330], fill=(246, 236, 228))
    d.ellipse([290, 1160, 600, 1330], fill=(236, 222, 214))
    for k in range(4):
        d.arc([330 + k * 60, 1190, 400 + k * 60, 1300], 200, 340, fill=(214, 196, 190), width=4)
    d.ellipse([548, 1112, 698, 1262], fill=(250, 238, 230))
    d.ellipse([566, 1130, 680, 1244], fill=(150, 104, 84))
    d.ellipse([570, 1118, 676, 1160], fill=(50, 34, 30))
    for ex in (600, 646):
        d.arc([ex - 13, 1180, ex + 13, 1196], 20, 160, fill=(60, 40, 34), width=4)
    d.ellipse([614, 1212, 632, 1222], fill=(120, 70, 62))
    for x in range(100, 811, 52):
        d.rectangle([x, 960, x + 14, 1360], fill=(240, 228, 220))
    # mobile toy spinning
    cx, cy = 450, 820
    d.line([(cx, 600), (cx, cy)], fill=(230, 220, 210), width=4)
    d.line([(cx - 200, cy), (cx + 200, cy)], fill=(230, 220, 210), width=4)
    for i in range(4):
        a = t * 1.4 + i * math.pi / 2
        x = cx + math.cos(a) * 190
        sc = 0.7 + 0.3 * math.sin(a)
        y = cy + 90
        d.line([(x, cy), (x, y - 30 * sc)], fill=(230, 220, 210), width=2)
        col = [(255, 200, 90), (140, 190, 255), (255, 150, 160), (170, 230, 170)][i]
        d.ellipse([x - 32 * sc, y - 32 * sc, x + 32 * sc, y + 32 * sc], fill=col)
    return im


def phone(im, cx, cy, pw, ph, screen, rot=0.0, alpha=1.0):
    pad = int(pw * 0.04)
    body = Image.new("RGBA", (pw + 40, ph + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle([20, 20, 20 + pw, 20 + ph], radius=int(pw * 0.13), fill=(12, 12, 16))
    sc = screen.resize((pw - 2 * pad, ph - 2 * pad), Image.BILINEAR)
    mk = Image.new("L", sc.size, 0)
    ImageDraw.Draw(mk).rounded_rectangle([0, 0, sc.width - 1, sc.height - 1], radius=int(pw * 0.1), fill=255)
    body.paste(sc, (20 + pad, 20 + pad), mk)
    d.rounded_rectangle([20 + pw / 2 - pw * 0.12, 20 + pad + 10, 20 + pw / 2 + pw * 0.12, 20 + pad + 10 + pw * 0.06],
                        radius=int(pw * 0.03), fill=(0, 0, 0))
    paste_c(im, body, cx, cy, rot=rot, alpha=alpha)


def fmt_num(n):
    return f"{int(n):,}".replace(",", " ")


def feed_screen(t, w=900, h=1600, views=None):
    scr = Image.new("RGB", (w, h), (10, 10, 14))
    b = baby_frame(t, w, h)
    scr.paste(b.crop((0, 200, w, h - 100)).resize((w, h - 300)), (0, 150))
    d = ImageDraw.Draw(scr)
    d.rectangle([0, 0, w, 150], fill=(14, 14, 18))
    d.ellipse([40, 40, 110, 110], fill=(255, 198, 92))
    d.rectangle([140, 52, 420, 72], fill=(230, 230, 236))
    d.rectangle([140, 86, 300, 100], fill=(120, 120, 130))
    d.rectangle([0, h - 150, w, h], fill=(14, 14, 18))
    # heart + counter
    hx, hy = 80, h - 75
    d.ellipse([hx - 34, hy - 30, hx, hy + 2], fill=(255, 60, 90))
    d.ellipse([hx - 4, hy - 30, hx + 30, hy + 2], fill=(255, 60, 90))
    d.polygon([(hx - 33, hy - 8), (hx + 29, hy - 8), (hx - 2, hy + 30)], fill=(255, 60, 90))
    if views is not None:
        d.text((140, h - 110), fmt_num(views), font=font("Montserrat-Black.ttf", 66), fill=WHITE)
    return scr


def views_at(t):
    k = clamp01((t - 10.9) / 2.3)
    return 12_400_000 * (k ** 2.2) + 1200 * clamp01((t - 9.0) / 1.9)


def s_phones(t):
    lt = t - 8.3
    bg = Image.new("RGB", (W, H), (6, 6, 12))
    L = Lights()
    bokeh(L, 31, 40, (0, 0, W, H), 20, 70, [(255, 190, 120), (120, 150, 255), (255, 120, 170)], t, drift=(6, -10), tw=1.5,
          alpha=0.5)
    bg = add(bg, L.get(blur=6))
    v = views_at(t)
    # extra phones fly in from 11.2
    rnd = random.Random(4)
    spots = [(170, 420, -12), (910, 380, 10), (150, 1500, 8), (930, 1540, -9), (540, 230, 3), (540, 1720, -4),
             (60, 960, 15), (1020, 960, -14)]
    for i, (x, y, r) in enumerate(spots):
        ts = 11.15 + i * 0.16
        if t > ts:
            k = eout((t - ts) / 0.4)
            phone(bg, lerp(540, x, k), lerp(960, y, k), 260, 470, feed_screen(t + i, 450, 800, v * rnd.uniform(0.3, 0.9)),
                  rot=r * k, alpha=k)
    main = feed_screen(t, views=v)
    phone(bg, 540, 960, 560, 1000, main)
    # hearts floating
    if t > 11.0:
        d = ImageDraw.Draw(bg)
        for i in range(26):
            r2 = random.Random(i)
            st = 11.0 + r2.uniform(0, 2.4)
            if t < st:
                continue
            p = (t - st) / 1.6
            if p > 1:
                continue
            x = 540 + r2.uniform(-420, 420) + math.sin(p * 6 + i) * 30
            y = 1500 - p * 900
            s = r2.uniform(14, 30) * (1 - p * 0.3)
            a = 1 - p
            col = (int(255 * a + 6 * (1 - a)), int(60 * a + 6), int(90 * a + 12))
            d.ellipse([x - s, y - s, x, y], fill=col)
            d.ellipse([x - s * 0.1, y - s, x + s * 0.9, y], fill=col)
            d.polygon([(x - s, y - s * 0.4), (x + s * 0.9, y - s * 0.4), (x - s * 0.05, y + s * 0.8)], fill=col)
    # start: full-screen crib, pull back to reveal the phone
    z = lerp(1.95, 1.0, ease((t - 9.3) / 1.6)) if t < 10.9 else lerp(1.0, 0.92, ease((t - 10.9) / 2.5))
    return cam(bg, 540, lerp(1000, 960, ease((t - 9.3) / 1.6)), z)


# ================================================================== S4a: toy shop window (13.55 - 16.2)
@lru_cache(None)
def toyshop_bg():
    w, h = 1200, 2100
    im = vgrad(w, h, [(0, (40, 50, 90)), (0.5, (60, 56, 96)), (1, (24, 22, 34))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # brick wall
    d.rectangle([0, 0, w, h], fill=(46, 30, 34))
    for y in range(0, h, 40):
        off = 0 if (y // 40) % 2 else 60
        for x in range(-60 + off, w, 120):
            d.rectangle([x + 3, y + 3, x + 117, y + 37], fill=(58, 38, 40))
    # shop window
    x0, y0, x1, y1 = 120, 360, 1080, 1500
    d.rectangle([x0 - 30, y0 - 30, x1 + 30, y1 + 30], fill=(20, 16, 18))
    d.rectangle([x0, y0, x1, y1], fill=(255, 220, 170))
    win = vgrad(x1 - x0, y1 - y0, [(0, (255, 214, 160)), (1, (210, 150, 100))])
    im.paste(win, (x0, y0))
    L.rect([x0, y0, x1, y1], (255, 200, 140), 0.55)
    # shelves + toys
    for sy in (760, 1130):
        d.rectangle([x0, sy, x1, sy + 18], fill=(150, 96, 60))
    # teddy bear
    tx, ty = 270, 1130
    d.ellipse([tx - 70, ty - 160, tx + 70, ty], fill=(170, 110, 60))
    d.ellipse([tx - 50, ty - 250, tx + 50, ty - 150], fill=(180, 120, 66))
    for k in (-1, 1):
        d.ellipse([tx + k * 46 - 18, ty - 260, tx + k * 46 + 18, ty - 224], fill=(170, 110, 60))
    # toy car
    cx, cy = 880, 1130
    d.rounded_rectangle([cx - 110, cy - 70, cx + 110, cy - 20], radius=16, fill=(220, 60, 60))
    d.rounded_rectangle([cx - 60, cy - 110, cx + 50, cy - 60], radius=14, fill=(230, 80, 80))
    for k in (-1, 1):
        d.ellipse([cx + k * 66 - 24, cy - 44, cx + k * 66 + 24, cy + 4], fill=(30, 30, 36))
    # blocks
    for i, col in enumerate(((90, 160, 240), (250, 200, 70), (120, 200, 120))):
        d.rectangle([180 + i * 80, 690, 250 + i * 80, 760], fill=col)
    for i, col in enumerate(((250, 120, 150), (90, 160, 240))):
        d.rectangle([820 + i * 80, 690, 890 + i * 80, 760], fill=col)
    # stars hanging
    for i in range(6):
        x = 200 + i * 150
        d.line([(x, y0), (x, y0 + 80 + (i % 3) * 30)], fill=(120, 80, 60), width=2)
        L.disc(x, y0 + 90 + (i % 3) * 30, 18, (255, 240, 180), 0.9)
    # sidewalk
    d.rectangle([0, 1530, w, h], fill=(34, 30, 40))
    L.poly([(x0, 1530), (x1, 1530), (x1 + 200, h), (x0 - 200, h)], (255, 190, 130), 0.2)
    return add(im, L.get(blur=8, gain=1.0))


def toy_plane(d, cx, cy, s, body=(245, 245, 250), acc=(60, 110, 200)):
    d.rounded_rectangle([cx - 170 * s, cy - 26 * s, cx + 170 * s, cy + 26 * s], radius=int(26 * s), fill=body)
    d.polygon([(cx - 40 * s, cy), (cx + 40 * s, cy), (cx - 10 * s, cy + 120 * s), (cx - 70 * s, cy + 120 * s)], fill=acc)
    d.polygon([(cx - 150 * s, cy - 10 * s), (cx - 110 * s, cy - 10 * s), (cx - 150 * s, cy - 90 * s), (cx - 175 * s, cy - 90 * s)],
              fill=acc)
    for i in range(6):
        x = cx - 60 * s + i * 30 * s
        d.ellipse([x - 7 * s, cy - 12 * s, x + 7 * s, cy + 2 * s], fill=(70, 90, 130))


def s_toyshop(t):
    lt = t - 13.55
    im = toyshop_bg().copy()
    d = ImageDraw.Draw(im)
    # toy plane on a stand, gently turning
    d.rectangle([594, 860, 606, 960], fill=(120, 80, 60))
    d.rectangle([540, 950, 660, 970], fill=(120, 80, 60))
    toy_plane(d, 600, 840, 1.0 + 0.02 * math.sin(t * 2))
    # two kids looking in
    m, md = new_mask(*im.size)
    person(md, 470, 1900, 4.6, "child", "back", "stand", hair="twists")
    person(md, 760, 1880, 4.2, "child", "back", "stand", hair="short", hood=False)
    im = rim_composite(im, m, body=(14, 10, 14), rim=(255, 200, 140), rim_w=6, light_dir=(0, -1), halo=0.4)
    z = lerp(0.9, 1.25, ease(lt / 2.7))
    return cam(im, 600, lerp(1250, 980, ease(lt / 2.7)), z)


# ================================================================== S4b: private jet at golden hour (16.2 - 18.6)
@lru_cache(None)
def jet_bg():
    w, h = 1700, 1920
    im = vgrad(w, h, [(0, (60, 70, 120)), (0.4, (240, 150, 100)), (0.62, (255, 200, 130)), (0.63, (90, 80, 90)),
                      (1, (40, 36, 44))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    sx, sy = 1250, 1150
    L.disc(sx, sy, 520, (255, 160, 80), 0.35)
    L.disc(sx, sy, 200, (255, 220, 160), 0.9)
    d.ellipse([sx - 90, sy - 90, sx + 90, sy + 90], fill=(255, 240, 210))
    # distant hangars / hills
    d.polygon([(0, 1205), (300, 1150), (700, 1190), (1100, 1140), (1700, 1200), (1700, 1215), (0, 1215)], fill=(120, 90, 100))
    # runway markings
    for i in range(10):
        y = 1300 + i * i * 6
        d.rectangle([0, y, w, y + 3 + i], fill=(70, 62, 70))
    return im, L.get(blur=10, gain=1.0)


def jet(d, x, y, s, fill):
    # side view business jet facing left; (x,y) = belly centre
    body = [(-430, -40), (-380, -78), (-300, -96), (300, -96), (420, -70), (520, -40), (520, -10), (420, 0), (-380, 0),
            (-440, -18)]
    d.polygon([(x + px * s, y + py * s) for px, py in body], fill=fill)
    d.polygon([(x + px * s, y + py * s) for px, py in ((330, -94), (420, -94), (520, -300), (470, -300))], fill=fill)
    d.polygon([(x + px * s, y + py * s) for px, py in ((440, -300), (560, -300), (560, -280), (440, -284))], fill=fill)
    d.polygon([(x + px * s, y + py * s) for px, py in ((-60, -20), (120, -20), (250, 60), (170, 60))], fill=fill)
    d.rounded_rectangle([x + 250 * s, y - 150 * s, x + 420 * s, y - 100 * s], radius=int(25 * s), fill=fill)
    for gx in (-260, 180):
        d.rectangle([x + gx * s - 4 * s, y, x + gx * s + 4 * s, y + 60 * s], fill=fill)
        d.ellipse([x + gx * s - 22 * s, y + 46 * s, x + gx * s + 22 * s, y + 80 * s], fill=fill)


def s_jet(t):
    lt = t - 16.2
    bg, light = jet_bg()
    im = bg.copy()
    w, h = im.size
    # jet: lit body with windows (illustrated, rim from sun)
    m, d = new_mask(w, h)
    jx, jy, js = 900, 1330, 1.5
    jet(d, jx, jy, js, 255)
    # stairs
    d.polygon([(jx - 264 * js, jy - 32 * js), (jx - 232 * js, jy - 32 * js), (jx - 128 * js, jy + 84 * js),
               (jx - 164 * js, jy + 84 * js)], fill=255)
    body = vgrad(w, h, [(0, (250, 236, 226)), ((jy - 100) / h, (250, 232, 220)), ((jy - 40) / h, (205, 182, 186)),
                        ((jy + 10) / h, (120, 100, 116)), (1, (90, 76, 96))])
    im.paste(body, (0, 0), m)
    d2 = ImageDraw.Draw(im)
    d2.line([(jx - 416 * js, jy - 42 * js), (jx + 504 * js, jy - 42 * js)], fill=(200, 150, 70), width=7)
    im = rim_composite(im, m, body=(0, 0, 0), rim=(255, 214, 160), rim_w=6, light_dir=(1, -0.6), halo=0.6, body_alpha=0.0)
    d2 = ImageDraw.Draw(im)
    for i in range(9):
        x = jx + (-208 + i * 45) * js
        d2.ellipse([x - 10 * js, jy - 74 * js, x + 10 * js, jy - 53 * js], fill=(255, 214, 150))
    d2.rectangle([jx - 264 * js, jy - 88 * js, jx - 232 * js, jy - 32 * js], fill=(255, 220, 170))
    # child with a small suitcase + guard walking to the stairs
    m2, d3 = new_mask(w, h)
    kx = lerp(1200, 840, lt / 2.6)
    ky = 1500
    person(d3, kx, ky, 2.8, "child", "side", "walk", t * 9, facing=-1)
    d3.rounded_rectangle([kx + 36, ky - 92, kx + 104, ky - 8], radius=8, fill=255)
    d3.line([(kx + 42, ky - 90), (kx + 18, ky - 136)], fill=255, width=6)
    for k in (44, 96):
        d3.ellipse([kx + k - 8, ky - 12, kx + k + 8, ky + 4], fill=255)
    person(d3, kx + 280, ky + 20, 3.4, "adult", "side", "walk", t * 8 + 1, facing=-1, hair="short", hood=False)
    im = add(im, light * 0.75)
    im = rim_composite(im, m2, body=(18, 14, 20), rim=(255, 200, 130), rim_w=5, light_dir=(1, -0.3), halo=0.5)
    im = add(im, light * 0.3)
    return cam(im, lerp(800, 750, lt / 2.4), 960, lerp(1.0, 1.05, lt / 2.4))


# ================================================================== S4c: mansion with panoramic windows (18.6 - 20.6)
@lru_cache(None)
def mansion_bg():
    w, h = 1900, 1920
    im = Image.new("RGB", (w, h), (30, 24, 26))
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # outside view: sunset hills + city lights
    view = vgrad(w, 1150, [(0, (70, 80, 140)), (0.55, (250, 150, 110)), (0.75, (255, 196, 140)), (1, (60, 50, 70))])
    vd = ImageDraw.Draw(view)
    rnd = random.Random(2)
    pts = [(0, 900)] + [(x, 860 + 50 * math.sin(x / 260) + rnd.uniform(-10, 10)) for x in range(0, w + 60, 60)] + [(w, 1150), (0, 1150)]
    vd.polygon(pts, fill=(80, 60, 80))
    pts = [(0, 1000)] + [(x, 960 + 40 * math.sin(x / 180 + 1)) for x in range(0, w + 60, 60)] + [(w, 1150), (0, 1150)]
    vd.polygon(pts, fill=(50, 40, 56))
    for i in range(300):
        x, y = rnd.uniform(0, w), rnd.uniform(1010, 1140)
        vd.point((x, y), fill=(255, 220, 160))
        L.disc(x, 160 + y, 4, (255, 210, 150), 0.6)
    im.paste(view, (0, 160))
    L.rect([0, 700, w, 1100], (255, 170, 120), 0.18)
    # ceiling + floor
    d.rectangle([0, 0, w, 160], fill=(22, 18, 20))
    d.rectangle([0, 1310, w, h], fill=(48, 36, 34))
    # window mullions
    for x in range(0, w, 300):
        d.rectangle([x - 8, 160, x + 8, 1310], fill=(18, 14, 16))
    # floor reflection of the windows
    refl = view.transpose(Image.FLIP_TOP_BOTTOM).resize((w, 610)).filter(ImageFilter.GaussianBlur(10))
    im.paste(Image.blend(Image.new("RGB", refl.size, (48, 36, 34)), refl, 0.35), (0, 1310))
    for x in range(0, w, 300):
        d.rectangle([x - 8, 1310, x + 8, h], fill=(40, 30, 30))
    # pendant lights
    for x in (420, 980, 1540):
        d.line([(x, 0), (x, 300)], fill=(10, 8, 8), width=3)
        d.chord([x - 70, 260, x + 70, 360], 180, 360, fill=(20, 16, 16))
        L.ell(x, 320, 60, 20, (255, 220, 170), 1.0)
        L.poly([(x - 60, 315), (x + 60, 315), (x + 260, 1310), (x - 260, 1310)], (255, 200, 140), 0.06)
    return add(im, L.get(blur=8, gain=1.0))


def s_mansion(t):
    lt = t - 18.6
    im = mansion_bg().copy()
    w, h = im.size
    m, d = new_mask(w, h)
    # low sofa + side table + suitcases (foreground furniture silhouettes)
    d.rounded_rectangle([200, 1330, 900, 1470], radius=30, fill=255)
    d.rounded_rectangle([180, 1260, 920, 1360], radius=30, fill=255)
    d.rectangle([1380, 1300, 1400, 1480], fill=255)
    d.ellipse([1300, 1280, 1480, 1310], fill=255)
    for i, (x, hh) in enumerate(((1560, 200), (1660, 160), (1745, 120))):
        d.rounded_rectangle([x - 45, 1480 - hh, x + 45, 1480], radius=12, fill=255)
        d.rectangle([x - 14, 1480 - hh - 26, x + 14, 1480 - hh - 18], fill=255)
        d.rectangle([x - 14, 1480 - hh - 26, x - 8, 1480 - hh], fill=255)
        d.rectangle([x + 8, 1480 - hh - 26, x + 14, 1480 - hh], fill=255)
    # child running across
    kx = lerp(500, 1250, lt / 2.0)
    person(d, kx, 1560, 3.2, "child", "side", "walk", t * 13, facing=1)
    im = rim_composite(im, m, body=(16, 12, 14), rim=(255, 190, 140), rim_w=6, light_dir=(0, -1), halo=0.4)
    return cam(im, lerp(760, 1060, ease(lt / 2.0)), 1000, 1.0)


# ================================================================== S5a: designer wardrobe (20.6 - 22.9)
@lru_cache(None)
def wardrobe_bg():
    w, h = 1080, 1920
    im = vgrad(w, h, [(0, (24, 18, 16)), (0.5, (40, 30, 26)), (1, (20, 14, 12))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    vx, vy = 540, 820
    # converging rails with hanging garments both sides
    rnd = random.Random(12)
    cols = [(210, 190, 160), (30, 28, 30), (170, 130, 90), (230, 225, 215), (90, 96, 70), (120, 30, 40), (60, 60, 70)]
    for side in (-1, 1):
        for i in range(16, 0, -1):
            f = i / 16
            x = vx + side * (90 + 520 * f ** 1.4)
            sc = 0.25 + 1.1 * f ** 1.4
            top = vy - 260 * sc
            col = rnd.choice(cols)
            gw, gh = 70 * sc, 330 * sc
            d.line([(x, top - 20 * sc), (x, top)], fill=(150, 130, 100), width=max(1, int(3 * sc)))
            d.polygon([(x - gw * 0.6, top), (x + gw * 0.6, top), (x + gw * 0.75, top + gh), (x - gw * 0.75, top + gh)],
                      fill=tuple(int(c * (0.45 + 0.55 * f)) for c in col))
        # rail
        d.line([(vx + side * 90, vy - 260 * 0.25 - 20 * 0.25), (vx + side * 620, vy - 260 * 1.35 - 20 * 1.35)], fill=(200, 170, 120),
               width=6)
    # downlights
    for i in range(6):
        f = (i + 1) / 6
        y = vy - 520 * f ** 1.2
        for side in (-1, 1):
            x = vx + side * 300 * f ** 1.3
            L.disc(x, y, 20 * f + 6, (255, 230, 190), 1.0)
            L.poly([(x - 8, y), (x + 8, y), (x + 140 * f, y + 900 * f), (x - 140 * f, y + 900 * f)], (255, 210, 160), 0.07)
    # glossy floor + island
    d.polygon([(0, 1450), (w, 1450), (w, h), (0, h)], fill=(30, 22, 20))
    d.rectangle([330, 1300, 750, 1460], fill=(26, 20, 18))
    d.rectangle([330, 1290, 750, 1310], fill=(220, 200, 170))
    L.rect([340, 1292, 740, 1308], (255, 230, 200), 0.8)
    L.poly([(330, 1460), (750, 1460), (820, h), (260, h)], (255, 210, 160), 0.1)
    return add(im, L.get(blur=7, gain=1.0))


def s_wardrobe(t):
    lt = t - 20.6
    im = wardrobe_bg().copy()
    m, d = new_mask()
    person(d, 540, 1740, 3.6, "child", "back", "stand")
    im = rim_composite(im, m, body=(14, 10, 10), rim=(255, 210, 160), rim_w=6, light_dir=(0, -1), halo=0.5)
    return cam(im, 540, lerp(1000, 960, lt / 2.4), lerp(1.0, 1.12, ease(lt / 2.4)))


# ================================================================== S5b: event wall with celebrities & cameras (22.9 - 24.6)
@lru_cache(None)
def event_bg():
    w, h = 1080, 1920
    im = Image.new("RGB", (w, h), (232, 230, 236))
    d = ImageDraw.Draw(im)
    # step-and-repeat pattern (abstract marks, no logos)
    for r_ in range(16):
        for c_ in range(6):
            x = c_ * 200 + (100 if r_ % 2 else 0)
            y = r_ * 130
            d.polygon([(x, y + 30), (x + 26, y), (x + 52, y + 30), (x + 26, y + 60)], fill=(196, 194, 204))
    d.rectangle([0, 1500, w, h], fill=(150, 20, 30))  # red carpet
    return im


EV_FL = flash_times(41, 10, 22.9, 24.8, rate=2.6)


def s_event(t):
    lt = t - 22.9
    im = event_bg().copy()
    im = ImageEnhance.Brightness(im).enhance(0.55)
    m, d = new_mask()
    person(d, 230, 1720, 6.4, "adult", "front", "stand", hair="short", hood=False)
    person(d, 850, 1730, 6.6, "adult", "front", "pockets", hair="cap", hood=False)
    person(d, 540, 1760, 5.6, "child", "front", "stand")
    im = rim_composite(im, m, body=(12, 10, 16), rim=(255, 255, 255), rim_w=6, light_dir=None, halo=0.3)
    m2, d2 = new_mask()
    cams = crowd(d2, 1930, 1.7, 9, 7, t=t, phones=1.0, sway=0.5)
    im = rim_composite(im, m2, body=(6, 6, 8), rim=(120, 120, 140), rim_w=4, light_dir=(0, -1))
    L = Lights()
    tot = 0
    for i, ft in EV_FL:
        a = flash_amt(t, ft, 0.09)
        tot += a
        if cams:
            x, y, sc, _ = cams[i % len(cams)]
            flash_star(L, x, y, 26, a)
    im = add(im, L.get(blur=3, gain=1.4))
    if tot:
        im = add(im, np.full((H, W, 3), min(1, tot) * 26, np.float32))
    return cam(im, 540, 1100, lerp(1.0, 1.06, lt / 1.7))


# ================================================================== S5c: lenses in the dark (24.6 - 29.7)
LENS = []
_r = random.Random(77)
for i in range(30):
    a = _r.uniform(0, math.tau)
    rr = _r.uniform(470, 900)
    LENS.append((540 + math.cos(a) * rr * 0.75, 1050 + math.sin(a) * rr, _r.uniform(40, 95), 24.8 + i * 0.13, _r.random()))
LENS_FL = flash_times(51, len(LENS), 25.5, 29.8, rate=0.55)


@lru_cache(None)
def lens_img(r):
    s = int(r * 2 + 4)
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = s / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=(26, 26, 32, 255))
    d.ellipse([c - r * 0.8, c - r * 0.8, c + r * 0.8, c + r * 0.8], fill=(10, 12, 20, 255))
    d.ellipse([c - r * 0.55, c - r * 0.55, c + r * 0.55, c + r * 0.55], fill=(30, 40, 80, 255))
    d.ellipse([c - r * 0.3, c - r * 0.3, c + r * 0.3, c + r * 0.3], fill=(8, 8, 14, 255))
    d.ellipse([c - r * 0.5, c - r * 0.45, c - r * 0.2, c - r * 0.2], fill=(200, 210, 255, 200))
    d.arc([c - r * 0.9, c - r * 0.9, c + r * 0.9, c + r * 0.9], 200, 260, fill=(120, 140, 200, 200), width=max(1, int(r * 0.06)))
    return im


def s_lenses(t):
    lt = t - 24.6
    im = vgrad(W, H, [(0, (6, 6, 12)), (1, (14, 12, 20))])
    L = Lights()
    # spotlight from above on the child
    L.poly([(500, 0), (580, 0), (760, 1700), (320, 1700)], (200, 210, 255), 0.18)
    L.ell(540, 1700, 260, 50, (200, 210, 255), 0.4)
    im = add(im, L.get(blur=10))
    m, d = new_mask()
    person(d, 540, 1720, 3.4, "child", "back", "stand")
    im = rim_composite(im, m, body=(10, 10, 14), rim=(190, 205, 255), rim_w=6, light_dir=(0, -1), halo=0.6)
    L2 = Lights()
    for i, (x, y, r, ts, ph) in enumerate(LENS):
        if t < ts:
            continue
        k = eout((t - ts) / 0.5)
        li = lens_img(int(r))
        paste_c(im, li, x, y, scale=lerp(0.4, 1.0, k), alpha=k)
        a = sum(flash_amt(t, ft) for j, ft in LENS_FL if j == i)
        flash_star(L2, x, y, r * 0.35, min(1, a))
        if int(t * 2 + ph * 4) % 3 == 0:
            L2.disc(x + r * 0.8, y - r * 0.8, 8, (255, 40, 40), 0.9)
    im = add(im, L2.get(blur=3, gain=1.3))
    return cam(im, 540, 1150, lerp(0.95, 1.12, ease(lt / 5.1)))
