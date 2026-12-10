# Sound design (no music): shutters, whooshes, crowd, steps; ducked under the voiceover.
import subprocess, sys
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
import scenes_a as A
import scenes_b as B
from render import CUTS

SR = 44100
DUR = 80.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(3)
Lc = np.zeros(N); Rc = np.zeros(N)


def add(sig, start, gain=1.0, pan=0.0):
    i0 = int(start * SR)
    if i0 >= N or i0 + len(sig) <= 0:
        return
    if i0 < 0:
        sig = sig[-i0:]; i0 = 0
    sig = sig[:N - i0]
    Lc[i0:i0 + len(sig)] += sig * gain * np.sqrt((1 - pan) / 2) * 1.414
    Rc[i0:i0 + len(sig)] += sig * gain * np.sqrt((1 + pan) / 2) * 1.414


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "lowpass", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "highpass", fs=SR, output="sos"), x)


def env_ar(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def shutter(start, gain=0.5, pan=0.0):
    for k, dt in enumerate((0.0, 0.045)):
        n = int(0.03 * SR); tt = np.arange(n) / SR
        s = hp(rng.standard_normal(n), 2500) * np.exp(-tt * 260)
        s += np.sin(2 * np.pi * (380 if k == 0 else 300) * tt) * np.exp(-tt * 120) * 0.6
        add(s, start + dt, gain * (1.0 if k == 0 else 0.7), pan)
    # flash recharge whine
    n = int(0.35 * SR); tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * np.cumsum(5200 + 2800 * tt / 0.35) / SR) * np.exp(-tt * 9) * 0.04, start + 0.06, gain, pan)


def whoosh(start, dur=0.5, gain=0.3, rev=False, lo=300, hi=5000):
    n = int(dur * SR); x = np.linspace(0, 1, n)
    nz = rng.standard_normal(n)
    e = np.sin(np.pi * x) ** 2 if not rev else x ** 3
    out = np.zeros(n); blk = 1024
    for i in range(0, n, blk):
        c = lo + hi * e[i]
        a = np.exp(-2 * np.pi * c / SR)
        out[i:i + blk] = lfilter([1 - a], [1, -a], nz[i:i + blk])
    add(out * e * 2.2, start, gain)


def boom(start, gain=0.6, f0=90, f1=34, dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.4)
    s += lp(rng.standard_normal(n), 900) * np.exp(-tt * 12) * 0.4
    add(np.tanh(s * 1.4), start, gain)


def pop(start, gain=0.25, f=1100):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (f + 600 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 38)
    add(s, start, gain, rng.uniform(-0.3, 0.3))


def murmur(start, dur, gain=0.2, bright=0.0, swell=0.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 250 + 400 * bright, 1800 + 3000 * bright)
    mod = 0.6 + 0.4 * np.sin(tt * 3.1 + 1) * np.sin(tt * 1.7)
    e = env_ar(n, 0.6, 0.6) * (1 + swell * (tt / dur) ** 2)
    add(s * mod * e * 0.6, start, gain, -0.2)
    s2 = bp(rng.standard_normal(n), 300 + 400 * bright, 2000 + 3000 * bright)
    add(s2 * mod[::-1] * e * 0.6, start, gain, 0.2)


def step(start, gain=0.35):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 45) + bp(rng.standard_normal(n), 800, 4000) * np.exp(-tt * 60) * 0.4
    add(s, start, gain, rng.uniform(-0.1, 0.1))


def rain(start, dur, gain=0.12):
    n = int(dur * SR)
    s = hp(rng.standard_normal(n), 3000) * 0.4
    drops = (rng.random(n) < 0.0006) * rng.standard_normal(n) * 6
    s += lfilter([1], [1, -0.9], drops) * 0.1
    add(s * env_ar(n, 0.4, 0.4), start, gain)


def hum(start, dur, gain=0.25):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = lp(rng.standard_normal(n), 380) * 1.6 + np.sin(2 * np.pi * (2400 + 30 * np.sin(tt * 3)) * tt) * 0.03
    add(s * env_ar(n, 0.6, 0.6), start, gain)


def air_riser(start, dur, gain=0.25):
    n = int(dur * SR); x = np.linspace(0, 1, n)
    s = hp(rng.standard_normal(n), 1500) * x ** 2
    add(s * env_ar(n, 0.01, 0.15), start, gain)


# ------------------------------------------------------------------ cues
def window(fl, t0, t1):
    return [(i, ft) for i, ft in fl if t0 <= ft < t1]


for i, ft in window(A.PAP_FL, 0.0, 3.45):
    shutter(ft, 0.32, (i / 3 - 1) * 0.6)
for i, ft in window(A.GLAM_FL, 5.95, 8.3):
    shutter(ft, 0.22, (i - 1.5) * 0.3)
for i, ft in window(A.EV_FL, 22.9, 24.62):
    shutter(ft, 0.3, rng.uniform(-0.6, 0.6))
for i, ft in window(A.LENS_FL, 24.6, 29.7):
    shutter(ft, 0.14, rng.uniform(-0.8, 0.8))
for i, ft in window(B.ST_FL, 45.9, 50.9):
    shutter(ft, 0.2, rng.uniform(-0.7, 0.7))

murmur(0.0, 3.6, 0.10)                      # paparazzi chatter outside the hospital
for k in range(8):                           # phones flying in
    pop(11.15 + k * 0.16, 0.10, 900 + k * 60)
air_riser(15.2, 1.0, 0.12)
hum(16.0, 2.8, 0.22)                         # jet engines
murmur(22.85, 1.8, 0.12, bright=0.5)         # event crowd
for txt, ts, *_ in [("", 44.2), ("", 44.75), ("", 45.2)]:
    pop(ts, 0.16)
for txt, ts, *_ in B.ST_BUBBLES:
    pop(ts, 0.16, 1250)
murmur(45.9, 5.0, 0.10, bright=0.2)          # street
whoosh(35.55, 1.0, 0.18, lo=200, hi=2200)    # studio door opens
boom(35.65, 0.18, 70, 40, 0.6)
boom(41.85, 0.45); whoosh(41.55, 0.4, 0.2, rev=True)   # "15"
boom(56.4, 0.45); whoosh(56.1, 0.4, 0.2, rev=True)     # "18"
air_riser(52.2, 1.1, 0.12); whoosh(53.2, 1.2, 0.22, lo=150, hi=1800); boom(53.3, 0.3, 60, 30, 1.8)  # doors
rain(54.4, 2.0, 0.10)
for ts in (60.55, 62.2, 63.5):               # paths light up
    whoosh(ts - 0.1, 0.45, 0.16); boom(ts, 0.18, 120, 60, 0.5)
ts = 66.1
while ts < 71.4:                             # footsteps in the corridor
    step(ts, 0.22)
    ts += np.pi / 7
murmur(66.1, 5.4, 0.06, bright=0.3, swell=2.0)   # distant crowd behind the door
murmur(71.3, 6.0, 0.20, bright=0.8, swell=1.5)   # the arena
air_riser(75.2, 1.4, 0.2); boom(76.6, 0.5); whoosh(76.3, 0.6, 0.25)
boom(77.6, 0.25, 60, 30, 1.6)
for c, kind in CUTS.items():
    if kind in ("fade", "dip", "whip"):
        whoosh(c - 0.25, 0.5, 0.06 if kind != "whip" else 0.16)
    elif kind == "flash":
        whoosh(c - 0.2, 0.4, 0.1)

# ------------------------------------------------------------------ mix
voice = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f",
                                      "f32le", "-"], capture_output=True).stdout, dtype=np.float32).astype(np.float64)
v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]
v = v / (np.abs(v).max() + 1e-9) * 0.89
envv = np.sqrt(lfilter([0.003], [1, -0.997], v ** 2))
envv /= envv.max() + 1e-9
duck = 1 - 0.5 * np.clip(envv * 3, 0, 1)
sfx = np.stack([Lc, Rc], 1)
for dly, g in ((0.029, 0.25), (0.047, 0.2), (0.083, 0.15)):   # small room reverb
    d = int(dly * SR)
    sfx[d:] += sfx[:-d] * g
sfx /= np.abs(sfx).max() + 1e-9
sfx *= 0.30 * duck[:, None]
mix = sfx + np.stack([v, v], 1)
mix /= max(1.0, np.abs(mix).max() / 0.97)
mix.astype(np.float32).tofile(sys.argv[1] if len(sys.argv) > 1 else "mix.f32")
print("ok", mix.shape, float(np.abs(sfx).max()))
