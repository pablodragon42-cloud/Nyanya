"""Soft ambient bed + transition whooshes + UI pops, written as a stereo WAV."""
import sys, wave, math
import numpy as np

SR = 44100
DUR = 99.6
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(1)

CHORDS = [
    [55.0, 110.0, 164.81, 220.0, 261.63, 329.63],      # Am
    [43.65, 87.31, 130.81, 174.61, 220.0, 329.63],     # Fmaj7
    [65.41, 130.81, 196.0, 261.63, 329.63, 392.0],     # C
    [49.0, 98.0, 146.83, 196.0, 246.94, 293.66],       # G
]
CL = 8.0
L = np.zeros(N); R = np.zeros(N)

# ---- pad
for ci in range(int(DUR / CL) + 2):
    notes = CHORDS[ci % 4]
    t0 = ci * CL - 1.5
    seg = (t >= t0) & (t < t0 + CL + 3.0)
    tt = t[seg] - t0
    env = np.clip(tt / 2.0, 0, 1) * np.clip((CL + 3.0 - tt) / 2.5, 0, 1)
    env = np.sin(env * math.pi / 2) ** 2
    for k, f in enumerate(notes):
        amp = 0.05 if f > 60 else 0.07
        ph = rng.uniform(0, 6.28, 2)
        a = np.sin(2 * math.pi * f * 0.9985 * tt + ph[0]) + 0.25 * np.sin(4 * math.pi * f * tt)
        b = np.sin(2 * math.pi * f * 1.0015 * tt + ph[1]) + 0.25 * np.sin(4 * math.pi * f * 1.001 * tt)
        trem = 0.8 + 0.2 * np.sin(2 * math.pi * (0.13 + 0.05 * k) * tt + k)
        L[seg] += amp * env * a * trem
        R[seg] += amp * env * b * trem
    # airy shimmer an octave+ up
    for f in notes[-2:]:
        s = 0.012 * env * np.sin(2 * math.pi * f * 2 * tt) * (0.5 + 0.5 * np.sin(2 * math.pi * 0.25 * tt))
        L[seg] += s; R[seg] += s * 0.8

# ---- gentle pluck arpeggio (from the 6 steps onward)
step = 60 / 92 / 2
pat = [2, 3, 4, 5, 4, 3, 2, 4]
i = 0
x = 13.0
while x < 97.0:
    ci = int((x + 1.5) // CL) % 4
    f = CHORDS[ci][pat[i % len(pat)]] * 2
    n0 = int(x * SR); n1 = min(N, n0 + int(0.9 * SR))
    tt = np.arange(n1 - n0) / SR
    lvl = 0.018 if x < 29 else 0.028
    if x > 92: lvl *= max(0, (97 - x) / 5)
    s = lvl * np.exp(-tt * 5.5) * (np.sin(2 * math.pi * f * tt) + 0.3 * np.sin(4 * math.pi * f * tt) * np.exp(-tt * 9))
    pan = 0.5 + 0.35 * math.sin(i * 0.9)
    L[n0:n1] += s * (1 - pan) * 1.4; R[n0:n1] += s * pan * 1.4
    i += 1; x += step

# ---- whooshes at scene changes
for ts in [6.2, 12.8, 29.1, 32.4, 38.65, 47.7, 55.55, 64.95, 71.95, 78.75, 86.6, 92.05]:
    d = 0.8
    n0 = int((ts - 0.3) * SR); n = int(d * SR)
    nz = rng.standard_normal(n)
    out = np.zeros(n); y = 0.0
    for k in range(n):
        u = k / n
        a = 0.02 + 0.25 * math.sin(u * math.pi) ** 2
        y += a * (nz[k] - y)
        out[k] = y
    env = np.sin(np.linspace(0, math.pi, n)) ** 2
    out *= env * 0.22
    pan = np.linspace(0.2, 0.8, n)
    L[n0:n0 + n] += out * (1 - pan) * 1.6; R[n0:n0 + n] += out * pan * 1.6

# ---- soft pops when icons appear
pops = [16.47, 17.05, 17.74, 35.10, 35.95, 36.65, 37.25, 42.30, 43.60, 45.86, 50.79, 51.94, 52.75, 53.61,
        58.94, 61.13, 68.27, 69.60, 70.60, 75.29, 76.00, 76.87, 32.76, 39.15, 48.20, 56.08, 65.43, 72.41, 84.6]
for ts in pops:
    n0 = int(ts * SR); n = int(0.12 * SR)
    tt = np.arange(n) / SR
    f = 700 + 900 * tt / 0.12
    s = 0.06 * np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-tt * 40)
    L[n0:n0 + n] += s; R[n0:n0 + n] += s

# fades
fade = np.clip(t / 0.4, 0, 1) * np.clip((DUR - t) / 2.0, 0, 1)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max())
L = L / pk * 0.5; R = R / pk * 0.5
data = (np.stack([L, R], 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[1], "wb")
w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes(data.tobytes()); w.close()
