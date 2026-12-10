"""Procedural, dynamically-lit "3D" brain (side view) built from a height field."""
import math
import numpy as np
from PIL import Image

BW, BH = 1000, 820


def _noise(shape, cells, seed):
    rng = np.random.default_rng(seed)
    g = rng.random((cells[1], cells[0])).astype(np.float32)
    im = Image.fromarray(g, mode="F").resize((shape[1], shape[0]), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32)


def _fbm(shape, seed, base=(6, 5), octaves=4):
    out = np.zeros(shape, np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        c = (base[0] * 2 ** o, base[1] * 2 ** o)
        out += amp * _noise(shape, c, seed + o * 17)
        tot += amp
        amp *= 0.5
    return out / tot


def _sample(img, xs, ys):
    h, w = img.shape
    xs = np.clip(xs, 0, w - 1.001)
    ys = np.clip(ys, 0, h - 1.001)
    x0 = xs.astype(np.int32); y0 = ys.astype(np.int32)
    fx = xs - x0; fy = ys - y0
    a = img[y0, x0]; b = img[y0, x0 + 1]; c = img[y0 + 1, x0]; d = img[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def _gblur(x, sigma):
    h, w = x.shape
    fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None, :]
    k = np.exp(-2 * (math.pi ** 2) * (sigma ** 2) * (fx ** 2 + fy ** 2))
    return np.fft.irfft2(np.fft.rfft2(x) * k, s=x.shape).astype(np.float32)


def labyrinth(shape, seed, s1=3.2, s2=6.4, iters=28):
    """Turing-like maze pattern (difference-of-Gaussians iteration), values 0..1."""
    rng = np.random.default_rng(seed)
    x = _gblur(rng.standard_normal(shape).astype(np.float32), 2.0)
    for _ in range(iters):
        x = np.tanh(6.0 * (_gblur(x, s1) - _gblur(x, s2)) / (np.std(x) + 1e-6))
    x = _gblur(x, 1.6)
    return (x - x.min()) / (x.max() - x.min())


def _ell(X, Y, cx, cy, a, b, rot=0.0):
    c, s = math.cos(rot), math.sin(rot)
    dx, dy = X - cx, Y - cy
    u = (dx * c + dy * s) / a
    v = (-dx * s + dy * c) / b
    return u * u + v * v - 1.0


def _smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


class Brain:
    def __init__(self, seed=3):
        H, W = BH, BW
        Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
        # ---- cerebrum silhouette (smooth union of lobes)
        f = _ell(X, Y, 500, 350, 400, 270)
        f = _smin(f, _ell(X, Y, 300, 360, 220, 220), 0.35)          # frontal
        f = _smin(f, _ell(X, Y, 720, 360, 220, 215), 0.35)          # occipital
        f = _smin(f, _ell(X, Y, 500, 500, 290, 150, -0.08), 0.35)   # temporal
        # notch under the temporal lobe / above cerebellum
        cut = _ell(X, Y, 690, 640, 210, 95, -0.15)
        f = np.maximum(f, -cut * 0.6)
        cb = _ell(X, Y, 700, 610, 165, 92, -0.12)                   # cerebellum
        st = _ell(X, Y, 585, 700, 58, 150, -0.32)                   # brainstem
        st = np.maximum(st, (Y - 800) / 40.0)
        self.f_cer, self.f_cb, self.f_st = f, cb, st

        def soft(fv, k=26.0):
            gy, gx = np.gradient(fv)
            gm = np.sqrt(gx * gx + gy * gy) + 1e-6
            d = -fv / gm
            return np.clip(d / 1.6 + 0.5, 0, 1), np.clip(d, 0, None)

        m_cer, d_cer = soft(f)
        m_cb, d_cb = soft(cb)
        m_st, d_st = soft(st)
        # draw order: stem behind cerebellum behind cerebrum
        m_st = m_st * np.clip((805 - Y) / 90.0, 0, 1)
        self.mask = np.clip(np.maximum(np.maximum(m_cer, m_cb), m_st), 0, 1)

        # ---- folds (gyri / sulci)
        n = _fbm((H, W), seed, (5, 4), 4)
        n = (n - n.min()) / (n.max() - n.min())
        lab = labyrinth((H, W), seed + 9, 5.6, 11.2, 32)
        wx = (_fbm((H, W), seed + 100, (3, 3), 3) - 0.5) * 40
        wy = (_fbm((H, W), seed + 200, (3, 3), 3) - 0.5) * 40
        lab = _sample(lab, X + wx, Y + wy)
        gyr = np.clip((lab - 0.18) / 0.55, 0, 1) ** 0.55          # 0 = sulcus, 1 = gyrus crest
        # lateral (Sylvian) fissure
        px = np.array([300, 420, 560, 700]); py = np.array([520, 455, 400, 380])
        dmin = np.full((H, W), 1e9, np.float32)
        for i in range(len(px) - 1):
            ax, ay, bx, by = px[i], py[i], px[i + 1], py[i + 1]
            vx, vy = bx - ax, by - ay
            tt = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy), 0, 1)
            dd = np.hypot(X - (ax + tt * vx), Y - (ay + tt * vy))
            dmin = np.minimum(dmin, dd)
        fiss = np.clip(dmin / 16.0, 0, 1)
        gyr = gyr * (0.15 + 0.85 * fiss)
        # cerebellum striations
        cbs = np.abs((((Y - 610) + 0.0016 * (X - 700) ** 2) / 13.0) % 1.0 - 0.5) * 2
        cbs = np.clip(cbs / 0.7, 0, 1) ** 0.7

        prof = lambda d, R: np.sqrt(1 - (1 - np.clip(d / R, 0, 1)) ** 2)
        dome_cer = prof(d_cer, 300.0)
        dome_cb = prof(d_cb, 95.0)
        dome_st = prof(d_st, 55.0)
        h_cer = dome_cer * 1.6 + gyr * 0.12 * np.clip(d_cer / 10, 0, 1)
        h_cb = dome_cb * 0.6 + cbs * 0.05
        h_st = dome_st * 0.4
        sel_cer = m_cer > 0.5
        self.dome_cer = dome_cer
        sel_cb = (~sel_cer) & (m_cb > 0.5)
        h = np.where(sel_cer, h_cer, np.where(sel_cb, h_cb, h_st))
        fold = np.where(sel_cer, gyr, np.where(sel_cb, cbs, 1.0))
        dome = np.where(sel_cer, dome_cer, np.where(sel_cb, dome_cb, dome_st))
        hs = h * 90.0
        gy, gx = np.gradient(hs)
        nz = np.ones_like(gx)
        ln = np.sqrt(gx * gx + gy * gy + 1)
        self.nx, self.ny, self.nz = -gx / ln, -gy / ln, nz / ln
        self.ao = 0.35 + 0.65 * fold
        self.sulc = (1 - fold) ** 3
        self.rim = (1 - dome) ** 1.6
        self.region = np.where(sel_cer, 0, np.where(sel_cb, 1, 2)).astype(np.uint8)
        self.n_field = n
        rng = np.random.default_rng(seed + 5)
        ys, xs = np.nonzero(self.mask > 0.95)
        idx = rng.choice(len(xs), 400, replace=False)
        self.spark_pts = np.stack([xs[idx], ys[idx]], 1)

    def render(self, t, light_ang=None, sick=0.0, glow_lines=1.0):
        """Return an RGBA PIL image of the brain at time t."""
        a = light_ang if light_ang is not None else -2.2 + 0.6 * math.sin(t * 0.5)
        L = np.array([math.cos(a) * 0.75, math.sin(a) * 0.75, 0.62])
        L /= np.linalg.norm(L)
        dif = np.clip(self.nx * L[0] + self.ny * L[1] + self.nz * L[2], 0, 1)
        Hv = L + np.array([0, 0, 1.0]); Hv /= np.linalg.norm(Hv)
        spec = np.clip(self.nx * Hv[0] + self.ny * Hv[1] + self.nz * Hv[2], 0, 1) ** 36
        base = np.array([28, 78, 150], np.float32)
        hi = np.array([120, 205, 255], np.float32)
        rimc = np.array([80, 230, 255], np.float32)
        linec = np.array([110, 240, 255], np.float32)
        if sick > 0:
            base = base * (1 - sick) + np.array([70, 55, 80], np.float32) * sick
            hi = hi * (1 - sick) + np.array([150, 120, 140], np.float32) * sick
            rimc = rimc * (1 - sick) + np.array([255, 90, 110], np.float32) * sick
            linec = linec * (1 - sick) + np.array([255, 110, 120], np.float32) * sick
        sh = (0.25 + 0.75 * dif) * self.ao
        rgb = (base[None, None] * sh[..., None] * 1.05
               + hi[None, None] * (dif ** 3 * self.ao)[..., None] * 0.55
               + rimc[None, None] * self.rim[..., None] * 0.85
               + linec[None, None] * (self.sulc * 0.55 * glow_lines)[..., None]
               + 255 * spec[..., None] * 0.55)
        # travelling "neural activity" wave over the cortex
        wave = 0.5 + 0.5 * np.sin(self.n_field * 40 - t * 3.0)
        rgb += linec[None, None] * (wave ** 8 * self.sulc * 0.6 * glow_lines * (1 - sick * 0.7))[..., None]
        rgb = np.clip(rgb, 0, 255).astype(np.uint8)
        alpha = (self.mask * 255).astype(np.uint8)
        return Image.fromarray(np.dstack([rgb, alpha]), "RGBA")


if __name__ == "__main__":
    import sys
    b = Brain()
    b.render(0.0).save(sys.argv[1])
    b.render(1.0, sick=0.8).save(sys.argv[2])
