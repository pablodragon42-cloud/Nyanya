# Timeline, transitions, word-timed captions, grading and rendering.
import math, os, random, subprocess, sys
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from fx import *
from scenes_a import (s_hospital, s_records, s_glam, s_phones, s_toyshop, s_jet, s_mansion, s_wardrobe, s_event,
                      s_lenses, GOLD, WHITE)
from scenes_b import s_triptych, s_door, s_studio, s_card15, s_compare, s_street, s_doors, s_window, s_card18
from scenes_c import s_desk, s_paths, s_corridor, s_stage, s_end

FPS = 30
DUR = 80.0

SCENES = [(0.0, s_hospital), (3.4, s_records), (5.95, s_glam), (8.3, s_phones), (13.55, s_toyshop), (16.2, s_jet),
          (18.6, s_mansion), (20.6, s_wardrobe), (22.9, s_event), (24.6, s_lenses), (29.7, s_triptych), (34.9, s_door),
          (37.2, s_studio), (41.75, s_card15), (43.1, s_compare), (45.9, s_street), (50.9, s_doors), (54.5, s_window),
          (56.3, s_card18), (58.2, s_desk), (60.35, s_paths), (66.1, s_corridor), (71.4, s_stage), (77.3, s_end)]

CUTS = {3.4: "fade", 5.95: "flash", 8.3: "fade", 13.55: "fade", 16.2: "whip", 18.6: "fade", 20.6: "fade",
        22.9: "flash", 24.6: "dip", 29.7: "dip", 34.9: "fade", 37.2: "fade", 41.75: "dip", 43.1: "whip", 45.9: "fade",
        50.9: "fade", 54.5: "dip", 56.3: "fade", 58.2: "fade", 60.35: "fade", 66.1: "dip", 71.4: "flash", 77.3: "cut"}

NO_CAP = [(0.0, 3.3), (41.7, 43.1), (56.25, 58.25), (77.0, 99)]
CAP_Y = 1450

# ------------------------------------------------------------------ captions
def load_words():
    ws = []
    for ln in open(os.path.join(HERE, "words.txt"), encoding="utf-8"):
        a, b, w_ = ln.strip().split(" ", 2)
        ws.append([float(a), float(b), w_.strip()])
    return ws


def make_chunks():
    ws = load_words()
    out, cur = [], []
    for i, w_ in enumerate(ws):
        cur.append(w_)
        end_punct = w_[2][-1] in ",.?!:"
        nxt_gap = ws[i + 1][0] - w_[1] if i + 1 < len(ws) else 9
        text_len = sum(len(x[2]) + 1 for x in cur)
        nxt_len = len(ws[i + 1][2]) if i + 1 < len(ws) else 0
        weak = len(w_[2]) <= 2 and not end_punct and nxt_gap <= 0.3 and len(cur) < 4
        if not weak and (end_punct or len(cur) >= 3 or text_len + nxt_len > 17 or nxt_gap > 0.3):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    res = []
    for i, c in enumerate(out):
        st = c[0][0] - 0.05
        en = min(c[-1][1] + 0.3, out[i + 1][0][0] - 0.05) if i + 1 < len(out) else c[-1][1] + 0.5
        res.append((st, en, c))
    return res


CHUNKS = make_chunks()


@lru_cache(maxsize=32)
def cap_img(ci, active):
    st, en, c = CHUNKS[ci]
    f = font("Montserrat-Black.ttf", 84)
    words = [w_[2].upper().rstrip(",.:") if w_[2][-1] in ",.:" else w_[2].upper() for w_ in c]
    space = 24
    widths = [f.getlength(w_) for w_ in words]
    tw = sum(widths) + space * (len(words) - 1)
    im = Image.new("RGBA", (int(tw) + 80, 170), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, sd = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = 40
    for i, w_ in enumerate(words):
        sd.text((x + 4, 38), w_, font=f, fill=(0, 0, 0, 210), stroke_width=10, stroke_fill=(0, 0, 0, 210))
        x += widths[i] + space
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
    x = 40
    for i, w_ in enumerate(words):
        col = GOLD if i == active else WHITE
        d.text((x, 30), w_, font=f, fill=col, stroke_width=7, stroke_fill=(10, 8, 12))
        x += widths[i] + space
    return im


def draw_captions(im, t):
    for a, b in NO_CAP:
        if a <= t < b:
            return im
    for ci, (st, en, c) in enumerate(CHUNKS):
        if st <= t < en:
            act = -1
            for i, w_ in enumerate(c):
                if t >= w_[0] - 0.03:
                    act = i
            ci_im = cap_img(ci, act)
            k = eout((t - st) / 0.12)
            sc = lerp(0.82, 1.0, k) * min(1.0, 1010 / ci_im.width)
            y = 1610 if 29.6 <= t < 34.95 else CAP_Y
            paste_c(im, ci_im, W / 2, y, scale=sc, alpha=clamp01(k * 1.5))
    return im


# ------------------------------------------------------------------ grading
_rng = np.random.default_rng(1)
GRAIN = [_rng.normal(0, 6.5, (H // 2, W // 2)).astype(np.float32) for _ in range(8)]
_yy, _xx = np.mgrid[0:H, 0:W]
VIG = (1 - 0.42 * (((_xx - W / 2) / (W / 2)) ** 2 * 0.8 + ((_yy - H / 2) / (H / 1.7)) ** 2)).clip(0.4, 1).astype(np.float32)[..., None]
del _yy, _xx


def grade(im, fi):
    a = np.asarray(im, np.float32)
    # bloom
    small = im.resize((W // 6, H // 6), Image.BILINEAR)
    s = np.asarray(small, np.float32)
    lum = s.mean(2, keepdims=True)
    s = s * np.clip((lum - 150) / 105, 0, 1)
    b = Image.fromarray(s.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR)
    a = a + np.asarray(b, np.float32) * 0.55
    # teal shadows / warm highlights
    l = a.mean(2, keepdims=True) / 255.0
    a = a + (1 - l) ** 3 * np.array([-2, 6, 12], np.float32) + l ** 2 * np.array([8, 3, -6], np.float32)
    a = a * VIG
    g = GRAIN[fi % len(GRAIN)]
    a = a + np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# ------------------------------------------------------------------ timeline
def scene_index(t):
    idx = 0
    for i, (st, f) in enumerate(SCENES):
        if t >= st:
            idx = i
    return idx


def render_scene(i, t):
    return SCENES[i][1](t).convert("RGB")


def whip(im, amt, axis=1):
    a = np.asarray(im).astype(np.float32)
    acc = np.zeros_like(a)
    n = 8
    for k in range(n):
        acc += np.roll(a, int((k - n / 2) * 26 * amt), axis=axis)
    return Image.fromarray((acc / n).astype(np.uint8))


def frame_at(t, fi):
    i = scene_index(t)
    im = None
    # transitions around each cut
    for c, kind in CUTS.items():
        dt = t - c
        j = scene_index(c)
        if kind == "fade" and -0.22 <= dt < 0.22:
            a = render_scene(j - 1, t)
            b = render_scene(j, t)
            im = Image.blend(a, b, ease((dt + 0.22) / 0.44))
        elif kind == "dip" and -0.25 <= dt < 0.25:
            im = render_scene(i, t)
            k = abs(dt) / 0.25
            im = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), im, ease(k))
        elif kind == "flash" and 0 <= dt < 0.28:
            im = render_scene(i, t)
            im = Image.blend(im, Image.new("RGB", (W, H), (255, 252, 245)), 0.9 * (1 - eout(dt / 0.28)))
        elif kind == "whip" and -0.14 <= dt < 0.14:
            im = whip(render_scene(i, t), 1 - abs(dt) / 0.14)
    if im is None:
        im = render_scene(i, t)
    im = draw_captions(im, t)
    return grade(im, fi)


def render_range(i0, i1, path):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for fi in range(i0, i1):
        p.stdin.write(frame_at(fi / FPS, fi).tobytes())
    p.stdin.close()
    p.wait()


if __name__ == "__main__":
    if sys.argv[1] == "still":
        outdir = sys.argv[2]
        os.makedirs(outdir, exist_ok=True)
        for ts in sys.argv[3:]:
            t = float(ts)
            frame_at(t, int(t * FPS)).save(os.path.join(outdir, f"f_{t:05.2f}.png"))
    else:
        i0, i1, path = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        render_range(i0, i1, path)
