# Cinematic illustration toolkit: gradients, glows, rim-lit silhouettes, text.
import math, os, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920


@lru_cache(None)
def font(name, size):
    return ImageFont.truetype(os.path.join(HERE, "fonts", name), size)


def ease(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def eout(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 3


def ein(x):
    x = min(1.0, max(0.0, x)); return x ** 3


def lerp(a, b, t):
    return a + (b - a) * t


def clamp01(x):
    return min(1.0, max(0.0, x))


def mix(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


# ------------------------------------------------------------------ gradients
def vgrad(w, h, stops):
    """stops: list of (pos 0..1, (r,g,b))."""
    ys = np.linspace(0, 1, h, dtype=np.float32)
    pos = np.array([s[0] for s in stops], np.float32)
    col = np.array([s[1] for s in stops], np.float32)
    rows = np.stack([np.interp(ys, pos, col[:, i]) for i in range(3)], 1)
    arr = np.repeat(rows[:, None, :], w, 1)
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))


def radial_arr(w, h, cx, cy, rx, ry=None, power=2.0):
    ry = ry or rx
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    return np.clip(1 - d, 0, 1) ** power


def to_arr(im):
    return np.asarray(im.convert("RGB"), np.float32)


def to_im(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def add(im, light):
    """Additive blend of a float light array onto a PIL RGB image."""
    return to_im(to_arr(im) + light)


def screen(im, light):
    a = to_arr(im) / 255.0
    b = np.clip(light, 0, 255) / 255.0
    return to_im((1 - (1 - a) * (1 - b)) * 255)


# ------------------------------------------------------------------ light canvas (low-res, blurred, added)
class Lights:
    """Draw glows at 1/k resolution, blur, upscale, then add to the frame."""

    def __init__(self, w=W, h=H, k=4):
        self.w, self.h, self.k = w, h, k
        self.im = Image.new("RGB", (w // k, h // k), (0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def disc(self, x, y, r, col, a=1.0):
        k = self.k
        c = tuple(int(v * a) for v in col)
        self.d.ellipse([(x - r) / k, (y - r) / k, (x + r) / k, (y + r) / k], fill=c)

    def ell(self, x, y, rx, ry, col, a=1.0):
        k = self.k
        c = tuple(int(v * a) for v in col)
        self.d.ellipse([(x - rx) / k, (y - ry) / k, (x + rx) / k, (y + ry) / k], fill=c)

    def poly(self, pts, col, a=1.0):
        k = self.k
        c = tuple(int(v * a) for v in col)
        self.d.polygon([(x / k, y / k) for x, y in pts], fill=c)

    def rect(self, box, col, a=1.0):
        k = self.k
        c = tuple(int(v * a) for v in col)
        self.d.rectangle([box[0] / k, box[1] / k, box[2] / k, box[3] / k], fill=c)

    def line(self, pts, col, w, a=1.0):
        k = self.k
        c = tuple(int(v * a) for v in col)
        self.d.line([(x / k, y / k) for x, y in pts], fill=c, width=max(1, int(w / k)))

    def get(self, blur=6, gain=1.0):
        im = self.im.filter(ImageFilter.GaussianBlur(blur)) if blur else self.im
        return np.asarray(im.resize((self.w, self.h), Image.BILINEAR), np.float32) * gain


def flash_star(L, x, y, r, a, col=(255, 250, 235)):
    """Camera flash: hot core + wide halo + horizontal streak."""
    if a <= 0:
        return
    L.disc(x, y, r * 2.6, col, 0.35 * a)
    L.disc(x, y, r * 1.1, col, 0.9 * a)
    L.ell(x, y, r * 7, r * 0.35, col, 0.6 * a)
    L.ell(x, y, r * 0.3, r * 3.0, col, 0.35 * a)


def bokeh(L, seed, n, box, rmin, rmax, cols, t=0.0, drift=(0, 0), tw=0.0, alpha=1.0):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    for i in range(n):
        x = rnd.uniform(x0, x1) + drift[0] * t
        y = rnd.uniform(y0, y1) + drift[1] * t
        w_ = x1 - x0
        x = x0 + (x - x0) % w_
        r = rnd.uniform(rmin, rmax)
        c = rnd.choice(cols)
        a = alpha * rnd.uniform(0.35, 1.0)
        if tw:
            a *= 0.65 + 0.35 * math.sin(t * tw * rnd.uniform(0.5, 1.5) + i)
        L.disc(x, y, r, c, a)


def beams(L, origin, angles, length, width, col, a=1.0):
    ox, oy = origin
    for ang in angles:
        rad = math.radians(ang)
        dx, dy = math.cos(rad), math.sin(rad)
        px, py = -dy, dx
        ex, ey = ox + dx * length, oy + dy * length
        L.poly([(ox - px * width * 0.08, oy - py * width * 0.08), (ox + px * width * 0.08, oy + py * width * 0.08),
                (ex + px * width, ey + py * width), (ex - px * width, ey - py * width)], col, a)


# ------------------------------------------------------------------ silhouettes with rim light
def soft_mask(mask, blur):
    return mask.filter(ImageFilter.GaussianBlur(blur)) if blur else mask


def rim_composite(base, mask, body=(10, 10, 16), rim=(255, 200, 140), rim_w=6, light_dir=None,
                  rim_gain=1.0, halo=0.0, halo_blur=18, body_alpha=1.0):
    """Paste a silhouette (L mask, same size as base) with a rim light.
    light_dir=(dx,dy) for a one-sided key rim; None = backlight all around."""
    m = np.asarray(mask, np.float32) / 255.0
    if light_dir is None:
        er = np.asarray(mask.filter(ImageFilter.MinFilter(rim_w | 1)), np.float32) / 255.0
        r = np.clip(m - er, 0, 1)
    else:
        dx, dy = light_dir
        n = math.hypot(dx, dy) or 1
        sx, sy = int(round(dx / n * rim_w)), int(round(dy / n * rim_w))
        sh = np.roll(np.roll(m, -sy, 0), -sx, 1)
        r = np.clip(m - sh, 0, 1)
    r_im = Image.fromarray((r * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    r = np.asarray(r_im, np.float32)[..., None] / 255.0
    a = to_arr(base)
    mm = (m * body_alpha)[..., None]
    a = a * (1 - mm) + np.array(body, np.float32) * mm
    a = a + r * np.array(rim, np.float32) * rim_gain
    if halo:
        hm = np.asarray(Image.fromarray((r[..., 0] * 255).astype(np.uint8)).resize(
            (mask.width // 4, mask.height // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(halo_blur / 4)).resize(
            mask.size, Image.BILINEAR), np.float32)[..., None] / 255.0
        a = a + hm * np.array(rim, np.float32) * halo
    return to_im(a)


def new_mask(w=W, h=H):
    m = Image.new("L", (w, h), 0)
    return m, ImageDraw.Draw(m)


# ------------------------------------------------------------------ text
def text_img(txt, f, fill, stroke=0, sfill=(0, 0, 0), spacing=0, shadow=0):
    bb = f.getbbox(txt, stroke_width=stroke)
    pad = 8 + shadow * 2
    tw = bb[2] - bb[0] + spacing * max(0, len(txt) - 1)
    im = Image.new("RGBA", (int(tw) + pad * 2, bb[3] - bb[1] + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    def put(dd, off, col, sc):
        x = pad - bb[0] + off
        if spacing:
            for ch in txt:
                dd.text((x, pad - bb[1] + off), ch, font=f, fill=col, stroke_width=stroke, stroke_fill=sc)
                x += f.getlength(ch) + spacing
        else:
            dd.text((x, pad - bb[1] + off), txt, font=f, fill=col, stroke_width=stroke, stroke_fill=sc)

    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        put(ImageDraw.Draw(sh), shadow // 2, (0, 0, 0, 200), (0, 0, 0, 200))
        sh = sh.filter(ImageFilter.GaussianBlur(shadow))
        im.alpha_composite(sh)
    put(d, 0, fill, sfill)
    return im


def paste_c(dst, im, cx, cy, scale=1.0, alpha=1.0, rot=0):
    if scale != 1.0:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    if rot:
        im = im.rotate(rot, expand=True, resample=Image.BILINEAR)
    if alpha < 1.0:
        a = im.getchannel("A").point(lambda v: int(v * alpha))
        im = im.copy(); im.putalpha(a)
    dst.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)


def cam(img, cx, cy, zoom, rot=0.0, out=(W, H)):
    """View of img centred at (cx,cy); zoom = output px per source px."""
    ow, oh = out
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    a = c / zoom; b = s / zoom; d_ = -s / zoom; e = c / zoom
    x0 = cx - (a * ow / 2 + b * oh / 2)
    y0 = cy - (d_ * ow / 2 + e * oh / 2)
    return img.transform(out, Image.AFFINE, (a, b, x0, d_, e, y0), resample=Image.BILINEAR)


def haze(w, h, seed, scale=6, col=(255, 255, 255)):
    """Soft cloudy noise layer (float array 0..1)."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), np.float32)
    for k, amp in ((48, 1.0), (16, 0.5), (6, 0.25)):
        sw, sh = max(2, w // (k * scale // 6)), max(2, h // (k * scale // 6))
        n = Image.fromarray((rng.random((sh, sw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += np.asarray(n, np.float32) / 255.0 * amp
    acc /= 1.75
    return np.clip((acc - 0.35) * 1.8, 0, 1)
