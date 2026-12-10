# Scenes 5-6: age 18, the choice, the stage (58.2 - 80 s)
import math, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from fx import *
from figures import person, crowd
from scenes_a import GOLD, WHITE
from scenes_b import PURP, CYAN, label


# ================================================================== S13: thinking at the desk (58.2 - 60.35)
@lru_cache(None)
def desk_bg():
    w, h = 1300, 1920
    im = vgrad(w, h, [(0, (16, 14, 24)), (1, (22, 16, 18))])
    d = ImageDraw.Draw(im)
    L = Lights(w, h, 4)
    # big window with the first light of dawn
    wx0, wy0, wx1, wy1 = 180, 260, 1180, 1250
    sky = vgrad(wx1 - wx0, wy1 - wy0, [(0, (24, 30, 70)), (0.6, (90, 70, 120)), (0.85, (240, 150, 110)), (1, (255, 190, 130))])
    im.paste(sky, (wx0, wy0))
    rnd = random.Random(6)
    x = wx0
    while x < wx1:
        bw, bh = rnd.randint(40, 110), rnd.randint(60, 300)
        d.rectangle([x, wy1 - bh, x + bw, wy1], fill=(36, 28, 44))
        x += bw + rnd.randint(0, 10)
    L.rect([wx0, wy1 - 300, wx1, wy1], (255, 170, 110), 0.3)
    d.rectangle([wx0 - 20, wy0 - 20, wx1 + 20, wy0], fill=(12, 10, 16))
    d.rectangle([wx0 - 20, wy1, wx1 + 20, wy1 + 20], fill=(12, 10, 16))
    for xx in (wx0 - 20, (wx0 + wx1) / 2 - 10, wx1):
        d.rectangle([xx, wy0, xx + 20, wy1], fill=(12, 10, 16))
    # wall with pinned sketches
    for i, (px, py, r) in enumerate(((60, 420, 5), (40, 760, -6), (1200, 400, -4), (1210, 760, 6))):
        sh = Image.new("RGBA", (130, 170), (236, 230, 220, 255))
        sd = ImageDraw.Draw(sh)
        sd.line([(65, 20), (65, 40), (40, 70), (34, 150)], fill=(60, 50, 50), width=3)
        sd.line([(65, 40), (92, 70), (98, 150)], fill=(60, 50, 50), width=3)
        sd.ellipse([55, 8, 75, 28], outline=(60, 50, 50), width=3)
        sh = sh.rotate(r, expand=True, resample=Image.BILINEAR)
        im.paste(sh, (px - sh.width // 2, py), sh)
    return add(im, L.get(blur=10, gain=1.0))


def s_desk(t):
    lt = t - 58.2
    im = desk_bg().copy()
    w, h = im.size
    L = Lights(w, h, 4)
    # desk lamp cone + laptop glow
    L.poly([(1060, 1100), (1100, 1100), (1240, 1400), (780, 1400)], (255, 200, 130), 0.3)
    L.disc(1080, 1100, 60, (255, 220, 160), 1.0)
    L.ell(760, 1290, 120, 90, (150, 200, 255), 0.55)
    im = add(im, L.get(blur=8))
    m, d = new_mask(w, h)
    # chair back, the young man seated (profile), desk with laptop, headphones, mic
    person(d, 470, 1720, 4.6, "adult", "side", "sit", facing=1)
    d.rounded_rectangle([330, 1150, 400, 1520], radius=20, fill=255)
    d.rectangle([380, 1480, 400, 1720], fill=255)
    d.rectangle([600, 1350, 1300, 1385], fill=255)
    d.rectangle([640, 1385, 670, 1920], fill=255)
    d.rectangle([1220, 1385, 1250, 1920], fill=255)
    d.polygon([(700, 1350), (860, 1350), (862, 1340), (700, 1340)], fill=255)
    d.polygon([(712, 1340), (726, 1340), (690, 1180), (676, 1184)], fill=255)  # laptop screen (tilted)
    d.arc([920, 1270, 1040, 1390], 180, 360, fill=255, width=12)
    d.ellipse([906, 1318, 950, 1352], fill=255)
    d.ellipse([1010, 1318, 1054, 1352], fill=255)
    d.rectangle([1080, 1100, 1092, 1350], fill=255)
    d.polygon([(1040, 1080), (1120, 1080), (1100, 1110), (1060, 1110)], fill=255)
    d.ellipse([1050, 1336, 1122, 1352], fill=255)
    im = rim_composite(im, m, body=(10, 8, 12), rim=(255, 196, 140), rim_w=6, light_dir=(1, -0.3), halo=0.5)
    # sketches on the desk (lit by the lamp)
    dd = ImageDraw.Draw(im)
    for i, (sx, r) in enumerate(((1130, -8), (1180, 6))):
        sh = Image.new("RGBA", (110, 22), (240, 226, 200, 255))
        paste_c(im, sh, sx, 1343 - i * 4, rot=r * 0.2)
    return cam(im, lerp(690, 730, lt / 2.2), 990, lerp(1.05, 1.12, ease(lt / 2.2)))


# ================================================================== S14: three paths (60.35 - 66.1)
PATHS = [(230, (190, 110, 255), "МУЗЫКА", 60.55), (540, (255, 196, 90), "СВОЙ БРЕНД", 62.2),
         (850, (110, 220, 255), "ДРУГОЙ ПУТЬ", 63.5)]


def icon(d, kind, cx, cy, col, s=1.0):
    w = max(2, int(9 * s))
    if kind == 0:  # headphones + note
        d.arc([cx - 60 * s, cy - 70 * s, cx + 60 * s, cy + 50 * s], 190, 350, fill=col, width=w)
        for k in (-1, 1):
            d.rounded_rectangle([cx + k * 58 * s - 16 * s, cy - 10 * s, cx + k * 58 * s + 16 * s, cy + 46 * s],
                                radius=int(10 * s), fill=col)
    elif kind == 1:  # hanger
        d.arc([cx - 16 * s, cy - 76 * s, cx + 16 * s, cy - 44 * s], 180, 450, fill=col, width=w)
        d.line([(cx, cy - 44 * s), (cx, cy - 30 * s)], fill=col, width=w)
        d.line([(cx, cy - 30 * s), (cx - 80 * s, cy + 30 * s), (cx + 80 * s, cy + 30 * s), (cx, cy - 30 * s)], fill=col, width=w,
               joint="curve")
    else:  # road to a mountain under a sun
        d.ellipse([cx + 20 * s, cy - 80 * s, cx + 60 * s, cy - 40 * s], outline=col, width=w)
        d.line([(cx - 80 * s, cy + 10 * s), (cx - 30 * s, cy - 50 * s), (cx + 10 * s, cy - 10 * s), (cx + 40 * s, cy - 30 * s),
                (cx + 80 * s, cy + 10 * s)], fill=col, width=w, joint="curve")
        d.line([(cx - 10 * s, cy + 60 * s), (cx + 6 * s, cy + 30 * s), (cx - 4 * s, cy + 14 * s)], fill=col, width=w)


def s_paths(t):
    lt = t - 60.35
    im = vgrad(W, H, [(0, (8, 8, 14)), (0.6, (14, 12, 22)), (0.61, (10, 10, 16)), (1, (6, 6, 10))])
    L = Lights()
    d = ImageDraw.Draw(im)
    ay0, ay1, aw = 560, 1150, 250
    for i, (x, col, lab, ts) in enumerate(PATHS):
        on = eout((t - ts) / 0.5)
        pulse = 1 + 0.08 * math.sin(t * 5 + i) * on
        # arch light
        L.rect([x - aw / 2, ay0 + aw / 2, x + aw / 2, ay1], col, (0.15 + 0.55 * on) * pulse)
        L.disc(x, ay0 + aw / 2, aw / 2, col, (0.15 + 0.55 * on) * pulse)
        L.poly([(x - aw / 2, ay1), (x + aw / 2, ay1), (x + aw * 0.9, H), (x - aw * 0.9, H)], col, 0.05 + 0.22 * on)
        L.rect([x - 20, ay1 + 10, x + 20, ay1 + 600], col, 0.1 + 0.25 * on)
        beams(L, (x, ay0 + 120), [-80, -90, -100], 900, 90, col, 0.12 * on)
    im = add(im, L.get(blur=12, gain=1.0))
    d = ImageDraw.Draw(im)
    for i, (x, col, lab, ts) in enumerate(PATHS):
        on = eout((t - ts) / 0.5)
        oc = mix((60, 60, 70), col, 0.3 + 0.7 * on)
        fill = mix((14, 12, 20), mix(col, (255, 255, 255), 0.4), 0.15 + 0.6 * on)
        d.rounded_rectangle([x - aw / 2, ay0, x + aw / 2, ay1], radius=int(aw / 2), fill=fill, outline=oc, width=6)
        icon(d, i, x, (ay0 + ay1) / 2 - 20, mix((40, 36, 50), (20, 16, 26), on), 1.0)
        lab_im = text_img(lab, font("Montserrat-Black.ttf", 40), mix((110, 110, 120), col, on), spacing=3, shadow=8)
        paste_c(im, lab_im, x, ay0 - 55, scale=min(1.0, 300 / lab_im.width) * lerp(0.9, 1.0, on))
    m, md = new_mask()
    person(md, 540, 1830, 4.3, "adult", "back", "stand")
    im = rim_composite(im, m, body=(8, 8, 12), rim=(230, 210, 255), rim_w=6, light_dir=None, halo=0.6)
    return cam(im, 540, lerp(1000, 940, ease(lt / 5.8)), lerp(1.0, 1.1, ease((t - 64.2) / 1.9)))


# ================================================================== S15: backstage corridor (66.1 - 71.4)
def s_corridor(t):
    lt = t - 66.1
    vx, vy = 540, 860
    im = vgrad(W, H, [(0, (10, 10, 14)), (1, (16, 14, 18))])
    d = ImageDraw.Draw(im)
    # walls / ceiling / floor planes
    dx0, dx1, dy0, dy1 = 440, 640, 640, 1060
    d.polygon([(0, 0), (dx0, dy0), (dx0, dy1), (0, H)], fill=(22, 20, 26))
    d.polygon([(W, 0), (dx1, dy0), (dx1, dy1), (W, H)], fill=(20, 18, 24))
    d.polygon([(0, 0), (W, 0), (dx1, dy0), (dx0, dy0)], fill=(14, 13, 18))
    d.polygon([(0, H), (W, H), (dx1, dy1), (dx0, dy1)], fill=(26, 24, 28))
    bright = 0.55 + 0.45 * ease(lt / 5.3)
    L = Lights()
    d.rectangle([dx0, dy0, dx1, dy1], fill=(255, 246, 225))
    L.rect([dx0, dy0, dx1, dy1], (255, 230, 190), 1.0 * bright)
    L.ell(vx, (dy0 + dy1) / 2, 200, 300, (255, 210, 160), 0.5 * bright)
    beams(L, (vx, dy0 + 40), [80, 90, 100], 1300, 110, (255, 220, 170), 0.12 * bright)
    L.poly([(dx0, dy1), (dx1, dy1), (vx + 520, H), (vx - 520, H)], (255, 220, 170), 0.22 * bright)
    # ceiling strips + wall cases moving toward us (forward motion)
    speed = 0.22
    for i in range(7):
        u = ((i / 7) + lt * speed) % 1.0
        f = u ** 2.2
        y_c = lerp(dy0, -200, f)
        xl, xr = lerp(dx0, -300, f), lerp(dx1, W + 300, f)
        wl = lerp(10, 120, f)
        d.polygon([(lerp(vx - 40, vx - 300, f), y_c), (lerp(vx + 40, vx + 300, f), y_c),
                   (lerp(vx + 40, vx + 300, f), y_c + wl * 0.25), (lerp(vx - 40, vx - 300, f), y_c + wl * 0.25)],
                  fill=(230, 236, 255))
        L.rect([lerp(vx - 40, vx - 300, f), y_c, lerp(vx + 40, vx + 300, f), y_c + wl * 0.25 + 4], (200, 215, 255), 0.6)
        # road cases on the floor sides
        yb = lerp(dy1, H + 300, f)
        for side in (-1, 1):
            x_edge = lerp(dx0 if side < 0 else dx1, -300 if side < 0 else W + 300, f)
            cw, chh = lerp(20, 260, f), lerp(16, 220, f)
            xx = x_edge - side * cw * 0.2
            d.rectangle([min(xx, xx - side * cw), yb - chh, max(xx, xx - side * cw), yb], fill=(30, 28, 34))
            d.rectangle([min(xx, xx - side * cw), yb - chh, max(xx, xx - side * cw), yb - chh + max(2, chh * 0.08)],
                        fill=(90, 86, 96))
    im = add(im, L.get(blur=8, gain=1.0))
    m, md = new_mask()
    person(md, 540, 1760, 4.4, "adult", "back", "walk", t * 7)
    im = rim_composite(im, m, body=(6, 6, 8), rim=(255, 236, 200), rim_w=7, light_dir=None, halo=0.6 + 0.6 * bright)
    sx, sy = math.sin(t * 7) * 4, abs(math.sin(t * 7)) * 6
    return cam(im, W / 2 + sx, H / 2 + sy, lerp(1.0, 1.06, lt / 5.3))


# ================================================================== S16: the stage (71.4 - 77.3)
def s_stage(t):
    lt = t - 71.4
    im = vgrad(W, H, [(0, (6, 4, 14)), (0.55, (20, 12, 34)), (1, (6, 6, 10))])
    L = Lights()
    ramp = ease((t - 73.6) / 3.2)
    # truss & moving-head beams
    for i in range(9):
        x = 60 + i * 120
        a = 90 + 28 * math.sin(t * 0.9 + i * 0.8) * (1 - 0.7 * ramp)
        target = 90 + (540 - x) * 0.05 * ramp
        a = lerp(a, target + math.degrees(math.atan2(1400, 540 - x)) - 90, 0.6 * ramp)
        col = [(255, 235, 200), (190, 130, 255), (255, 200, 120)][i % 3]
        beams(L, (x, 130), [a], 1800, 70, col, 0.16 + 0.12 * ramp)
        L.disc(x, 130, 22, col, 1.0)
    # follow spots from the back of the hall
    for sx, sy in ((170, 820), (540, 700), (910, 820)):
        L.disc(sx, sy, 26 + 22 * ramp, (255, 250, 235), 0.9)
        L.disc(sx, sy, 70 + 40 * ramp, (255, 240, 220), 0.25)
        L.poly([(sx - 8, sy), (sx + 8, sy), (600, 1500), (480, 1500)], (255, 240, 220), 0.1 + 0.16 * ramp)
    # phone lights in the crowd
    m, md = new_mask()
    lights = []
    for row, (y, s, n) in enumerate(((1190, 0.55, 22), (1260, 0.7, 18), (1350, 0.9, 14), (1460, 1.15, 11))):
        lights += crowd(md, y, s, 100 + row, n, t=t, phones=0.45, sway=1.4)
    for (x, y, sc, ph) in lights:
        L.disc(x, y, 9 * sc, (255, 250, 230), 0.9)
        L.disc(x, y, 26 * sc, (255, 240, 210), 0.25)
    im = add(im, L.get(blur=5, gain=1.0))
    im = rim_composite(im, m, body=(8, 6, 14), rim=(170, 130, 255), rim_w=4, light_dir=(0, -1), halo=0.2)
    # stage floor (glossy) in front of the crowd
    d = ImageDraw.Draw(im)
    d.polygon([(0, 1520), (W, 1520), (W, H), (0, H)], fill=(12, 10, 18))
    d.line([(0, 1520), (W, 1520)], fill=(120, 90, 200), width=4)
    L2 = Lights()
    L2.ell(540, 1720, 420, 120, (255, 236, 200), 0.25 + 0.3 * ramp)
    for x in range(40, W, 90):
        L2.disc(x, 1530, 10, (255, 200, 120), 0.8)
    im = add(im, L2.get(blur=6))
    m2, md2 = new_mask()
    k = clamp01(lt / 2.6)
    person(md2, 540, lerp(1900, 1700, eout(k)), lerp(4.6, 4.0, eout(k)), "adult", "back", "walk" if lt < 2.4 else "stand",
           t * 6.5)
    im = rim_composite(im, m2, body=(6, 5, 10), rim=(255, 240, 220), rim_w=7, light_dir=None, halo=0.8 + 0.8 * ramp)
    # white-out at the end
    wo = ease((t - 76.5) / 0.7)
    if wo > 0:
        im = Image.blend(im, Image.new("RGB", (W, H), (255, 250, 240)), wo)
    return cam(im, 540, lerp(1020, 960, ease(lt / 5)), lerp(1.0, 1.1, ease(lt / 5.9)))


# ================================================================== S17: end card (77.3 - 80)
def s_end(t):
    lt = t - 77.3
    im = vgrad(W, H, [(0, (8, 6, 14)), (1, (16, 10, 20))])
    L = Lights()
    bokeh(L, 7, 30, (0, 0, W, H), 20, 70, [(255, 200, 120), (190, 130, 255)], t, drift=(0, -12), tw=1.0, alpha=0.4)
    im = add(im, L.get(blur=8))
    k1 = eout((lt - 0.2) / 0.5)
    t1 = text_img("А ТЫ БЫ", font("Montserrat-Black.ttf", 110), WHITE, spacing=int(lerp(30, 8, k1)), shadow=12)
    paste_c(im, t1, W / 2, 860, alpha=k1)
    k2 = eout((lt - 0.5) / 0.5)
    t2 = text_img("СПРАВИЛСЯ?", font("Montserrat-Black.ttf", 130), GOLD, spacing=int(lerp(30, 6, k2)), shadow=14)
    paste_c(im, t2, W / 2, 1010, alpha=k2, scale=min(1, 1000 / t2.width) * lerp(1.15, 1.0, k2))
    wo = 1 - ease(lt / 0.5)
    if wo > 0:
        im = Image.blend(im, Image.new("RGB", (W, H), (255, 250, 240)), wo)
    bo = ease((t - 79.3) / 0.7)
    if bo > 0:
        im = Image.blend(im, Image.new("RGB", (W, H), (0, 0, 0)), bo)
    return im
