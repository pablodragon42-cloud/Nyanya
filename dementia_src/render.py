"""Деменциядан қалай қорғануға болады? — 9:16 medical explainer renderer (Kazakh)."""
import math, os, sys, subprocess
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from brain import Brain, BW, BH
import icons as IC

W, H, FPS = 1080, 1920, 30
DUR = 99.6
FONT_DIR = "/usr/share/fonts/opentype/inter/"
FD = "InterDisplay-Black.otf"
FB = "Inter-Bold.otf"
FSB = "Inter-SemiBold.otf"
WHITE = (255, 255, 255)
CYAN = (90, 225, 255)
ICE = (165, 235, 255)
RED = (255, 80, 100)
CAP_Y = 1468

# ======================================================================= utils
@lru_cache(None)
def font(name, size):
    return ImageFont.truetype(FONT_DIR + name, size)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def eout(x):
    x = clamp(x); return 1 - (1 - x) ** 3


def einout(x):
    x = clamp(x); return x * x * (3 - 2 * x)


def eback(x):
    x = clamp(x); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def pr(t, a, d):
    return clamp((t - a) / d)


def set_alpha(im, a):
    if a >= 0.999:
        return im
    im = im.copy()
    im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    return im


def paste_at(dst, im, x, y):
    sx, sy = max(0, -x), max(0, -y)
    if sx or sy:
        if sx >= im.width or sy >= im.height:
            return
        im = im.crop((sx, sy, im.width, im.height)); x += sx; y += sy
    if x >= dst.width or y >= dst.height:
        return
    ex, ey = min(im.width, dst.width - x), min(im.height, dst.height - y)
    if ex < im.width or ey < im.height:
        im = im.crop((0, 0, ex, ey))
    dst.alpha_composite(im, (x, y))


def paste(dst, im, cx, cy, scale=1.0, alpha=1.0, rot=0.0):
    if alpha <= 0.004 or scale <= 0.01:
        return
    if abs(scale - 1.0) > 1e-3:
        im = im.resize((max(1, int(round(im.width * scale))), max(1, int(round(im.height * scale)))), Image.BILINEAR)
    if rot:
        im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    im = set_alpha(im, alpha)
    paste_at(dst, im, int(round(cx - im.width / 2)), int(round(cy - im.height / 2)))


def grad_img(w, h, c1, c2):
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    c1 = np.array(c1[:3], np.float32); c2 = np.array(c2[:3], np.float32)
    rows = (c1[None] * (1 - t) + c2[None] * t).astype(np.uint8)
    arr = np.repeat(rows[:, None, :], w, axis=1)
    a = np.full((h, w, 1), 255, np.uint8)
    return Image.fromarray(np.concatenate([arr, a], 2), "RGBA")


@lru_cache(None)
def glow(r, col, p=2.0, a=1.0):
    Y, X = np.mgrid[-r:r, -r:r].astype(np.float32) + 0.5
    d = np.sqrt(X * X + Y * Y) / r
    al = np.clip(1 - d, 0, 1) ** p * 255 * a
    arr = np.zeros((2 * r, 2 * r, 4), np.uint8)
    arr[..., 0], arr[..., 1], arr[..., 2] = col
    arr[..., 3] = al.astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def qcol(c):
    return tuple(int(v) // 8 * 8 for v in c)


def lerpc(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


# ======================================================================= text
def wrap(text, f, maxw):
    words = text.split(" "); lines = []; cur = ""
    for w_ in words:
        cand = (cur + " " + w_).strip()
        if not cur or f.getlength(cand) <= maxw:
            cur = cand
        else:
            lines.append(cur); cur = w_
    if cur:
        lines.append(cur)
    return lines


@lru_cache(None)
def text_line(s, fname, size, c1=WHITE, c2=None, glow_c=None, shadow=True):
    f = font(fname, size)
    bb = f.getbbox(s)
    asc, desc = f.getmetrics()
    pad = int(size * 0.4)
    w = bb[2] - bb[0] + 2 * pad
    h = asc + desc + 2 * pad
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).text((pad - bb[0], pad), s, font=f, fill=255)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    if shadow:
        sh = m.filter(ImageFilter.GaussianBlur(max(2, size * 0.07))).point(lambda v: int(v * 0.6))
        sh = ImageChops.offset(sh, 0, int(size * 0.05))
        lay = Image.new("RGBA", (w, h), (0, 4, 18, 255)); lay.putalpha(sh)
        out.alpha_composite(lay)
    if glow_c:
        gl = m.filter(ImageFilter.GaussianBlur(size * 0.22)).point(lambda v: min(255, int(v * 0.85)))
        lay = Image.new("RGBA", (w, h), tuple(glow_c) + (255,)); lay.putalpha(gl)
        out.alpha_composite(lay)
    fill = grad_img(w, h, c1, c2 or c1)
    fill.putalpha(m)
    out.alpha_composite(fill)
    return out


@lru_cache(None)
def block(text, fname, size, maxw, upper=True, c1=WHITE, c2=ICE, glow_c=(30, 120, 255)):
    s = text.upper() if upper else text
    return tuple(text_line(l, fname, size, c1, c2, glow_c) for l in wrap(s, font(fname, size), maxw))


def draw_block(L, lines, cx, ytop, step, t0, t, stagger=0.14, dur=0.5, rise=36, alpha=1.0):
    for i, li in enumerate(lines):
        p = eout(pr(t, t0 + i * stagger, dur))
        if p > 0:
            paste(L, li, cx, ytop + i * step + step / 2 + (1 - p) * rise, 1, p * alpha)


@lru_cache(None)
def pill(text, col=CYAN, fill=(8, 30, 60, 200), size=34, fname=FB):
    f = font(fname, size)
    tw = f.getlength(text)
    S = 2
    w, h = int(tw + size * 1.6), int(size * 1.9)
    im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w * S - 1, h * S - 1], h * S // 2, fill=fill, outline=col + (230,), width=3 * S)
    im = im.resize((w, h), Image.LANCZOS)
    ImageDraw.Draw(im).text((w / 2, h / 2 + 1), text, font=f, fill=col + (255,), anchor="mm")
    return im


@lru_cache(None)
def caption_img(text):
    f = font(FB, 50)
    lines = wrap(text, f, 860)
    lh = 66
    tw = max(f.getlength(l) for l in lines)
    bw, bh = int(tw + 84), int(lh * len(lines) + 46)
    S = 2
    box = Image.new("RGBA", (bw * S, bh * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(box)
    d.rounded_rectangle([0, 0, bw * S - 1, bh * S - 1], 30 * S, fill=(6, 18, 44, 215), outline=(100, 220, 255, 120), width=3 * S)
    box = box.resize((bw, bh), Image.LANCZOS)
    d = ImageDraw.Draw(box)
    for i, l in enumerate(lines):
        d.text((bw / 2, 23 + i * lh + lh / 2), l, font=f, fill=(255, 255, 255, 255), anchor="mm")
    out = Image.new("RGBA", (bw + 60, bh + 60), (0, 0, 0, 0))
    sh = Image.new("L", out.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([30, 38, 30 + bw, 38 + bh], 30, fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    lay = Image.new("RGBA", out.size, (0, 0, 10, 255)); lay.putalpha(sh)
    out.alpha_composite(lay)
    out.alpha_composite(box, (30, 30))
    return out


# ======================================================================= assets
def make_bg():
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.clip(np.sqrt(((X - 540) / 950) ** 2 + ((Y - 860) / 1300) ** 2), 0, 1)
    tt = d ** 0.85
    c0 = np.array([15, 42, 90], np.float32); c1 = np.array([2, 7, 20], np.float32)
    rgb = c0[None, None] * (1 - tt[..., None]) + c1[None, None] * tt[..., None]
    hexm = Image.new("L", (W, H), 0)
    dh = ImageDraw.Draw(hexm)
    r = 54
    hw = math.sqrt(3) * r
    for row in range(-1, int(H / (1.5 * r)) + 2):
        for col in range(-1, int(W / hw) + 2):
            cx = col * hw + (hw / 2 if row % 2 else 0); cy = row * 1.5 * r
            pts = [(cx + r * math.cos(math.radians(60 * k + 30)), cy + r * math.sin(math.radians(60 * k + 30))) for k in range(7)]
            dh.line(pts, fill=255, width=2)
    hx = np.asarray(hexm, np.float32) / 255 * (1 - d) ** 1.5 * 0.085
    rgb += np.array([90, 200, 255], np.float32)[None, None] * hx[..., None]
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, np.full((H, W), 255, np.uint8)]), "RGBA")


def make_vignette():
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((X - 540) / 760) ** 2 + ((Y - 960) / 1250) ** 2)
    v = 1 - 0.38 * np.clip(d - 0.55, 0, 1) ** 1.4
    v = (np.clip(v, 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(np.dstack([v, v, v]), "RGB")


@lru_cache(None)
def orb(R):
    S = 2 * R + 120
    Y, X = np.mgrid[0:S, 0:S].astype(np.float32)
    c = S / 2
    d = np.sqrt((X - c) ** 2 + (Y - c) ** 2) / R
    fres = np.clip(d, 0, 1) ** 3
    col = np.array([10, 30, 70], np.float32)[None, None] * (1 - fres[..., None]) + np.array([45, 140, 225], np.float32)[None, None] * fres[..., None]
    edge = np.clip((1 - d) * R, 0, 1)
    alpha = (140 + 100 * fres) * edge
    rim = np.exp(-(((d - 1) * R) / 5.0) ** 2)
    col = col + np.array([130, 235, 255], np.float32)[None, None] * rim[..., None]
    og = np.where(d > 1, np.exp(-(d - 1) * R / 22.0), 0) * 110
    alpha = np.maximum(np.maximum(alpha, rim * 240), og)
    hl = np.exp(-(((X - c + R * 0.32) / (R * 0.42)) ** 2 + ((Y - c + R * 0.55) / (R * 0.17)) ** 2)) * (d < 1)
    col = col + 255 * hl[..., None] * 0.22
    col = np.where((d > 1)[..., None] & (rim[..., None] < 0.5), np.array([70, 190, 255], np.float32)[None, None], col)
    arr = np.dstack([np.clip(col, 0, 255).astype(np.uint8), np.clip(alpha, 0, 255).astype(np.uint8)])
    return Image.fromarray(arr, "RGBA")


@lru_cache(None)
def hud_ring(R, seed=0):
    S = 2 * R + 40
    SS = 2
    im = Image.new("RGBA", (S * SS, S * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = S * SS / 2
    box = lambda r: [c - r * SS, c - r * SS, c + r * SS, c + r * SS]
    for a in range(0, 360, 4):
        if (a // 4) % 6 != 0:
            d.arc(box(R), a, a + 1.6, fill=(110, 225, 255, 150), width=3 * SS)
    rng = np.random.default_rng(seed)
    for _ in range(4):
        a0 = rng.uniform(0, 360); ln = rng.uniform(25, 70)
        d.arc(box(R - 14), a0, a0 + ln, fill=(110, 225, 255, 200), width=3 * SS)
    for a in range(0, 360, 90):
        d.arc(box(R + 12), a - 6, a + 6, fill=(160, 240, 255, 230), width=4 * SS)
    return im.resize((S, S), Image.LANCZOS)


@lru_cache(None)
def disc(dm, red=False):
    o = orb(200)
    k = dm / 400
    return o.resize((int(o.width * k), int(o.height * k)), Image.LANCZOS)


@lru_cache(None)
def mini_brain(width):
    b = BR.render(0.3, light_ang=-2.3)
    return b.resize((width, int(width * BH / BW)), Image.LANCZOS)


def icon_any(name, size):
    if name == "BRAIN":
        return mini_brain(size)
    return IC.icon(name, size)


@lru_cache(None)
def habit_disc(name, dm=150):
    im = disc(dm).copy()
    ic = icon_any(name, int(dm * 0.66))
    paste(im, ic, im.width / 2, im.height / 2)
    return im


@lru_cache(None)
def chip_img(name, label, dm=140):
    f = font(FB, 36)
    lines = wrap(label, f, 250)
    dsk = disc(dm)
    w = max(dsk.width, 280)
    h = dsk.height + 16 + 46 * 2
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    paste(im, dsk, w / 2, dsk.height / 2)
    paste(im, icon_any(name, int(dm * 0.72)), w / 2, dsk.height / 2)
    for i, l in enumerate(lines):
        paste(im, text_line(l, FB, 36, WHITE, None, None, True), w / 2, dsk.height + 2 + 46 * i + 23)
    return im


@lru_cache(None)
def down_badge():
    S = 4; r = 30
    im = Image.new("RGBA", (2 * r * S, 2 * r * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([0, 0, 2 * r * S - 1, 2 * r * S - 1], fill=(235, 55, 80, 255), outline=(255, 160, 170, 255), width=2 * S)
    c = r * S
    d.polygon([(c - 13 * S, c + 1 * S), (c + 13 * S, c + 1 * S), (c, c + 17 * S)], fill=WHITE)
    d.rectangle([c - 5 * S, c - 16 * S, c + 5 * S, c + 3 * S], fill=WHITE)
    return im.resize((2 * r, 2 * r), Image.LANCZOS)


@lru_cache(None)
def num_badge(n):
    S = 3; r = 62
    sz = 2 * r * S
    m = Image.new("L", (sz, sz), 0); ImageDraw.Draw(m).ellipse([0, 0, sz - 1, sz - 1], fill=255)
    g = grad_img(sz, sz, (110, 235, 255), (40, 100, 235)); g.putalpha(m)
    d = ImageDraw.Draw(g)
    d.ellipse([3 * S, 3 * S, sz - 3 * S, sz - 3 * S], outline=(220, 250, 255, 255), width=3 * S)
    d.text((sz / 2, sz / 2 + 2 * S), str(n), font=font(FD, 76 * S), fill=WHITE, anchor="mm")
    im = g.resize((2 * r, 2 * r), Image.LANCZOS)
    out = Image.new("RGBA", (2 * r + 80, 2 * r + 80), (0, 0, 0, 0))
    paste(out, glow(r + 40, (60, 170, 255), 1.6, 0.8), out.width / 2, out.height / 2)
    paste(out, im, out.width / 2, out.height / 2)
    return out


@lru_cache(None)
def rays_img(R=900, n=14):
    S = 2 * R
    m = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(m)
    for i in range(n):
        a = math.radians(i * 360 / n); w = math.radians(360 / n * 0.33)
        d.polygon([(R, R), (R + R * math.cos(a - w), R + R * math.sin(a - w)), (R + R * math.cos(a + w), R + R * math.sin(a + w))], fill=60)
    m = m.filter(ImageFilter.GaussianBlur(18))
    Y, X = np.mgrid[0:S, 0:S].astype(np.float32)
    fall = np.clip(1 - np.sqrt((X - R) ** 2 + (Y - R) ** 2) / R, 0, 1) ** 1.2
    a = (np.asarray(m, np.float32) * fall).astype(np.uint8)
    lay = Image.new("RGBA", (S, S), (90, 210, 255, 255)); lay.putalpha(Image.fromarray(a))
    return lay


@lru_cache(None)
def runner_cached(ph10, size):
    return IC.runner_frame(ph10 / 10.0, size)


@lru_cache(None)
def gauge_cached(v100, size):
    return IC.gauge_frame(v100 / 100.0, size)


# ======================================================================= neural net
class Net:
    def __init__(self, n=62, seed=11):
        rng = np.random.default_rng(seed)
        pts = []
        while len(pts) < n:
            p = rng.uniform(-1, 1, 3)
            if (p ** 2).sum() <= 1:
                pts.append(p)
        self.p = np.array(pts) * np.array([370, 400, 300])
        D = ((self.p[:, None] - self.p[None]) ** 2).sum(-1)
        E = set()
        for i in range(n):
            for j in np.argsort(D[i])[1:4]:
                E.add((min(i, int(j)), max(i, int(j))))
        self.E = sorted(E)
        ne = len(self.E)
        self.ethr = rng.uniform(0.04, 1.0, ne)
        self.nthr = rng.uniform(0.08, 1.0, n)
        self.eph = rng.uniform(0, 1, ne)
        self.esp = rng.uniform(0.35, 0.8, ne)
        self.epul = rng.random(ne) < 0.6
        self.nsz = rng.uniform(0.75, 1.3, n)

    def draw(self, dst, t, decay, cx, cy, sc=1.0, alpha=1.0):
        a = t * 0.22
        ca, sa = math.cos(a), math.sin(a)
        ct, st = math.cos(0.32), math.sin(0.32)
        P = self.p
        x = P[:, 0] * ca + P[:, 2] * sa
        z = -P[:, 0] * sa + P[:, 2] * ca
        y = P[:, 1] * ct - z * st
        z = P[:, 1] * st + z * ct
        f = 1300.0
        k = f / (f + z)
        sx = cx + x * k * sc; sy = cy + y * k * sc
        near = np.clip(0.5 - z / 600, 0, 1)
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        healthy = (110, 230, 255); sickc = (255, 90, 110)
        ecol = lerpc(healthy, sickc, clamp(decay * 1.3))
        vis = []
        for e, (i, j) in enumerate(self.E):
            m = self.ethr[e] - decay
            ea = clamp(m / 0.07)
            if ea <= 0:
                continue
            if m < 0.07:
                ea *= 0.55 + 0.45 * math.sin(t * 27 + e * 1.3)
            nn = (near[i] + near[j]) / 2
            al = int(255 * alpha * ea * (0.22 + 0.6 * nn))
            d.line([(sx[i], sy[i]), (sx[j], sy[j])], fill=ecol + (al,), width=3 if nn > 0.5 else 2)
            vis.append((e, i, j, ea))
        dst.alpha_composite(lay)
        for (e, i, j, ea) in vis:
            if self.epul[e] and ea > 0.4:
                u = (t * self.esp[e] + self.eph[e]) % 1.0
                px = sx[i] + (sx[j] - sx[i]) * u; py = sy[i] + (sy[j] - sy[i]) * u
                paste(dst, glow(10, (210, 250, 255), 1.4), px, py, 1, alpha * ea * (1 - clamp(decay * 1.2)))
        for i in np.argsort(-z):
            hlt = clamp((self.nthr[i] - decay) / 0.12)
            col = qcol(lerpc((150, 60, 80), (110, 230, 255), hlt))
            r = int((12 + 16 * near[i]) * self.nsz[i] * sc)
            paste(dst, glow(max(4, r), col, 1.7), sx[i], sy[i], 1, alpha * (0.35 + 0.65 * hlt))
            paste(dst, glow(max(2, r // 3), qcol(lerpc((200, 120, 130), (235, 252, 255), hlt)), 1.0), sx[i], sy[i], 1, alpha * (0.5 + 0.5 * hlt))


# ======================================================================= globals
BR = Brain()
NET = Net()
BG = None
VIG = None
RNG = np.random.default_rng(42)
NB = 38
BOK = dict(x=RNG.uniform(0, W, NB), y=RNG.uniform(0, H, NB), r=RNG.integers(6, 34, NB),
           v=RNG.uniform(12, 40, NB), a=RNG.uniform(0.10, 0.38, NB), ph=RNG.uniform(0, 6.28, NB))


def brain_img(t, width, sick=0.0, glow_lines=1.0, sparks=True, light=None):
    im = BR.render(t, light_ang=light, sick=sick, glow_lines=glow_lines)
    if sparks:
        for i in range(70):
            ph = (t * 0.55 + i * 0.1373) % 1.0
            a = math.sin(ph * math.pi) ** 4 * (1 - sick)
            if a > 0.05:
                x, y = BR.spark_pts[i]
                paste(im, glow(14, (180, 245, 255), 1.5), x, y, 1, a)
    return im.resize((width, int(width * BH / BW)), Image.BILINEAR)


def draw_bokeh(dst, t):
    for i in range(NB):
        r = int(BOK["r"][i])
        y = (BOK["y"][i] - BOK["v"][i] * t) % (H + 100) - 50
        x = BOK["x"][i] + 30 * math.sin(t * 0.3 + BOK["ph"][i])
        a = BOK["a"][i] * (0.7 + 0.3 * math.sin(t * 0.8 + BOK["ph"][i]))
        paste(dst, glow(r, (90, 190, 255), 1.3), x, y, 1, a)


# ======================================================================= timeline
CAPS = [
    (2.74, 6.40, "Деменция дегеніміз не? Одан қалай қорғануға болады?"),
    (6.63, 12.95, "Ми саулығын сақтау үшін қандай әдеттер қалыптастыру керек?"),
    (13.26, 15.30, "Деменция дегеніміз не?"),
    (15.52, 17.70, "Деменция — есте сақтау, ойлау және"),
    (17.70, 19.85, "күнделікті әрекеттерді орындау"),
    (19.85, 23.35, "қабілетінің төмендеуімен сипатталатын синдром."),
    (35.10, 38.75, "Көкөністерді, жемістерді, балық пен жаңғақтарды тұтыныңыз."),
    (41.92, 45.70, "Күнделікті серуендеу және спортпен шұғылдану"),
    (45.86, 47.95, "ми денсаулығына пайдалы."),
    (50.79, 53.56, "Кітап оқыңыз, шахмат ойнаңыз, жаңа тіл үйреніңіз"),
    (53.61, 55.75, "және логикалық тапсырмалар орындаңыз."),
    (58.94, 65.05, "Ұйқы режимін сақтап, жеткілікті демалыңыз."),
    (68.27, 70.40, "Жақындарыңызбен араласып,"),
    (70.49, 72.15, "достарыңызбен сөйлесіңіз."),
    (75.29, 76.80, "Қан қысымын, қандағы қант пен"),
    (76.87, 78.90, "холестерин деңгейін бақылап отырыңыз."),
    (79.23, 82.10, "Деменцияның алдын алуға толық кепілдік жоқ."),
    (82.37, 86.75, "Бірақ дұрыс өмір салты оның даму қаупін азайтуға көмектеседі."),
]

STEPS = [
    dict(start=32.40, end=39.00, ord=32.76, tt=33.69, title="Дұрыс тамақтану", hero="food",
         chips=[("broccoli", "Көкөністер", 35.10), ("apple", "Жемістер", 35.95), ("fish", "Балық", 36.65), ("walnut", "Жаңғақтар", 37.25)]),
    dict(start=38.65, end=48.05, ord=39.15, tt=40.10, title="Дене белсенділігі", hero="run",
         chips=[("runner", "Серуендеу", 42.30), ("dumbbell", "Спорт", 43.60), ("BRAIN", "Ми денсаулығы", 45.86)]),
    dict(start=47.70, end=55.90, ord=48.20, tt=49.18, title="Миды жаттықтыру", hero="train",
         chips=[("book", "Кітап", 50.79), ("knight", "Шахмат", 51.94), ("lang", "Жаңа тіл", 52.75), ("puzzle", "Логика", 53.61)]),
    dict(start=55.55, end=65.30, ord=56.08, tt=56.98, title="Сапалы ұйқы", hero="sleep",
         chips=[("clock", "Ұйқы режимі", 58.94), ("bed", "Жеткілікті демалыс", 61.13)]),
    dict(start=64.95, end=72.30, ord=65.43, tt=66.46, title="Әлеуметтік белсенділік", hero="social",
         chips=[("people", "Жақындар", 68.27), ("friends", "Достар", 69.60), ("bubble", "Сөйлесу", 70.60)]),
    dict(start=71.95, end=79.10, ord=72.41, tt=73.49, title="Денсаулықты бақылау", hero="health",
         chips=[("gauge", "Қан қысымы", 75.29), ("drop", "Қандағы қант", 76.00), ("tube", "Холестерин", 76.87)]),
]

HAB = ["apple", "runner", "puzzle", "moon", "people", "gauge"]
OC = (540, 885)  # orb centre for step scenes
OR = 285


def ring_icons(L, t, cx, cy, rx, ry, rot, appear=None, gap=0.4, alpha=1.0, dm=150, links=True):
    pos = []
    for i, name in enumerate(HAB):
        ang = math.radians(-90 + i * 60 + rot)
        x = cx + rx * math.cos(ang); y = cy + ry * math.sin(ang)
        if appear is None:
            p, a = 1.0, 1.0
        else:
            p = eback(pr(t, appear + i * gap, 0.45)); a = pr(t, appear + i * gap, 0.2)
        pos.append((x, y, p, a))
    if links:
        d = ImageDraw.Draw(L)
        for i, (x, y, p, a) in enumerate(pos):
            if a > 0:
                d.line([(cx, cy), (x, y)], fill=(90, 220, 255, int(110 * a * alpha)), width=3)
    return pos


def ring_pulses(L, t, cx, cy, pos, alpha=1.0):
    for i, (x, y, p, a) in enumerate(pos):
        if a > 0.5:
            u = (t * 0.6 + i * 0.17) % 1.0
            paste(L, glow(12, (200, 250, 255), 1.4), cx + (x - cx) * u, cy + (y - cy) * u, 1, alpha * a)


def ring_discs(L, pos, alpha=1.0, dm=150):
    for i, (x, y, p, a) in enumerate(pos):
        paste(L, habit_disc(HAB[i], dm), x, y, max(0.02, p), a * alpha)


# ======================================================================= scenes
def sc_intro(L, t):
    u = t
    cy = 1150
    paste(L, glow(540, (30, 110, 255), 2.0, 0.55), 540, cy)
    paste(L, hud_ring(440), 540, cy, 1, 0.75 * eout(pr(u, 0.3, 1.0)), rot=u * 8)
    paste(L, hud_ring(380, 1), 540, cy, 1, 0.55 * eout(pr(u, 0.5, 1.0)), rot=-u * 12)
    s = 0.84 + 0.16 * eout(pr(u, 0, 1.8))
    paste(L, brain_img(t, 800), 540, cy + 12 * math.sin(u * 1.3), s, eout(pr(u, 0.1, 0.9)))
    paste(L, pill("МИ САУЛЫҒЫ"), 540, 245, 1, eout(pr(u, 0.0, 0.4)))
    draw_block(L, block("Деменциядан қалай қорғануға болады?", FD, 90, 1000), 540, 300, 96, 0.05, t, 0.12, 0.5)


def sc_habits(L, t):
    u = t - 6.2
    cx, cy = 540, 905
    draw_block(L, block("Қандай әдеттер керек?", FD, 100, 980), 540, 255, 106, 6.45, t)
    paste(L, glow(420, (30, 110, 255), 2.0, 0.5), cx, cy)
    pos = ring_icons(L, t, cx, cy, 372, 330, u * 9, appear=6.95, gap=0.42)
    ring_pulses(L, t, cx, cy, pos)
    paste(L, brain_img(t, 540), cx, cy + 8 * math.sin(u * 1.4), 0.9 + 0.1 * eout(pr(u, 0, 0.8)), eout(pr(u, 0, 0.6)))
    ring_discs(L, pos)


def sc_define(L, t):
    u = t - 12.8
    draw_block(L, block("Деменция дегеніміз не?", FD, 100, 980), 540, 255, 106, 13.1, t)
    decay = 0.88 * einout(pr(t, 20.8, 7.0))
    na = (1 - einout(pr(t, 24.3, 1.3))) * eout(pr(u, 0.0, 0.8))
    if na > 0.004:
        NET.draw(L, t, decay, 540, 870, 1.0, na)
    if t > 24.2:
        bp = einout(pr(t, 24.3, 1.3))
        sick = 0.92 * einout(pr(t, 24.5, 3.5))
        paste(L, glow(380, (255, 60, 90) if sick > 0.5 else (30, 110, 255), 2.0, 0.35 * bp), 540, 870)
        paste(L, brain_img(t, 640, sick=sick, glow_lines=1 - 0.5 * sick), 540, 870, 0.9 + 0.1 * bp, bp)
    if t > 22.25:
        p = eback(pr(t, 22.29, 0.4))
        paste(L, pill("СИНДРОМ", RED, (50, 8, 20, 210), 40), 540, 545, max(0.02, p), pr(t, 22.29, 0.2))
    names = [("BRAIN", "Есте сақтау", 16.47), ("bulb", "Ойлау", 17.05), ("checklist", "Күнделікті әрекеттер", 17.74)]
    for i, (n, lab, tt) in enumerate(names):
        x = 540 + (i - 1) * 320; y = 1250
        p = eback(pr(t, tt, 0.45))
        paste(L, chip_img(n, lab), x, y, max(0.02, p), pr(t, tt, 0.2))
        if t > 20.8 + i * 0.15:
            q = eback(pr(t, 20.81 + i * 0.15, 0.4))
            paste(L, down_badge(), x + 50, y - 90 + 4 * math.sin(t * 5 + i), max(0.02, q), pr(t, 20.81 + i * 0.15, 0.15))


def sc_six(L, t):
    draw_block(L, block("Деменция қаупін азайтудың", FD, 84, 980), 540, 270, 90, 29.4, t)
    p = eback(pr(t, 31.2, 0.5))
    if t > 31.15:
        paste(L, text_line("6 ЖОЛЫ", FD, 220, (255, 255, 255), (120, 225, 255), (30, 130, 255)), 540, 690, max(0.02, p), pr(t, 31.2, 0.2))
    for i, name in enumerate(HAB):
        x = 540 + (i % 3 - 1) * 300; y = 1050 + (i // 3) * 210
        tt = 29.75 + i * 0.2
        paste(L, habit_disc(name, 170), x, y + 6 * math.sin(t * 2 + i), max(0.02, eback(pr(t, tt, 0.45))), pr(t, tt, 0.2))
        if t > tt:
            paste(L, text_line(str(i + 1), FD, 40, CYAN, None, None, True), x - 62, y - 62, 1, pr(t, tt + 0.1, 0.3))


def draw_progress(L, k, frac):
    d = ImageDraw.Draw(L)
    sw, gap, y = 130, 14, 196
    x0 = (W - (6 * sw + 5 * gap)) / 2
    for i in range(6):
        x = x0 + i * (sw + gap)
        d.rounded_rectangle([x, y, x + sw, y + 10], 5, fill=(255, 255, 255, 50))
        if i < k:
            d.rounded_rectangle([x, y, x + sw, y + 10], 5, fill=(90, 225, 255, 255))
        elif i == k:
            fw = max(10, sw * frac)
            d.rounded_rectangle([x, y, x + fw, y + 10], 5, fill=(150, 240, 255, 255))


def hero_food(L, S, t, u):
    a = eout(pr(t, S["tt"], 0.5))
    paste(L, IC.icon("heart", 120), OC[0], OC[1], (0.9 + 0.1 * a) * (1 + 0.08 * max(0, math.sin(u * 6)) ** 8), a)
    for i, (name, lab, tt) in enumerate(S["chips"]):
        ang = math.radians(-135 + i * 90 + u * 14)
        x = OC[0] + 150 * math.cos(ang); y = OC[1] + 150 * math.sin(ang)
        paste(L, IC.icon(name, 185), x, y + 7 * math.sin(u * 2.2 + i), max(0.02, eback(pr(t, tt, 0.45))), pr(t, tt, 0.15))


def hero_run(L, S, t, u):
    a = eout(pr(u, 0.2, 0.6))
    d = ImageDraw.Draw(L)
    for i in range(7):
        x = OC[0] + 230 - ((u * 520 + i * 75) % 460)
        yy = OC[1] + 175 + (i % 3) * 14
        ln = 60 + (i % 2) * 30
        if abs(x - OC[0]) < 230:
            d.line([(x, yy), (x + ln, yy)], fill=(140, 220, 255, int(120 * a)), width=4)
    ph = int(round((u * 8.5) % (2 * math.pi) * 10))
    bob = -6 * abs(math.cos(u * 8.5))
    paste(L, runner_cached(ph, 400), OC[0] - 10, OC[1] - 5 + bob, 1, a)
    hb = 1 + 0.1 * max(0, math.sin(u * 7.5)) ** 8
    paste(L, IC.icon("heart", 120), OC[0] + 165, OC[1] - 160, hb * eback(pr(t, S["tt"] + 0.3, 0.45)), pr(t, S["tt"] + 0.3, 0.2))


def hero_train(L, S, t, u):
    a = eout(pr(u, 0.1, 0.6))
    paste(L, brain_img(t, 360), OC[0], OC[1] + 6 * math.sin(u * 1.5), 0.9 + 0.1 * a, a)
    for i, (name, lab, tt) in enumerate(S["chips"]):
        ang = math.radians(-135 + i * 90 + u * 12)
        x = OC[0] + 200 * math.cos(ang); y = OC[1] + 185 * math.sin(ang)
        paste(L, IC.icon(name, 130), x, y, max(0.02, eback(pr(t, tt, 0.45))), pr(t, tt, 0.15))


def hero_sleep(L, S, t, u):
    a = eout(pr(u, 0.1, 0.7))
    for i in range(14):
        rng = np.random.default_rng(100 + i)
        ang = rng.uniform(0, 6.28); rr = rng.uniform(60, 250)
        x = OC[0] + rr * math.cos(ang); y = OC[1] + rr * math.sin(ang)
        tw = 0.5 + 0.5 * math.sin(u * rng.uniform(2, 4) + i)
        paste(L, glow(int(rng.uniform(8, 16)), (255, 240, 200), 1.6), x, y, 1, a * tw * 0.9)
    paste(L, IC.icon("moon", 320), OC[0] - 20, OC[1] + 10 + 10 * math.sin(u * 1.2), 1, a)
    for i in range(4):
        ph = (u * 0.32 + i / 4) % 1.0
        x = OC[0] + 95 + ph * 80 + 18 * math.sin(ph * 6 + i)
        y = OC[1] - 40 - ph * 200
        sz = [70, 54, 44, 60][i]
        paste(L, text_line("Z", FD, sz, (215, 240, 255), None, (60, 160, 255), False), x, y, 0.6 + 0.6 * ph, a * math.sin(ph * math.pi))


def hero_social(L, S, t, u):
    a = eout(pr(u, 0.1, 0.6))
    paste(L, IC.icon("people", 330), OC[0], OC[1] + 70, 1, a)
    spots = [(OC[0] - 140, OC[1] - 120), (OC[0] + 140, OC[1] - 140), (OC[0], OC[1] - 190)]
    for i, (x, y) in enumerate(spots):
        loc = (u - 0.8 - i * 1.15) % 3.45
        if u - 0.8 - i * 1.15 < 0:
            continue
        if loc < 2.3:
            p = eback(loc / 0.35); al = clamp((2.3 - loc) / 0.3)
            paste(L, IC.icon("bubble", 130), x, y + 4 * math.sin(u * 3 + i), max(0.02, p), al * a)
    for i in range(3):
        ph = (u * 0.4 + i / 3) % 1.0
        paste(L, IC.icon("heart", 54), OC[0] - 180 + i * 180 + 10 * math.sin(ph * 7), OC[1] + 120 - ph * 260, 1, a * math.sin(ph * math.pi) * 0.85)


def ecg_y(ph):
    if 0.42 < ph < 0.46: return (ph - 0.42) / 0.04 * 14
    if 0.46 < ph < 0.50: return 14 - (ph - 0.46) / 0.04 * 84
    if 0.50 < ph < 0.55: return -70 + (ph - 0.50) / 0.05 * 100
    if 0.55 < ph < 0.58: return 30 - (ph - 0.55) / 0.03 * 30
    if 0.68 < ph < 0.78: return -14 * math.sin((ph - 0.68) / 0.1 * math.pi)
    return 0.0


def hero_health(L, S, t, u):
    a = eout(pr(u, 0.1, 0.6))
    v = 0.42 * eout(pr(u, 0.6, 1.3)) + 0.05 * math.sin(u * 2.4) * pr(u, 1.9, 0.6)
    paste(L, gauge_cached(int(round(v * 100)), 300), OC[0], OC[1] - 50, 1, a)
    d = ImageDraw.Draw(L)
    base = OC[1] + 160
    pts = []
    for x in range(OC[0] - 220, OC[0] + 221, 4):
        ph = ((x + u * 240) % 150) / 150.0
        edge = 1 - abs(x - OC[0]) / 230
        pts.append((x, base + ecg_y(ph) * min(1, edge * 3)))
    d.line(pts, fill=(120, 240, 200, int(230 * a)), width=5, joint="curve")


HEROES = dict(food=hero_food, run=hero_run, train=hero_train, sleep=hero_sleep, social=hero_social, health=hero_health)


def sc_step(L, t, k):
    S = STEPS[k]
    u = t - S["start"]
    draw_progress(L, k, pr(t, S["start"], S["end"] - S["start"]))
    po = eout(pr(u, 0, 0.6))
    paste(L, orb(OR), OC[0], OC[1], 0.85 + 0.15 * po, po)
    paste(L, hud_ring(OR + 34, k), OC[0], OC[1], 1, 0.7 * po, rot=u * 10)
    HEROES[S["hero"]](L, S, t, u)
    if t > S["ord"] - 0.05:
        p = pr(t, S["ord"], 0.5)
        d = ImageDraw.Draw(L)
        rr = 62 + 70 * eout(p)
        d.ellipse([540 - rr, 300 - rr, 540 + rr, 300 + rr], outline=(120, 230, 255, int(200 * (1 - p))), width=4)
        paste(L, num_badge(k + 1), 540, 300, max(0.02, eback(pr(t, S["ord"], 0.45))), pr(t, S["ord"], 0.15))
    lines = block(S["title"], FD, 88, 990)
    top = 380 if len(lines) == 1 else 368
    draw_block(L, lines, 540, top, 94, S["tt"], t, 0.12, 0.45)
    n = len(S["chips"])
    sp = 250 if n >= 4 else 300
    for i, (name, lab, tt) in enumerate(S["chips"]):
        x = 540 + (i - (n - 1) / 2) * sp
        p = eback(pr(t, tt, 0.45))
        paste(L, chip_img(name, lab, 128), x, 1262, max(0.02, p), pr(t, tt, 0.2))


def sc_concl(L, t):
    u = t - 78.75
    draw_block(L, block("Қорытынды", FD, 104, 980), 540, 268, 110, 79.05, t)
    cx, cy = 540, 880
    paste(L, glow(400, (30, 110, 255), 2.0, 0.5), cx, cy)
    paste(L, brain_img(t, 500), cx, cy + 8 * math.sin(u * 1.3), 0.9 + 0.1 * eout(pr(u, 0, 0.8)), eout(pr(u, 0, 0.6)))
    sp = [(50, 6), (88, 18), (84, 56), (50, 94), (16, 56), (12, 18), (50, 6)]
    pts = [(cx + (x - 50) * 7.4, cy - 10 + (y - 50) * 7.6) for x, y in sp]
    p = einout(pr(t, 82.45, 1.3))
    if p > 0:
        seg = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
        tot = sum(seg) * p
        out = [pts[0]]
        for i, s_ in enumerate(seg):
            if tot >= s_:
                out.append(pts[i + 1]); tot -= s_
            else:
                f = tot / s_
                out.append((pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f))
                break
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lay)
        if p >= 1:
            dl.polygon(pts, fill=(80, 220, 255, int(26 + 10 * math.sin(t * 3))))
        dl.line(out, fill=(120, 235, 255, 255), width=10, joint="curve")
        L.alpha_composite(lay)
    if t > 84.55:
        q = eback(pr(t, 84.6, 0.45))
        paste(L, IC.icon("shield", 170), 790, 1160, max(0.02, q), pr(t, 84.6, 0.2))


def sc_remember(L, t):
    u = t - 86.6
    a = eout(pr(u, 0, 0.6))
    paste(L, rays_img(), 540, 1190, 1, 0.8 * a, rot=u * 7)
    paste(L, glow(460, (40, 130, 255), 2.0, 0.55), 540, 1190)
    paste(L, brain_img(t, 800), 540, 1190 + 10 * math.sin(u * 1.4), 0.9 + 0.1 * eout(pr(u, 0, 1.0)), a)
    if t > 87.0:
        paste(L, text_line("Есіңізде болсын:", FSB, 58, CYAN, None, None, True), 540, 300 + (1 - eout(pr(t, 87.08, 0.4))) * 20, 1, eout(pr(t, 87.08, 0.4)))
    draw_block(L, block("Ми саулығы — өз қолыңызда!", FD, 106, 1000), 540, 370, 112, 88.42, t, 0.22, 0.55)


def sc_final(L, t):
    u = t - 92.05
    cx, cy = 540, 990
    draw_block(L, block("Миыңызды күтіңіз, денсаулығыңызды сақтаңыз!", FD, 86, 1000), 540, 225, 92, 92.5, t, 0.2, 0.55)
    paste(L, glow(420, (30, 110, 255), 2.0, 0.5), cx, cy)
    pos = ring_icons(L, t, cx, cy, 375, 320, u * 12, appear=92.4, gap=0.15)
    ring_pulses(L, t, cx, cy, pos)
    paste(L, brain_img(t, 520), cx, cy + 8 * math.sin(u * 1.3), 0.9 + 0.1 * eout(pr(u, 0, 0.8)), eout(pr(u, 0, 0.6)))
    ring_discs(L, pos)


SCENES = [
    (0.0, 6.55, sc_intro),
    (6.2, 13.15, sc_habits),
    (12.8, 29.45, sc_define),
    (29.1, 32.75, sc_six),
] + [(S["start"], S["end"], (lambda k: (lambda L, t: sc_step(L, t, k)))(k)) for k, S in enumerate(STEPS)] + [
    (78.75, 86.95, sc_concl),
    (86.6, 92.40, sc_remember),
    (92.05, DUR + 1, sc_final),
]
XF = 0.35


def bloom(im):
    sm = im.resize((W // 4, H // 4), Image.BILINEAR)
    a = np.asarray(sm).astype(np.int16)
    a = np.clip((a - 105) * 1.7, 0, 255).astype(np.uint8)
    g = Image.fromarray(a).filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR)
    g = g.point(lambda v: int(v * 0.6))
    return ImageChops.add(im, g)


def draw_captions(im, t):
    for (a, b, txt) in CAPS:
        if a - 0.01 <= t <= b:
            ci = caption_img(txt)
            ain = eout(pr(t, a, 0.2)); aout = 1 - pr(t, b - 0.12, 0.12)
            al = min(ain, aout)
            if al <= 0.01:
                continue
            sc = 0.95 + 0.05 * eback(pr(t, a, 0.3))
            if sc != 1:
                ci = ci.resize((int(ci.width * sc), int(ci.height * sc)), Image.BILINEAR)
            ci = set_alpha(ci, al)
            y = CAP_Y + (1 - ain) * 22
            im.paste(ci, (int(540 - ci.width / 2), int(y - ci.height / 2)), ci)


def frame(t):
    global BG, VIG
    if BG is None:
        BG = make_bg(); VIG = make_vignette()
    im = BG.copy()
    draw_bokeh(im, t)
    for (a, b, fn) in SCENES:
        if a <= t < b:
            env = min(1.0 if a == 0 else einout((t - a) / XF), einout((b - t) / XF))
            L = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            fn(L, t)
            if env < 0.999:
                L.putalpha(L.getchannel("A").point(lambda v: int(v * env)))
            im.alpha_composite(L)
    rgb = im.convert("RGB")
    rgb = ImageChops.multiply(rgb, VIG)
    rgb = bloom(rgb)
    draw_captions(rgb, t)
    fade = min(eout(t / 0.35), 1 - pr(t, DUR - 0.7, 0.7))
    if fade < 0.999:
        rgb = rgb.point(lambda v: int(v * fade))
    return rgb


def render_range(i0, i1, path):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for i in range(i0, i1):
        p.stdin.write(frame(i / FPS).tobytes())
        if (i - i0) % 150 == 0:
            print(f"[{path}] {i - i0}/{i1 - i0}", flush=True)
    p.stdin.close(); p.wait()


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "still":
        out = sys.argv[2]
        for s in sys.argv[3:]:
            t = float(s)
            frame(t).save(os.path.join(out, f"f_{t:06.2f}.png"))
    elif cmd == "range":
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
