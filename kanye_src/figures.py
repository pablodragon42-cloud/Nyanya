# Silhouette figures drawn into an L mask (fill=255). Feet at (x, y), s = px per unit.
import math, random

AGES = {
    #        height head_r shoulder hip  arm  leg
    "child": (112, 13.5, 13.5, 6.5, 8.0, 10.5),
    "teen":  (168, 12.0, 20.5, 8.0, 10.5, 14.5),
    "adult": (180, 12.0, 23.0, 8.5, 11.5, 15.5),
}


def _limb(d, pts, w, fill=255):
    w = max(1, int(w))
    d.line(pts, fill=fill, width=w, joint="curve")
    r = w / 2
    for x, y in (pts[0], pts[-1]):
        d.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def _twists(d, cx, cy, r, s, a0=190, a1=350, n=9, size=0.36, fill=255, seed=3):
    rnd = random.Random(seed)
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * i / (n - 1))
        rr = r * (0.92 + rnd.uniform(-0.04, 0.06))
        px, py = cx + math.cos(a) * rr, cy + math.sin(a) * rr
        q = r * size * rnd.uniform(0.85, 1.1)
        d.ellipse([px - q, py - q, px + q, py + q], fill=fill)


def person(d, x, y, s, age="teen", view="back", pose="stand", phase=0.0, hair="twists", hood=True,
           facing=1, fill=255):
    Hh, hr, sw, hip, aw, lw = AGES[age]
    P = lambda ux, uy: (x + ux * s, y + uy * s)
    bob = -abs(math.sin(phase)) * 0.012 * Hh if pose == "walk" else 0.0
    yh = -Hh + hr + bob
    ysh = -Hh + 2 * hr + 0.045 * Hh + bob
    yhip = -0.5 * Hh + bob * 0.5

    if view in ("back", "front"):
        # legs
        for k in (-1, 1):
            lift = 0.0
            if pose == "walk":
                lift = max(0.0, math.sin(phase + (0 if k < 0 else math.pi))) * 0.05 * Hh
            hx = k * hip
            pts = [P(hx, yhip), P(hx * 1.05, yhip * 0.5 - lift * 0.5), P(hx * 1.12, -lw * 0.45 - lift)]
            _limb(d, pts, lw * s, fill)
            fx, fy = pts[-1]
            d.ellipse([fx - lw * 0.62 * s, fy - lw * 0.25 * s, fx + lw * 0.62 * s, fy + lw * 0.5 * s], fill=fill)
        # torso (hoodie)
        tor = [(-sw, ysh + 3), (-sw * 0.55, ysh - 2.5), (sw * 0.55, ysh - 2.5), (sw, ysh + 3), (sw * 0.93, ysh + 16),
               (sw * 0.8, yhip + 2), (sw * 0.84, yhip + 12), (-sw * 0.84, yhip + 12), (-sw * 0.8, yhip + 2),
               (-sw * 0.93, ysh + 16)]
        d.polygon([P(*p) for p in tor], fill=fill)
        for k in (-1, 1):
            cx, cy = P(k * (sw - aw * 0.45), ysh + aw * 0.4)
            r = aw * 0.62 * s
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
        # arms
        for k in (-1, 1):
            sx = k * (sw - aw * 0.3)
            if pose == "pockets":
                el = (k * (sw + 4), ysh + 0.17 * Hh)
                ha = (k * sw * 0.72, yhip - 0.01 * Hh)
            elif pose == "camera":
                el = (k * (sw + 9), ysh + 0.12 * Hh)
                ha = (k * 7, yh + 4)
            elif pose == "phone_up":
                if k > 0:
                    el = (sw + 8, ysh - 0.02 * Hh)
                    ha = (sw * 0.6, yh - 0.11 * Hh)
                else:
                    el = (k * (sw + 1), ysh + 0.2 * Hh)
                    ha = (k * (sw - 1), yhip + 0.02 * Hh)
            else:
                sv = math.sin(phase) * k if pose == "walk" else 0.0
                up = abs(sv) * 0.03 * Hh
                el = (k * (sw + aw * 0.4), ysh + 0.19 * Hh - up * 0.4)
                ha = (k * (sw + aw * 0.15 - abs(sv) * 2), yhip + 0.05 * Hh - up)
            _limb(d, [P(sx, ysh + aw * 0.5), P(*el), P(*ha)], aw * s, fill)
        # hood bunched at the neck (back view)
        if hood and view == "back":
            cx, cy = P(0, ysh - 1)
            d.ellipse([cx - sw * 0.62 * s, cy - 6 * s, cx + sw * 0.62 * s, cy + 9 * s], fill=fill)
        # neck + head
        d.rectangle([*P(-hr * 0.42, yh), *P(hr * 0.42, ysh + 2)], fill=fill)
        cx, cy = P(0, yh)
        d.ellipse([cx - hr * 0.9 * s, cy - hr * s, cx + hr * 0.9 * s, cy + hr * 1.02 * s], fill=fill)
        for k in (-1, 1):  # ears
            ex, ey = P(k * hr * 0.9, yh + 1)
            d.ellipse([ex - 2.4 * s, ey - 4 * s, ex + 2.4 * s, ey + 4 * s], fill=fill)
        if hair == "twists":
            _twists(d, cx, cy - 1 * s, hr * s, s, 185, 355, 10, 0.36, fill)
        elif hair == "cap":
            d.chord([cx - hr * 1.0 * s, cy - hr * 1.15 * s, cx + hr * 1.0 * s, cy + hr * 0.6 * s], 180, 360, fill=fill)
        elif hair == "headphones":
            d.arc([cx - hr * 1.15 * s, cy - hr * 1.3 * s, cx + hr * 1.15 * s, cy + hr * 1.0 * s], 180, 360, fill=fill,
                  width=max(1, int(2.5 * s)))
            for k in (-1, 1):
                ex = cx + k * hr * 1.0 * s
                d.ellipse([ex - 4 * s, cy - 5 * s, ex + 4 * s, cy + 6 * s], fill=fill)
        if pose == "camera":
            cx, cy = P(0, yh + 2)
            d.rounded_rectangle([cx - 15 * s, cy - 8 * s, cx + 15 * s, cy + 10 * s], radius=int(3 * s), fill=fill)
            d.rectangle([cx - 6 * s, cy - 13 * s, cx + 8 * s, cy - 7 * s], fill=fill)
            return P(0, yh - 10)  # flash position
        if pose == "phone_up":
            px, py = P(sw * 0.6, yh - 0.13 * Hh)
            d.rectangle([px - 4 * s, py - 7 * s, px + 4 * s, py + 7 * s], fill=fill)
            return (px, py)
        return P(0, yh)

    # ---------------- side view
    f = facing
    D = sw * 0.62
    Q = lambda ux, uy: P(ux * f, uy)
    sit = pose == "sit"
    if sit:
        yhip = -0.27 * Hh
        knee = (0.24 * Hh, yhip)
        _limb(d, [Q(0, yhip), Q(*knee), Q(knee[0] + 2, -lw * 0.45)], lw * s, fill)
        fx, fy = Q(knee[0] + 6, -lw * 0.3)
        d.ellipse([fx - lw * 0.9 * s, fy - lw * 0.3 * s, fx + lw * 0.9 * s, fy + lw * 0.4 * s], fill=fill)
        torso = (-Hh + 2 * hr + 0.045 * Hh) - (-0.5 * Hh)
        ysh = yhip + torso
        yh = ysh - (hr + 0.045 * Hh)
    else:
        for k, ph in ((1, 0.0), (-1, math.pi)):
            a = math.sin(phase + ph) * 0.42 if pose == "walk" else 0.0
            bend = max(0.0, -math.cos(phase + ph)) * 0.55 if pose == "walk" else 0.0
            l1, l2 = 0.25 * Hh, 0.24 * Hh
            hx, hy = 0.0, yhip
            kx, ky = hx + math.sin(a) * l1, hy + math.cos(a) * l1
            ax, ay = kx + math.sin(a - bend) * l2, ky + math.cos(a - bend) * l2
            ay = min(ay, -lw * 0.3)
            _limb(d, [Q(hx, hy), Q(kx, ky), Q(ax, ay)], lw * s, fill)
            fx, fy = Q(ax + 4, ay + 1)
            d.ellipse([fx - lw * 0.85 * s, fy - lw * 0.32 * s, fx + lw * 0.85 * s, fy + lw * 0.42 * s], fill=fill)
    tor = [(-D, ysh + 2), (D * 0.8, ysh), (D * 1.05, ysh + 0.12 * Hh), (D * 0.95, yhip + 8),
           (-D * 1.0, yhip + 8), (-D * 1.12, ysh + 0.12 * Hh)]
    d.polygon([Q(*p) for p in tor], fill=fill)
    if hood:
        cx, cy = Q(-D * 0.55, ysh - 1)
        d.ellipse([cx - D * 0.75 * s, cy - 6 * s, cx + D * 0.75 * s, cy + 8 * s], fill=fill)
    # arm (near side)
    if sit:
        _limb(d, [Q(0, ysh + aw * 0.5), Q(D * 0.6, ysh + 0.17 * Hh), Q(D + 0.13 * Hh, ysh + 0.2 * Hh)], aw * s, fill)
    elif pose == "pockets" or pose == "stand":
        _limb(d, [Q(0, ysh + aw * 0.5), Q(-1, ysh + 0.19 * Hh), Q(D * 0.7, yhip + 0.01 * Hh)], aw * s, fill)
    else:
        a = -math.sin(phase) * 0.5 if pose == "walk" else 0.0
        l1, l2 = 0.17 * Hh, 0.16 * Hh
        sx, sy = 0.0, ysh + aw * 0.5
        ex, ey = sx + math.sin(a) * l1, sy + math.cos(a) * l1
        hx, hy = ex + math.sin(a + 0.25) * l2, ey + math.cos(a + 0.25) * l2
        _limb(d, [Q(sx, sy), Q(ex, ey), Q(hx, hy)], aw * s, fill)
    # neck, head with nose
    d.polygon([Q(-hr * 0.35, yh + 2), Q(hr * 0.45, yh + 4), Q(hr * 0.5, ysh + 1), Q(-hr * 0.45, ysh + 1)], fill=fill)
    cx, cy = Q(0, yh)
    d.ellipse([cx - hr * 0.95 * s, cy - hr * s, cx + hr * 0.95 * s, cy + hr * s], fill=fill)
    face = [(hr * 0.6, yh - hr * 0.55), (hr * 0.98, yh - hr * 0.1), (hr * 1.22, yh + hr * 0.18), (hr * 0.98, yh + hr * 0.3),
            (hr * 1.05, yh + hr * 0.5), (hr * 0.95, yh + hr * 0.62), (hr * 1.0, yh + hr * 0.78), (hr * 0.7, yh + hr * 1.0),
            (hr * 0.2, yh + hr * 1.05)]
    d.polygon([Q(*p) for p in face], fill=fill)
    if hair == "twists":
        a0, a1 = (150, 300) if f > 0 else (240, 390)
        _twists(d, cx - f * 0.08 * hr * s, cy - 1 * s, hr * s, s, a0, a1, 9, 0.37, fill)
    return Q(0, yh)


def crowd(d, y, s, seed, n, x0=-60, x1=1140, t=0.0, phones=0.3, sway=1.0, fill=255):
    """Rows of heads & shoulders; returns list of phone light positions."""
    rnd = random.Random(seed)
    lights = []
    step = (x1 - x0) / n
    for i in range(n):
        x = x0 + step * (i + rnd.uniform(-0.3, 0.3))
        yy = y + rnd.uniform(-10, 14) * s
        sc = s * rnd.uniform(0.9, 1.1)
        ph = t * rnd.uniform(1.5, 3.0) + i
        bob = math.sin(ph) * 4 * sc * sway
        hr = 17 * sc
        d.ellipse([x - hr * 0.9, yy - 58 * sc + bob - hr, x + hr * 0.9, yy - 58 * sc + bob + hr], fill=fill)
        d.rectangle([x - 7 * sc, yy - 48 * sc + bob, x + 7 * sc, yy - 30 * sc + bob], fill=fill)
        d.rounded_rectangle([x - 36 * sc, yy - 34 * sc + bob, x + 36 * sc, yy + 140 * sc], radius=int(22 * sc), fill=fill)
        if rnd.random() < phones:
            k = rnd.choice((-1, 1))
            hx, hy = x + k * (24 + rnd.uniform(0, 16)) * sc, yy - (110 + rnd.uniform(0, 34)) * sc + bob * 1.5
            _limb(d, [(x + k * 26 * sc, yy - 24 * sc + bob), (x + k * 40 * sc, yy - 70 * sc + bob), (hx, hy)], 13 * sc, fill)
            d.rectangle([hx - 7 * sc, hy - 12 * sc, hx + 7 * sc, hy + 12 * sc], fill=fill)
            lights.append((hx, hy - 1 * sc, sc, ph))
    return lights
