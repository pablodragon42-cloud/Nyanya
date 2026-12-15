# Procedural horror score + SFX for the SCP-096 vs El Silbón short, mixed under the voiceover.
# Everything is synthesised here (no third-party audio). Output: mix.wav (stereo, 44.1 kHz, 60 s).
import numpy as np, subprocess, math
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
DUR = 60.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)          # music + sfx bus (ducked under the voice)
FX_L = np.zeros(N); FX_R = np.zeros(N)    # sfx that should NOT be ducked much

def ar(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:min(na, n)] = np.linspace(0, 1, min(na, n))
    if nr: e[-min(nr, n):] *= np.linspace(1, 0, min(nr, n))
    return e
def add(sig, start, gain=1.0, pan=0.0, bus='m'):
    i0 = int(start * SR)
    if i0 >= N or i0 + len(sig) <= 0: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[:N - i0]
    gl, gr = math.sqrt((1 - pan) / 2) * 1.414, math.sqrt((1 + pan) / 2) * 1.414
    if sig.ndim == 2:
        a, b = sig[:, 0], sig[:, 1]
    else:
        a = b = sig
    if bus == 'm':
        L[i0:i0 + len(a)] += a * gain * gl; R[i0:i0 + len(b)] += b * gain * gr
    else:
        FX_L[i0:i0 + len(a)] += a * gain * gl; FX_R[i0:i0 + len(b)] += b * gain * gr
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, order=2): return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x)
def noise(n): return rng.standard_normal(n)
def t_(n): return np.arange(n) / SR
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def saw_ph(ph): return 2 * (ph % 1) - 1
def norm(x, p=1.0): m = np.max(np.abs(x)) + 1e-9; return x / m * p

IR_CACHE = {}
def reverb(x, size=2.0, wet=0.4, bright=6000):
    key = (size, bright)
    if key not in IR_CACHE:
        n = int(size * SR)
        irl = noise(n) * np.exp(-6.9 * t_(n) / size); irr = noise(n) * np.exp(-6.9 * t_(n) / size)
        irl = lp(irl, bright); irr = lp(irr, bright)
        irl[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR)); irr[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
        IR_CACHE[key] = (irl / np.sqrt(np.sum(irl ** 2)), irr / np.sqrt(np.sum(irr ** 2)))
    irl, irr = IR_CACHE[key]
    M = len(x) + len(irl)
    yl = np.zeros(M); yr = np.zeros(M)
    cl = fftconvolve(x, irl); cr = fftconvolve(x, irr); yl[:len(cl)] = cl; yr[:len(cr)] = cr
    dry = np.concatenate([x, np.zeros(len(irl))])
    return np.stack([dry * (1 - wet) + yl * wet * 3, dry * (1 - wet) + yr * wet * 3], axis=1)

# ------------------------------------------------------------------ instruments
def bell(f, dur=1.6, gain=1.0):
    n = int(dur * SR); tt = t_(n)
    s = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6) + 0.25 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 10))
    return s * np.exp(-tt * 3.2) * gain * ar(n, 0.002, 0.05)
def pad(notes, dur, a=1.5, r=2.0, cutoff=1200, det=(-0.006, 0.0, 0.007)):
    n = int(dur * SR); tt = t_(n); s = np.zeros(n)
    for m in notes:
        for d in det: s += saw_ph(tt * midi(m) * (1 + d) + rng.random())
    s = lp(s / (len(notes) * len(det)), cutoff, 2)
    return s * ar(n, a, r)
def drone(f, dur, a=2, r=2):
    n = int(dur * SR); tt = t_(n)
    s = np.sin(2 * np.pi * f * tt) + 0.6 * saw_ph(tt * f * 1.003) * 0.4 + 0.3 * np.sin(2 * np.pi * f * 1.5 * tt + np.sin(tt * 0.7))
    return lp(s, 400) * ar(n, a, r) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * tt))
def boom(dur=2.4, f0=110, f1=30):
    n = int(dur * SR); tt = t_(n)
    f = f1 + (f0 - f1) * np.exp(-tt * 5); ph = np.cumsum(f) / SR
    s = np.sin(2 * np.pi * ph) * np.exp(-tt * 1.8)
    s += lp(noise(n), 300) * np.exp(-tt * 12) * 0.6
    return np.tanh(s * 1.6)
def braam(root=38, dur=3.0):
    n = int(dur * SR); tt = t_(n); s = np.zeros(n)
    for m, g in ((root, 1), (root + 12, 0.6), (root + 7, 0.4), (root + 13, 0.25)):
        for d in (-0.01, 0, 0.012): s += g * saw_ph(tt * midi(m) * (1 + d) + rng.random())
    cut = 200 + 1600 * np.exp(-tt * 1.2)
    out = np.zeros(n); y = 0.0; blk = 512
    for i in range(0, n, blk):  # block-varying lowpass
        seg_ = s[i:i + blk]; c = cut[i]
        out[i:i + blk] = lp(seg_, c, 1) if len(seg_) > 8 else seg_
    return np.tanh(out * 0.5) * ar(n, 0.05, 1.5)
def taiko(f0=95, gain=1.0):
    n = int(0.7 * SR); tt = t_(n)
    f = 52 + (f0 - 52) * np.exp(-tt * 18); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6)
    s += bp(noise(n), 100, 900) * np.exp(-tt * 40) * 0.5
    return s * gain
def whoosh(dur=0.6, lo=300, hi=3000, rev=False):
    n = int(dur * SR); x = noise(n); out = np.zeros(n); blk = 256
    for i in range(0, n, blk):
        k = i / n; k = 1 - k if rev else k
        c = lo + (hi - lo) * math.sin(math.pi * k)
        out[i:i + blk] = bp(x[i:i + blk], max(60, c * 0.6), min(SR / 2 - 100, c * 1.6), 1)
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return out * env
def click(gain=1.0, f=2400):
    n = int(0.02 * SR); tt = t_(n)
    return (bp(noise(n), 1500, 6000) * np.exp(-tt * 400) + np.sin(2 * np.pi * f * tt) * np.exp(-tt * 300) * 0.6) * gain
def pop(f0=220, f1=900, dur=0.16):
    n = int(dur * SR); tt = t_(n); f = f0 + (f1 - f0) * (tt / dur); s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return s * np.exp(-tt * 18) * ar(n, 0.003, 0.03)
def heartbeat():
    n = int(0.6 * SR); tt = t_(n)
    def th(d): return np.sin(2 * np.pi * (48 + 30 * np.exp(-(tt - d).clip(0) * 30)) * (tt - d).clip(0)) * np.exp(-(tt - d).clip(0) * 14) * (tt >= d)
    return lp(th(0) + 0.75 * th(0.17), 160) * 1.6
def step_leaves(gain=1.0):
    n = int(0.12 * SR); tt = t_(n)
    return bp(noise(n), 700, 5000) * np.exp(-tt * 45) * (1 + 0.6 * (rng.random(n) > 0.97)) * gain
def giant_step():
    n = int(1.0 * SR); tt = t_(n)
    s = np.sin(2 * np.pi * (40 + 30 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 5)
    s += lp(noise(n), 600) * np.exp(-tt * 18) * 0.5
    return s
def crack():
    n = int(0.5 * SR); tt = t_(n)
    s = hp(noise(n), 1500) * np.exp(-tt * 35) + bp(noise(n), 200, 1200) * np.exp(-tt * 9) * 0.6
    return np.tanh(s * 2)
def rustle(dur=1.0):
    n = int(dur * SR); tt = t_(n)
    env = np.abs(lp(noise(n), 18)) * 6
    return bp(noise(n), 800, 6000) * env.clip(0, 1.2) * ar(n, 0.05, 0.2)
def bone_rattle(dur=1.6):
    n = int(dur * SR); s = np.zeros(n); t = 0.0
    while t < dur - 0.05:
        i = int(t * SR); m = int(0.04 * SR); tt = t_(m)
        f = rng.uniform(900, 2600)
        s[i:i + m] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 150) * rng.uniform(0.4, 1)
        t += rng.uniform(0.03, 0.12)
    return bp(s, 500, 6000)
def glitch(dur=0.2):
    n = int(dur * SR); s = np.sign(np.sin(2 * np.pi * rng.uniform(200, 900) * t_(n))) * 0.5 + noise(n) * 0.5
    s = np.round(s * 4) / 4
    return s * ar(n, 0.002, 0.03)
def riser(dur=2.0):
    n = int(dur * SR); tt = t_(n); f = 200 * (8 ** (tt / dur))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + hp(noise(n), 2000) * (tt / dur) * 0.5
    return s * (tt / dur) ** 2
def wind(dur):
    n = int(dur * SR); tt = t_(n)
    return lp(noise(n), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt + 1) * np.sin(2 * np.pi * 0.07 * tt)) * ar(n, 1.5, 1.5)
def crickets(dur):
    n = int(dur * SR); tt = t_(n)
    chirp = (np.sin(2 * np.pi * 30 * tt) > 0.3) * (np.sin(2 * np.pi * 0.9 * tt) > 0.2)
    return np.sin(2 * np.pi * 4600 * tt) * chirp * ar(n, 1, 1)
def owl():
    n = int(0.5 * SR); tt = t_(n); f = 410 - 40 * tt
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.5) ** 2
def caw():
    n = int(0.28 * SR); tt = t_(n); f = 620 - 300 * tt
    s = saw_ph(np.cumsum(f) / SR) + 0.4 * noise(n)
    return np.tanh(bp(s, 700, 2600) * 3) * np.sin(np.pi * tt / 0.28) ** 0.6
def sparkle_snd():
    s = np.zeros(int(1.2 * SR))
    for i, m in enumerate((88, 91, 95, 100)):
        b = bell(midi(m), 1.0, 0.25); i0 = int(i * 0.05 * SR); s[i0:i0 + len(b)] += b[:len(s) - i0]
    return s

# SCP-096 scream: shrieking, crying wail (detuned saws through vocal formants, distorted)
def scream(dur=1.8, base=430, gain=1.0, cry=False):
    n = int(dur * SR); tt = t_(n)
    wob = lp(noise(n), 4) * 900
    f0 = base * (1 + 0.35 * np.minimum(tt / 0.25, 1)) + wob + 50 * np.sin(2 * np.pi * 0.9 * tt)
    if cry: f0 = f0 * (1 + 0.12 * np.sin(2 * np.pi * 2.3 * tt))
    vib = 1 + 0.035 * np.sin(2 * np.pi * 7.3 * tt) + 0.02 * np.sin(2 * np.pi * 12.1 * tt)
    ph = np.cumsum(f0 * vib) / SR
    src = saw_ph(ph) + 0.7 * saw_ph(ph * 1.013 + 0.3) + 0.5 * saw_ph(ph * 0.497)
    voc = bp(src, 700, 1100) * 1.0 + bp(src, 1300, 1800) * 0.8 + bp(src, 2500, 3400) * 0.6
    voc += bp(noise(n), 1500, 6000) * 0.35 * (1 + 0.5 * np.sin(2 * np.pi * 17 * tt))
    s = np.tanh(voc * 2.5) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * tt + np.sin(tt * 3)))
    return norm(s * ar(n, 0.06, 0.35)) * gain

# El Silbón whistle: do-re-mi-fa-sol-la-si, gliding, breathy
SCALE = [84, 86, 88, 89, 91, 93, 95]  # C6..B6
def whistle(notes=SCALE, nd=0.3, gain=1.0, breath=0.08):
    n = int((len(notes) * nd + 0.4) * SR); tt = t_(n)
    f = np.zeros(n)
    for i, m in enumerate(notes):
        a = int(i * nd * SR); f[a:] = midi(m)
    f = lp(f, 18, 1)           # portamento glide between notes
    f *= 1 + 0.012 * np.sin(2 * np.pi * 5.6 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.08 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    env = np.zeros(n)
    for i in range(len(notes)):
        a = int(i * nd * SR); b = int((i + 1) * nd * SR)
        e = np.ones(b - a); k = int(0.04 * SR); e[:k] = np.linspace(0.55, 1, k)
        env[a:b] = e
    env[int(len(notes) * nd * SR):] = np.linspace(1, 0, n - int(len(notes) * nd * SR))
    env = lp(env, 30, 1)
    s = s * env + bp(noise(n), 1500, 4500) * env * breath
    return s * gain

# ------------------------------------------------------------------ timeline: music
# 0-12.5: creepy music box in D minor over a dark pad
mb = [74, 77, 81, 79, 77, 76, 74, 73, 74, 77, 81, 84, 82, 81, 79, 77]
for rep in range(2):
    for i, m in enumerate(mb):
        st = 0.15 + rep * 6.0 + i * 0.375
        if st < 12.3: add(bell(midi(m), 1.4, 0.22), st, pan=0.2 * math.sin(i))
add(pad([50, 57, 62, 65], 12.8, a=1.0, r=1.5, cutoff=900), 0.0, 0.18)
add(drone(36.7, 12.8), 0.0, 0.25)
# wheel ticks (replicates the wheel rotation curve)
def wheel_ticks(t0, t1, turns=6):
    TH = 2 * math.pi / 8; end = -math.pi / 2 - TH / 2 + 2 * math.pi * turns; start = end - 2 * math.pi * turns
    last = None; out = []
    for i in range(int((t1 - t0) * 1000)):
        k = i / ((t1 - t0) * 1000); e = 1 - (1 - k) ** 3.2
        rot = start + (end - start) * e; s = math.floor((rot + math.pi / 2) / TH)
        if last is not None and s != last: out.append(t0 + i / 1000)
        last = s
    return out
for tt_ in wheel_ticks(4.2, 9.0): add(click(0.5), tt_, pan=-0.15, bus='fx')
for tt_ in wheel_ticks(7.35, 11.75): add(click(0.45, 2000), tt_, pan=0.15, bus='fx')
add(pop(), 0.1, 0.5, bus='fx'); add(pop(260, 1000), 0.35, 0.5, bus='fx'); add(pop(200, 700), 0.05, 0.3, bus='fx')
add(whoosh(1.2, 300, 2500), 4.0, 0.35, bus='fx'); add(whoosh(1.2, 300, 2500), 7.2, 0.3, bus='fx')
# reveals
add(boom(), 9.0, 0.9, bus='fx'); add(braam(38, 2.2), 9.0, 0.45)
add(reverb(scream(0.9, 520, 0.5), 1.5, 0.5, 4000), 9.1, 0.18, bus='fx')
add(sparkle_snd(), 11.75, 0.6, bus='fx'); add(boom(1.6, 90, 40), 11.75, 0.5, bus='fx')
add(reverb(whistle([84, 86, 88, 89], 0.16, 1.0), 2.0, 0.55), 11.8, 0.10, bus='fx')
add(whoosh(0.5, 400, 3000, rev=True), 12.05, 0.3, bus='fx')

# 12.5-20.9: night forest
add(wind(48.0), 12.3, 0.10, pan=-0.2)
add(crickets(8.5), 12.5, 0.012, pan=0.4)
add(reverb(owl(), 2.5, 0.6), 13.6, 0.12, pan=-0.5); add(reverb(owl(), 2.5, 0.6), 14.15, 0.10, pan=-0.5)
add(pad([38, 45, 50, 53, 57], 8.6, a=2.0, r=1.0, cutoff=600), 12.4, 0.14)
add(drone(36.7, 8.6), 12.4, 0.22)
ph_t = 12.5
while ph_t < 15.55:  # footsteps: walk phase lt*7.5 -> a step every pi/7.5 s
    add(step_leaves(0.6), ph_t, pan=-0.3, bus='fx'); ph_t += math.pi / 7.5
add(sparkle_snd(), 15.1, 0.45, bus='fx')
add(rustle(0.6), 16.45, 0.4, bus='fx'); add(step_leaves(0.5), 16.4, bus='fx')
add(whoosh(0.4, 500, 4000), 17.45, 0.35, bus='fx')
add(riser(2.0), 18.9, 0.25)
for i, hb in enumerate(np.cumsum([0.0, 0.62, 0.56, 0.5, 0.44, 0.38, 0.33])):
    add(heartbeat(), 18.9 + hb, 0.9, bus='fx')
add(glitch(0.25), 20.85, 0.35, bus='fx')

# 20.95-23.8: the scream
add(reverb(scream(1.4, 470, 1.0, cry=True), 3.5, 0.8, 3000), 21.0, 0.25, bus='fx')   # distant crying
for i in range(5): add(reverb(caw(), 1.5, 0.4), 21.95 + i * 0.13, 0.18, pan=rng.uniform(-0.6, 0.6), bus='fx')
add(rustle(0.9), 21.9, 0.35, pan=0.3, bus='fx')
add(boom(2.0, 120, 35), 22.3, 1.0, bus='fx')
add(reverb(scream(1.55, 440, 1.0), 2.5, 0.35, 6000), 22.3, 0.62, bus='fx')
add(np.concatenate([np.zeros(0), pad([50, 51, 56, 57], 1.8, a=0.05, r=0.6, cutoff=3000)]), 22.3, 0.12)

# 23.8-27.95: chase
add(glitch(0.18), 23.75, 0.3, bus='fx')
bpm = 150; beat = 60 / bpm; t0 = 23.8
pattern = [1, 0, 0.6, 0, 1, 0.5, 0.6, 0.4]
i = 0
while t0 + i * beat / 2 < 27.9:
    g = pattern[i % 8]
    if g: add(taiko(95 if g == 1 else 120, g), t0 + i * beat / 2, 0.55, pan=0.1 * ((i % 2) * 2 - 1))
    i += 1
osti = []
for k in range(int(4.1 / (beat / 2))):
    m = [38, 38, 41, 38, 39, 38, 41, 44][k % 8]
    n_ = int(beat / 2 * SR * 0.9); tt = t_(n_)
    add(lp(saw_ph(tt * midi(m)), 900) * np.exp(-tt * 6), t0 + k * beat / 2, 0.22)
add(pad([62, 63, 68, 69], 4.2, a=0.3, r=0.4, cutoff=2600), 23.8, 0.09)
for k in range(9): add(heartbeat(), 23.9 + k * 0.45, 0.6, bus='fx')
add(reverb(scream(1.4, 400, 1.0), 2.0, 0.4, 5000), 24.2, 0.32, bus='fx')
add(reverb(scream(1.0, 480, 1.0, cry=True), 2.0, 0.4, 5000), 26.6, 0.28, bus='fx')
for k in range(int(2.1 / 0.24)): add(step_leaves(0.7), 25.85 + k * 0.21, pan=0.3, bus='fx')
for k in range(int(2.1 / 0.24)): add(lp(step_leaves(1.0), 1500), 25.95 + k * 0.24, 0.8, pan=-0.4, bus='fx')
add(whoosh(0.35, 500, 4000), 25.75, 0.35, bus='fx')

# 27.95-36.3: the whistle (loud = far, quiet = near)
add(boom(1.4, 70, 30), 27.95, 0.4, bus='fx')
add(pad([50, 57, 60, 65], 8.5, a=1.5, r=1.2, cutoff=700), 27.95, 0.13)
add(drone(36.7, 8.5), 27.95, 0.2)
add(reverb(whistle(nd=0.3), 2.8, 0.55), 28.1, 0.30, bus='fx')
add(reverb(whistle([95, 93, 91, 89], nd=0.22), 2.8, 0.55), 29.95, 0.22, bus='fx')
add(reverb(whistle(nd=0.34), 4.5, 0.85, 3500), 30.7, 0.60, bus='fx')          # LOUD and far (washed in reverb)
add(reverb(whistle(nd=0.24), 4.5, 0.85, 3500), 33.0, 0.40, bus='fx')
add(whistle(nd=0.38, breath=0.16), 33.8, 0.10, pan=0.35, bus='fx')             # quiet and close (dry, breathy)
add(whistle([95, 93, 91], nd=0.4, breath=0.2), 36.0, 0.06, pan=0.3, bus='fx')
add(heartbeat(), 34.2, 0.6, bus='fx'); add(heartbeat(), 34.9, 0.6, bus='fx'); add(heartbeat(), 35.5, 0.7, bus='fx')

# 36.3-42.3: reveal of the giant
add(braam(38, 3.0), 36.45, 0.55); add(boom(2.4, 90, 28), 36.45, 0.8, bus='fx')
for k in range(4): add(giant_step(), 36.7 + k * 0.47, 0.8, bus='fx')
add(drone(36.7, 6.2), 36.3, 0.3)
add(riser(1.8), 38.4, 0.18)
add(braam(41, 2.8), 39.3, 0.5); add(boom(2.2, 80, 28), 39.3, 0.7, bus='fx')
add(bone_rattle(1.6), 40.7, 0.5, pan=0.3, bus='fx'); add(rustle(1.4), 40.9, 0.3, pan=0.3, bus='fx')
add(pad([50, 51, 57, 58], 1.8, a=0.4, r=0.5, cutoff=1800), 40.65, 0.1)

# 42.35-50.3: battle
bpm = 160; beat = 60 / bpm; t0 = 42.35; i = 0
while t0 + i * beat / 2 < 50.3:
    if not (44.05 <= t0 + i * beat / 2 < 45.25):
        g = pattern[i % 8]
        if g: add(taiko(95 if g == 1 else 125, g), t0 + i * beat / 2, 0.5)
        m = [38, 38, 45, 38, 41, 38, 44, 45][i % 8]
        n_ = int(beat / 2 * SR * 0.9); tt = t_(n_)
        add(lp(saw_ph(tt * midi(m)), 1000) * np.exp(-tt * 6), t0 + i * beat / 2, 0.2)
    i += 1
add(reverb(scream(0.9, 500, 1.0), 1.5, 0.3), 42.4, 0.35, bus='fx')
add(whoosh(0.6, 400, 3500), 43.0, 0.5, bus='fx')
add(boom(2.0, 140, 35), 44.05, 1.0, bus='fx'); add(braam(38, 1.4), 44.05, 0.55)
add(whoosh(0.3, 2000, 9000), 44.1, 0.35, bus='fx')
add(whoosh(0.45, 400, 3000), 45.5, 0.55, pan=-0.3, bus='fx')
add(whoosh(0.4, 300, 2500), 45.9, 0.4, pan=0.4, bus='fx')
add(crack(), 46.45, 0.8, pan=0.4, bus='fx'); add(boom(1.2, 150, 40), 46.45, 0.8, bus='fx')
add(whoosh(0.35, 600, 4000), 46.95, 0.45, bus='fx')
add(reverb(scream(0.8, 560, 1.0, cry=True), 1.2, 0.3), 47.35, 0.3, bus='fx')
add(rustle(1.5), 48.1, 0.4, bus='fx')
add(lp(scream(1.3, 420, 1.0), 700), 48.4, 0.35, bus='fx')               # muffled inside the sack
add(rustle(0.4), 49.5, 0.45, bus='fx')
add(pop(150, 500, 0.2), 49.95, 0.6, bus='fx'); add(boom(0.9, 120, 50), 49.95, 0.5, bus='fx')

# 50.35-55.35: victory / saved
add(boom(1.8, 100, 40), 50.35, 0.6, bus='fx'); add(sparkle_snd(), 50.4, 0.6, bus='fx')
for st, ch in ((50.35, [50, 57, 62, 66, 69]), (51.6, [55, 62, 67, 71]), (52.8, [57, 64, 69, 73]), (54.0, [50, 57, 62, 66, 69])):
    add(pad(ch, 1.6 if st < 54 else 1.6, a=0.08, r=0.6, cutoff=2200), st, 0.2)
for i, m in enumerate([74, 78, 81, 86, 81, 86, 90]): add(bell(midi(m), 1.2, 0.22), 50.4 + i * 0.17, pan=0.3)
add(lp(noise(int(1.0 * SR)), 4000) * np.exp(-t_(int(1.0 * SR)) * 4) * 0.4, 51.3, 0.4, bus='fx')
for i in range(6): add(bell(midi(86 + (i % 3) * 3), 1.0, 0.12), 52.8 + i * 0.4, pan=rng.uniform(-0.5, 0.5))
add(rustle(0.8), 52.0, 0.15, bus='fx')

# 55.35-60: dread ending — the whistle gets quieter...
add(drone(36.7, 4.8, a=0.5, r=1.0), 55.3, 0.32)
n_ = int(4.8 * SR); tt = t_(n_)
add(np.sin(2 * np.pi * midi(87) * tt * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt))) * ar(n_, 1.5, 1.0) * 0.5, 55.3, 0.04)
add(whistle([91, 89, 88, 86], nd=0.42, breath=0.25), 55.5, 0.07, pan=0.1, bus='fx')
add(whistle([86, 84], nd=0.5, breath=0.3), 57.0, 0.035, pan=0.1, bus='fx')
add(reverb(boom(2.4, 80, 25), 2.0, 0.3)[:, 0], 57.75, 0.9, bus='fx')
add(whoosh(0.8, 200, 3000, rev=True), 57.0, 0.3, bus='fx')
add(reverb(bell(midi(74), 2.0, 0.3), 3.0, 0.6), 58.35, 0.25)
add(whistle([84], nd=0.6, breath=0.35), 58.9, 0.025, bus='fx')

# ------------------------------------------------------------------ mix with voice (sidechain ducking)
voice = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "voice_fit.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                     capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)
voice = np.concatenate([voice, np.zeros(max(0, N - len(voice)))])[:N]
voice = hp(voice, 70)
voice = voice / (np.sqrt(np.mean(voice[np.abs(voice) > 0.01] ** 2)) + 1e-9) * 0.14
env = np.abs(voice); env = lp(env, 6, 1); env = np.clip(env / 0.06, 0, 1)
duck_m = 1 - 0.55 * env
duck_fx = 1 - 0.3 * env
mus_l = L * duck_m + FX_L * duck_fx; mus_r = R * duck_m + FX_R * duck_fx
peak = max(np.max(np.abs(mus_l)), np.max(np.abs(mus_r)))
mus_l *= 0.55 / peak; mus_r *= 0.55 / peak
out_l = voice + mus_l; out_r = voice + mus_r
fade = int(0.8 * SR); out_l[-fade:] *= np.linspace(1, 0, fade); out_r[-fade:] *= np.linspace(1, 0, fade)
out = np.stack([out_l, out_r], axis=1)
out = np.tanh(out * 1.2) / np.tanh(1.2)       # gentle soft clip
out = out / np.max(np.abs(out)) * 0.95
out.astype(np.float32).tofile("/tmp/claude-0/s/070009955644/scratchpad/mix.f32")
_m = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "/tmp/claude-0/s/070009955644/scratchpad/mix.f32", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I_now = float(_m.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])
GAIN_DB = -14.0 - I_now
print("integrated before:", I_now, "gain", GAIN_DB)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "/tmp/claude-0/s/070009955644/scratchpad/mix.f32",
                "-af", "volume=%.2fdB,alimiter=limit=0.85:attack=3:release=60:level=disabled" % GAIN_DB, "-ar", str(SR), "-c:a", "pcm_s16le", "mix.wav"], check=True)
print("mix.wav written")
