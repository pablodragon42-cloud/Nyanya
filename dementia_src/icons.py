"""Glossy vector icons drawn with PIL (100-unit design box, supersampled)."""
import math
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SS = 4  # supersampling


class P:
    """Painter: every shape is filled with a vertical gradient through a mask."""

    def __init__(self, size):
        self.size = size
        self.S = size * SS
        self.k = self.S / 100.0
        self.im = Image.new("RGBA", (self.S, self.S), (0, 0, 0, 0))

    def _xy(self, pts):
        return [(x * self.k, y * self.k) for x, y in pts]

    def _box(self, b):
        return [b[0] * self.k, b[1] * self.k, b[2] * self.k, b[3] * self.k]

    def _fill(self, mask, c1, c2):
        bb = mask.getbbox()
        if not bb:
            return
        h = bb[3] - bb[1]
        g = Image.new("RGBA", (1, 256))
        for i in range(256):
            t = i / 255
            g.putpixel((0, i), tuple(int(c1[j] + (c2[j] - c1[j]) * t) for j in range(3)) + (c1[3] if len(c1) > 3 else 255,))
        g = g.resize((bb[2] - bb[0], h), Image.BILINEAR)
        layer = Image.new("RGBA", self.im.size, (0, 0, 0, 0))
        layer.paste(g, bb[:2])
        a = Image.new("L", self.im.size, 0)
        a.paste(mask.crop(bb), bb[:2])
        la = layer.getchannel("A")
        from PIL import ImageChops
        layer.putalpha(ImageChops.multiply(la, a))
        self.im.alpha_composite(layer)

    def mask(self):
        return Image.new("L", self.im.size, 0)

    def ellipse(self, b, c1, c2=None, sub=()):
        m = self.mask(); d = ImageDraw.Draw(m)
        d.ellipse(self._box(b), fill=255)
        for s in sub:
            d.ellipse(self._box(s), fill=0)
        self._fill(m, c1, c2 or c1)

    def poly(self, pts, c1, c2=None):
        m = self.mask(); ImageDraw.Draw(m).polygon(self._xy(pts), fill=255)
        self._fill(m, c1, c2 or c1)

    def rrect(self, b, r, c1, c2=None):
        m = self.mask(); ImageDraw.Draw(m).rounded_rectangle(self._box(b), r * self.k, fill=255)
        self._fill(m, c1, c2 or c1)

    def line(self, pts, w, c):
        m = self.mask(); d = ImageDraw.Draw(m)
        xy = self._xy(pts)
        d.line(xy, fill=255, width=int(w * self.k), joint="curve")
        r = w * self.k / 2
        for x, y in (xy[0], xy[-1]):
            d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        self._fill(m, c, c)

    def arc(self, b, a0, a1, w, c):
        m = self.mask(); ImageDraw.Draw(m).arc(self._box(b), a0, a1, fill=255, width=int(w * self.k))
        self._fill(m, c, c)

    def text(self, xy, s, size, c, font="Inter-Black.otf"):
        f = ImageFont.truetype("/usr/share/fonts/opentype/inter/" + font, int(size * self.k))
        m = self.mask(); d = ImageDraw.Draw(m)
        d.text((xy[0] * self.k, xy[1] * self.k), s, font=f, fill=255, anchor="mm")
        self._fill(m, c, c)

    def gloss(self, b, a=80):
        m = self.mask(); ImageDraw.Draw(m).ellipse(self._box(b), fill=a)
        m = m.filter(ImageFilter.GaussianBlur(2 * self.k))
        self._fill(m, (255, 255, 255, 255), (255, 255, 255, 255))

    def out(self):
        im = self.im.resize((self.size, self.size), Image.LANCZOS)
        # soft drop shadow
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        a = im.getchannel("A").filter(ImageFilter.GaussianBlur(self.size * 0.03))
        sh.putalpha(a.point(lambda v: int(v * 0.45)))
        base = Image.new("RGBA", im.size, (0, 0, 0, 0))
        base.alpha_composite(sh, (int(self.size * 0.015), int(self.size * 0.03)))
        base.alpha_composite(im)
        return base


def star_pts(cx, cy, r1, r2, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = math.radians(rot + i * 180 / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


# ------------------------------------------------------------------ icons
def apple(p):
    p.ellipse((22, 30, 60, 86), (255, 110, 110), (190, 25, 55))
    p.ellipse((40, 30, 78, 86), (255, 110, 110), (190, 25, 55))
    p.line([(50, 32), (53, 14)], 4.5, (120, 75, 40))
    p.poly([(54, 24), (60, 12), (76, 9), (71, 21), (58, 27)], (140, 230, 100), (50, 150, 60))
    p.gloss((28, 38, 42, 58), 110)


def broccoli(p):
    p.poly([(43, 56), (57, 56), (63, 92), (37, 92)], (190, 240, 140), (100, 175, 70))
    for (cx, cy, r) in [(30, 48, 15), (70, 48, 15), (50, 34, 18), (40, 58, 13), (60, 58, 13), (50, 52, 14)]:
        p.ellipse((cx - r, cy - r, cx + r, cy + r), (110, 210, 100), (25, 120, 55))
    p.gloss((36, 20, 52, 34), 90)


def fish(p):
    p.poly([(70, 52), (93, 33), (88, 52), (93, 72)], (110, 200, 255), (40, 100, 190))
    p.poly([(38, 36), (52, 22), (62, 38)], (110, 200, 255), (40, 100, 190))
    p.ellipse((12, 33, 78, 71), (150, 220, 255), (35, 95, 180))
    p.arc((26, 38, 42, 66), -60, 60, 2.5, (25, 70, 140))
    p.ellipse((20, 44, 30, 54), (255, 255, 255))
    p.ellipse((22.5, 46.5, 27.5, 51.5), (15, 25, 45))
    p.gloss((30, 37, 62, 48), 90)


def walnut(p):
    p.ellipse((22, 18, 78, 86), (225, 170, 110), (140, 85, 40))
    p.line([(50, 20), (50, 84)], 3, (110, 65, 30))
    for y in (32, 46, 60, 72):
        p.arc((26, y - 8, 48, y + 8), 200, 340, 2.2, (125, 75, 35))
        p.arc((52, y - 8, 74, y + 8), 200, 340, 2.2, (125, 75, 35))
    p.gloss((30, 24, 46, 42), 100)


def runner_pose(phase):
    """Return limb polylines for a running figure in the 100-box."""
    s = math.sin(phase); c = math.cos(phase)
    hip = (50, 56 + 1.5 * abs(c))
    sh = (54, 30 + 1.5 * abs(c))
    head = (58, 19 + 1.5 * abs(c))

    def limb(o, a1, l1, a2, l2):
        k = (o[0] + l1 * math.sin(a1), o[1] + l1 * math.cos(a1))
        e = (k[0] + l2 * math.sin(a2), k[1] + l2 * math.cos(a2))
        return [o, k, e]

    legs = [limb(hip, 0.75 * s, 19, 0.75 * s - 0.9 * max(0, -s) - 0.3, 19),
            limb(hip, -0.75 * s, 19, -0.75 * s - 0.9 * max(0, s) - 0.3, 19)]
    arms = [limb(sh, -0.9 * s, 14, -0.9 * s + 1.6, 13),
            limb(sh, 0.9 * s, 14, 0.9 * s + 1.6, 13)]
    return head, sh, hip, legs, arms


def runner(p, phase=0.9, col=(235, 250, 255), col2=(120, 210, 255)):
    head, sh, hip, legs, arms = runner_pose(phase)
    back = (60, 130, 190)
    p.line(arms[1], 7, back); p.line(legs[1], 8, back)
    p.line([hip, sh], 10, col2)
    p.line(legs[0], 8, col); p.line(arms[0], 7, col)
    p.ellipse((head[0] - 7.5, head[1] - 7.5, head[0] + 7.5, head[1] + 7.5), col, col2)


def dumbbell(p):
    p.rrect((24, 46, 76, 54), 3, (210, 220, 235), (140, 150, 170))
    for x in (12, 74):
        p.rrect((x, 30, x + 14, 70), 5, (110, 200, 255), (30, 90, 180))
    for x in (24, 66):
        p.rrect((x, 36, x + 10, 64), 4, (90, 170, 240), (25, 75, 160))
    p.gloss((14, 32, 22, 46), 90); p.gloss((76, 32, 84, 46), 90)


def heart(p, ecg=True):
    p.ellipse((14, 20, 52, 58), (255, 120, 130), (200, 30, 60))
    p.ellipse((48, 20, 86, 58), (255, 120, 130), (200, 30, 60))
    p.poly([(16, 46), (84, 46), (50, 86)], (235, 70, 90), (190, 25, 55))
    p.gloss((22, 26, 38, 42), 110)
    if ecg:
        p.line([(18, 52), (36, 52), (42, 40), (49, 64), (56, 34), (62, 52), (82, 52)], 4, (255, 255, 255))


def book(p):
    p.poly([(10, 30), (48, 36), (48, 86), (10, 80)], (90, 160, 255), (40, 90, 200))
    p.poly([(90, 30), (52, 36), (52, 86), (90, 80)], (90, 160, 255), (40, 90, 200))
    p.poly([(14, 26), (49, 32), (49, 80), (14, 74)], (255, 255, 255), (220, 228, 240))
    p.poly([(86, 26), (51, 32), (51, 80), (86, 74)], (255, 255, 255), (220, 228, 240))
    for i in range(5):
        y = 40 + i * 7
        p.line([(19, y - 3), (44, y + 1)], 1.8, (150, 165, 190))
        p.line([(56, y + 1), (81, y - 3)], 1.8, (150, 165, 190))


def knight(p):
    p.rrect((24, 80, 76, 92), 4, (70, 85, 120), (25, 32, 55))
    p.rrect((30, 72, 70, 81), 3, (80, 95, 130), (30, 38, 62))
    p.poly([(32, 73), (35, 58), (44, 47), (36, 45), (25, 49), (20, 41), (29, 29), (41, 18), (47, 8),
            (52, 17), (63, 21), (71, 34), (73, 52), (69, 73)], (95, 110, 150), (25, 32, 55))
    p.ellipse((40, 26, 46, 32), (230, 240, 255))
    p.gloss((44, 16, 58, 34), 90)


def lang(p):
    p.rrect((10, 16, 90, 70), 14, (120, 220, 200), (25, 150, 140))
    p.poly([(26, 66), (24, 86), (44, 68)], (40, 160, 150), (25, 150, 140))
    p.text((50, 43), "Aa", 30, (255, 255, 255))
    p.gloss((16, 19, 60, 32), 80)


def puzzle(p):
    m = p.mask(); d = ImageDraw.Draw(m)
    d.rounded_rectangle(p._box((22, 30, 74, 82)), 5 * p.k, fill=255)
    d.ellipse(p._box((39, 15, 57, 33)), fill=255)
    d.ellipse(p._box((67, 47, 85, 65)), fill=255)
    d.ellipse(p._box((14, 47, 32, 65)), fill=0)
    p._fill(m, (255, 205, 90), (235, 125, 30))
    p.gloss((28, 34, 46, 50), 100)


def moon(p):
    p.ellipse((14, 14, 82, 82), (255, 235, 150), (245, 170, 60), sub=[(32, 4, 100, 72)])
    for (x, y, r) in [(72, 64, 7), (84, 40, 4.5), (60, 82, 3.5)]:
        p.poly(star_pts(x, y, r, r * 0.42), (255, 250, 210), (255, 220, 120))


def clock(p):
    p.ellipse((12, 12, 88, 88), (120, 190, 255), (40, 90, 200))
    p.ellipse((19, 19, 81, 81), (255, 255, 255), (215, 225, 240))
    for i in range(12):
        a = math.radians(i * 30)
        r1, r2 = 26, 29 if i % 3 else 24
        p.line([(50 + r1 * math.sin(a), 50 - r1 * math.cos(a)), (50 + r2 * math.sin(a), 50 - r2 * math.cos(a))], 2, (60, 80, 120))
    p.line([(50, 50), (50, 30)], 4, (30, 45, 80))
    p.line([(50, 50), (64, 58)], 4, (30, 45, 80))
    p.ellipse((47, 47, 53, 53), (240, 80, 90))


def bed(p):
    p.rrect((10, 40, 18, 82), 3, (130, 150, 190), (70, 85, 120))
    p.rrect((82, 54, 90, 82), 3, (130, 150, 190), (70, 85, 120))
    p.rrect((14, 58, 86, 72), 4, (255, 255, 255), (210, 220, 235))
    p.rrect((18, 47, 40, 59), 6, (255, 255, 255), (220, 228, 240))
    p.rrect((36, 52, 86, 66), 6, (120, 170, 255), (60, 100, 210))
    p.text((70, 30), "Z", 16, (170, 220, 255))
    p.text((82, 20), "z", 11, (170, 220, 255))


def person(p, cx, cy, s, c1, c2):
    p.ellipse((cx - 9 * s, cy - 30 * s, cx + 9 * s, cy - 12 * s), c1, c2)
    p.poly([(cx - 17 * s, cy + 20 * s), (cx - 15 * s, cy - 2 * s), (cx - 6 * s, cy - 9 * s), (cx + 6 * s, cy - 9 * s),
            (cx + 15 * s, cy - 2 * s), (cx + 17 * s, cy + 20 * s)], c1, c2)


def people(p):
    person(p, 28, 62, 0.9, (150, 200, 255), (60, 110, 210))
    person(p, 72, 62, 0.9, (130, 230, 200), (30, 150, 140))
    person(p, 50, 68, 1.1, (255, 200, 120), (230, 120, 50))


def bubble(p, dots=3):
    p.rrect((10, 18, 90, 68), 16, (140, 200, 255), (60, 110, 220))
    p.poly([(60, 64), (74, 86), (74, 64)], (70, 120, 225), (60, 110, 220))
    for i in range(dots):
        x = 32 + i * 18
        p.ellipse((x - 5, 38, x + 5, 48), (255, 255, 255))
    p.gloss((16, 21, 60, 33), 80)


def friends(p):
    person(p, 34, 66, 1.0, (130, 230, 200), (30, 150, 140))
    person(p, 66, 66, 1.0, (150, 200, 255), (60, 110, 210))
    p.poly(star_pts(50, 22, 1, 1, 4), (255, 255, 255))
    p.ellipse((40, 14, 50, 24), (255, 120, 140), (220, 50, 80))
    p.ellipse((48, 14, 58, 24), (255, 120, 140), (220, 50, 80))
    p.poly([(41, 21), (57, 21), (49, 31)], (230, 70, 95), (220, 50, 80))


def gauge(p, val=0.42):
    p.ellipse((8, 14, 92, 98), (60, 80, 120), (25, 35, 60))
    cols = [(60, 210, 120), (150, 220, 80), (255, 200, 60), (255, 130, 60), (240, 60, 70)]
    for i, c in enumerate(cols):
        p.arc((18, 24, 82, 88), 180 + i * 36 + 2, 180 + (i + 1) * 36 - 2, 7, c)
    a = math.radians(180 + 180 * val)
    p.line([(50, 56), (50 + 25 * math.cos(a), 56 + 25 * math.sin(a))], 4, (255, 255, 255))
    p.ellipse((45, 51, 55, 61), (255, 255, 255), (200, 210, 230))
    p.text((50, 78), "mmHg", 9, (200, 215, 240), "Inter-Bold.otf")


def drop(p):
    p.ellipse((22, 38, 78, 92), (255, 110, 120), (190, 20, 50))
    p.poly([(25, 56), (50, 8), (75, 56)], (255, 110, 120), (225, 60, 80))
    p.gloss((32, 46, 44, 66), 120)
    p.rrect((40, 60, 60, 80), 3, (255, 255, 255, 255), (235, 240, 250, 255))
    p.line([(44, 66), (56, 66)], 1.6, (200, 60, 80))
    p.line([(44, 72), (56, 72)], 1.6, (200, 60, 80))


def tube(p):
    p.rrect((36, 8, 64, 92), 13, (220, 235, 255), (170, 190, 220))
    p.rrect((40, 44, 60, 88), 10, (255, 210, 90), (240, 140, 40))
    for (x, y, r) in [(46, 56, 3), (54, 66, 2.4), (48, 76, 2)]:
        p.ellipse((x - r, y - r, x + r, y + r), (255, 245, 200))
    p.rrect((32, 6, 68, 14), 3, (110, 160, 230), (60, 100, 190))
    p.gloss((38, 16, 46, 40), 120)


def bulb(p):
    p.ellipse((22, 10, 78, 66), (255, 240, 160), (250, 190, 60))
    p.poly([(34, 56), (66, 56), (60, 72), (40, 72)], (250, 210, 90), (240, 170, 50))
    p.rrect((38, 70, 62, 80), 3, (190, 200, 215), (120, 130, 150))
    p.rrect((41, 80, 59, 88), 3, (170, 180, 200), (100, 110, 130))
    p.line([(44, 56), (44, 40), (50, 34), (56, 40), (56, 56)], 2.5, (230, 140, 40))
    p.gloss((30, 16, 48, 36), 120)


def checklist(p):
    p.rrect((18, 10, 82, 92), 8, (255, 255, 255), (215, 225, 240))
    p.rrect((36, 4, 64, 16), 4, (110, 160, 230), (60, 100, 190))
    for i in range(3):
        y = 34 + i * 20
        p.line([(28, y), (33, y + 5), (42, y - 5)], 3.5, (40, 190, 130))
        p.line([(50, y), (72, y)], 3.5, (160, 175, 200))


def shield(p):
    p.poly([(50, 6), (88, 18), (84, 56), (50, 94), (16, 56), (12, 18)], (90, 230, 200), (20, 140, 160))
    p.poly([(50, 14), (80, 24), (77, 54), (50, 85), (23, 54), (20, 24)], (40, 170, 190), (20, 100, 140))
    p.line([(32, 50), (45, 63), (69, 36)], 8, (255, 255, 255))


def plate(p):
    p.ellipse((6, 16, 94, 84), (255, 255, 255), (205, 215, 230))
    p.ellipse((18, 26, 82, 74), (235, 240, 248), (250, 252, 255))


ICONS = dict(apple=apple, broccoli=broccoli, fish=fish, walnut=walnut, runner=runner, dumbbell=dumbbell,
             heart=heart, book=book, knight=knight, lang=lang, puzzle=puzzle, moon=moon, clock=clock, bed=bed,
             people=people, bubble=bubble, friends=friends, gauge=gauge, drop=drop, tube=tube, bulb=bulb,
             checklist=checklist, shield=shield, plate=plate)


@lru_cache(None)
def icon(name, size):
    p = P(size)
    ICONS[name](p)
    return p.out()


def runner_frame(phase, size):
    p = P(size)
    runner(p, phase)
    return p.out()


def gauge_frame(val, size):
    p = P(size)
    gauge(p, val)
    return p.out()


if __name__ == "__main__":
    import sys
    names = list(ICONS)
    sheet = Image.new("RGBA", (6 * 180, ((len(names) + 5) // 6) * 180), (8, 20, 45, 255))
    for i, n in enumerate(names):
        sheet.alpha_composite(icon(n, 160), ((i % 6) * 180 + 10, (i // 6) * 180 + 10))
    sheet.convert("RGB").save(sys.argv[1])
