# Procedural score + SFX for the cartoon, mixed under the voice-over.
# Output: mix.wav (stereo 44.1 kHz). Run: python3 sound.py
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
DUR = 49.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)          # music bus
SL = np.zeros(N); SRb = np.zeros(N)       # sfx bus


def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(n): return np.arange(n) / SR


def put(bus, sig, start, gain=1.0, pan=0.0):
    l, r = bus
    i0 = int(start * SR)
    if i0 >= N or i0 + len(sig) <= 0: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[:N - i0]
    gl, gr = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414
    l[i0:i0 + len(sig)] += sig * gain * gl
    r[i0:i0 + len(sig)] += sig * gain * gr


MUS = (L, R); SFX = (SL, SRb)


def filt(x, kind, f, order=2):
    if kind == 'band': sos = butter(order, [f[0] / (SR / 2), f[1] / (SR / 2)], 'band', output='sos')
    else: sos = butter(order, f / (SR / 2), kind, output='sos')
    return sosfilt(sos, x)


def reverb(x, secs=1.6, mix=0.35, seed=1):
    n = int(secs * SR)
    r = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR * 4.5 / secs)
    r = filt(r, 'low', 5000)
    r /= np.sqrt(np.sum(r ** 2))
    wet = np.zeros(len(x) + n); w_ = fftconvolve(x, r); wet[:min(len(w_), len(wet))] = w_[:len(wet)]
    out = np.zeros(len(x) + n); out[:len(x)] += x * (1 - mix); out += wet * mix * 2.2
    return out


# ------------------------------------------------------------ instruments
def musicbox(m, dur=1.6, detune=0.0, vel=1.0):
    n = int(dur * SR); t = tt(n)
    f = midi(m) * 2 ** (detune / 1200)
    wob = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t)
    s = (np.sin(2 * np.pi * f * wob * t) * np.exp(-t * 2.6)
         + 0.45 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 4.5)
         + 0.25 * np.sin(2 * np.pi * f * 3.95 * t) * np.exp(-t * 7)
         + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10))
    s *= np.minimum(1, t / 0.003)
    return s * vel * 0.32


def pluck_bass(m, dur=0.9, vel=1.0):
    n = int(dur * SR); t = tt(n); f = midi(m)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 4) * np.minimum(1, t / 0.004) * vel * 0.35


def saw(f, n, det=(-0.005, 0, 0.006)):
    t = tt(n); s = np.zeros(n)
    for d in det: s += 2 * ((t * f * (1 + d)) % 1) - 1
    return s / len(det)


def drone(notes, dur, gain, cutoff=500, a=1.2, r=1.2, lfo=0.2):
    n = int(dur * SR); t = tt(n)
    s = sum(saw(midi(m), n) for m in notes)
    s = filt(s, 'low', cutoff) * (0.7 + 0.3 * np.sin(2 * np.pi * lfo * t))
    env = np.minimum(1, t / a) * np.minimum(1, (dur - t) / r)
    return s * env * gain


def boom(dur=1.6, f0=110, f1=32, k=3.0):
    n = int(dur * SR); t = tt(n)
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 9)) / SR
    s = np.sin(ph) * np.exp(-t * k)
    click = filt(rng.standard_normal(n), 'low', 2500) * np.exp(-t * 40) * 0.6
    return (s + click) * 0.9


def whoosh(dur=0.35, up=True, f0=400, f1=3000):
    n = int(dur * SR); t = tt(n)
    x = rng.standard_normal(n)
    out = np.zeros(n); blk = 512
    fs_ = np.geomspace(f0, f1, n) if up else np.geomspace(f1, f0, n)
    for i in range(0, n, blk):
        fc = fs_[i]; seg = x[max(0, i - 2048):i + blk]
        y = filt(seg, 'band', (fc * 0.6, min(fc * 1.6, 18000)))
        out[i:i + blk] = y[-len(out[i:i + blk]):]
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return out * env * 1.2


def pop(f0=500, f1=1300, dur=0.09):
    n = int(dur * SR); t = tt(n)
    ph = 2 * np.pi * np.cumsum(np.geomspace(f0, f1, n)) / SR
    return np.sin(ph) * np.exp(-t * 30) * 0.5


def boing(f0=180, dur=0.7):
    n = int(dur * SR); t = tt(n)
    f = f0 * (1 + 0.45 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 3.5)) * (1 + 0.6 * np.exp(-t * 18))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.3 * np.sin(2 * ph)
    return s * np.exp(-t * 4.5) * 0.45


def scratch(dur=0.38):
    n = int(dur * SR); t = tt(n)
    x = rng.standard_normal(n)
    pos = np.sin(2 * np.pi * 6 * t) * np.exp(-t * 2)
    out = np.zeros(n); blk = 256
    for i in range(0, n, blk):
        fc = 900 + 2600 * abs(pos[i]); seg = x[max(0, i - 1024):i + blk]
        y = filt(seg, 'band', (fc * 0.7, fc * 1.4))
        out[i:i + blk] = y[-len(out[i:i + blk]):]
    return out * np.exp(-t * 3) * 1.6


def tape_stop(sig, dur=0.6):  # slow-down of the last part of a signal (vinyl stop)
    n = int(dur * SR)
    rate = np.linspace(1, 0.05, n)
    idx = np.cumsum(rate); idx = idx[idx < len(sig) - 1]
    return np.interp(idx, np.arange(len(sig)), sig) * np.linspace(1, 0, len(idx))


def clang():
    n = int(1.8 * SR); t = tt(n)
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in
            [(317, 1, 3), (743, .7, 4), (1211, .5, 5), (1733, .4, 6), (2471, .3, 8), (3389, .2, 10)])
    return s * 0.35 * np.minimum(1, t / 0.002)


def heartbeat():
    def thump(f=55, d=0.18):
        n = int(d * SR); t = tt(n); return np.sin(2 * np.pi * f * t) * np.exp(-t * 22)
    out = np.zeros(int(0.6 * SR)); a = thump(); b = thump(48)
    out[:len(a)] += a; i = int(0.2 * SR); out[i:i + len(b)] += b * 0.7
    return out * 0.9


def sparkle(base=84):
    out = np.zeros(int(1.2 * SR))
    for i, m in enumerate([0, 4, 7, 12, 16]):
        s = musicbox(base + m, 0.8, vel=0.6); j = int(i * 0.05 * SR); out[j:j + len(s)] += s
    return out


def hee(f0=560, dur=0.2):  # cartoon giggle "хи"
    n = int(dur * SR); t = tt(n)
    f = f0 * (1 - 0.25 * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 18))
    v = filt(src, 'band', (220, 420)) * 1.0 + filt(src, 'band', (2000, 2700)) * 2.2 + filt(src, 'band', (2800, 3300)) * 1.2
    kh = filt(rng.standard_normal(n), 'band', (1500, 4500)) * np.exp(-t * 60) * 0.4
    env = np.minimum(1, t / 0.02) * np.exp(-t * 7)
    return (v * env + kh) * 0.8


def trombone(m, dur, wah=True, vib=False):
    n = int(dur * SR); t = tt(n)
    f = midi(m) * np.ones(n) * (1 + (0.012 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.4) if vib else 0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 14))
    out = np.zeros(n); blk = 512
    cut = 300 + 1500 * (np.sin(np.pi * np.clip(t / dur, 0, 1)) if wah else np.ones(n))
    for i in range(0, n, blk):
        seg = s[max(0, i - 2048):i + blk]; y = filt(seg, 'low', cut[i])
        out[i:i + blk] = y[-len(out[i:i + blk]):]
    env = np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.08)
    return out * env * 0.5


def noise_bed(dur, lo, hi, gain):
    n = int(dur * SR); return filt(rng.standard_normal(n), 'band', (lo, hi)) * gain


# ------------------------------------------------------------ MUSIC
BEAT = 0.625
melody = [(76, 1), (81, 1), (84, 1), (83, 1), (81, 1), (76, 1), (77, 1), (81, 1), (86, 1), (84, 1), (83, 1), (80, 1),
          (81, 1), (76, 1), (72, 1), (74, 1), (77, 1), (81, 1), (80, 1.5), (83, .5), (86, 1), (84, 2), (None, 1)]
chords = [(45, 60, 64), (45, 60, 64), (50, 65, 69), (52, 56, 62), (45, 60, 64), (53, 57, 60), (52, 56, 62), (45, 60, 64)]
box = np.zeros(int(17 * SR))
tcur = 0.0
for m, b in melody:
    if m: s = musicbox(m, 1.8, detune=8 * np.sin(tcur * 0.9), vel=1.0); i = int(tcur * SR); box[i:i + len(s)] += s
    tcur += b * BEAT
for bi, (root, c1, c2) in enumerate(chords):
    t0 = bi * 3 * BEAT
    s = pluck_bass(root + 12, 1.2, 0.9); i = int(t0 * SR); box[i:i + len(s)] += s
    for k in (1, 2):
        for cm in (c1, c2):
            s = musicbox(cm, 0.7, vel=0.28); i = int((t0 + k * BEAT) * SR); box[i:i + len(s)] += s
box = reverb(box[:int(15.0 * SR)], 2.2, 0.4, 3)
fade = np.ones(len(box)); fade[int(14.95 * SR):] = np.linspace(1, 0, len(box) - int(14.95 * SR))
put(MUS, box * fade, 0.35, 0.9)

# reveal / menace drones
put(MUS, drone([33, 34, 40], 6.0, 0.22, 380, a=0.3, r=1.2), 15.3, 1.0)
put(MUS, drone([45, 46, 52, 58], 2.8, 0.12, 900, a=0.05, r=0.8), 16.35, 1.0, 0.2)
put(MUS, drone([33, 39, 40, 46], 2.6, 0.24, 450, a=0.6, r=0.3, lfo=2.0), 25.0, 1.0)
put(MUS, drone([33, 34, 39, 40, 45, 46], 2.2, 0.34, 900, a=0.03, r=0.4, lfo=6.0), 28.75, 0.7)
put(MUS, drone([45, 51], 1.6, 0.12, 700, a=0.05, r=0.3, lfo=5), 32.0, 1.0)
for i in range(4): put(MUS, heartbeat(), 18.5 + i * 0.62, 0.9)
for i in range(5): put(MUS, heartbeat(), 25.05 + i * 0.48, 0.9)

# sad trombone under "Я... просто хотел вас напугать..."
tb = np.concatenate([trombone(58, 0.55), trombone(57, 0.55), trombone(56, 0.55), trombone(55, 1.4, wah=False, vib=True)])
put(MUS, reverb(tb, 1.0, 0.25, 5), 35.45, 0.3)
# rain in the sad shots
put(SFX, noise_bed(2.4, 3000, 9000, 0.05) * np.minimum(1, tt(int(2.4 * SR)) / 0.2), 35.35, 1.0)

# gentle ironic music box at the end
end = np.zeros(int(6 * SR)); tc = 0
for m, b in [(76, 1), (79, 1), (84, 1), (83, 1), (79, 1), (76, 1.3)]:
    s = musicbox(m, 1.8, vel=0.8); i = int(tc * SR); end[i:i + len(s)] += s; tc += b * 0.78
for t0, root in [(0, 48), (2.34, 43)]:
    s = pluck_bass(root + 12, 1.4, 0.8); i = int(t0 * SR); end[i:i + len(s)] += s
end = reverb(end, 2.0, 0.4, 7)[:int(4.75 * SR)]
end[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
put(MUS, end, 39.5, 0.75)

# final title: theme winding down
fin = np.zeros(int(7 * SR)); tc = 0
for k, (m, d) in enumerate([(76, .42), (81, .46), (84, .55), (83, .7), (81, .9), (76, 1.3)]):
    s = musicbox(m, 2.2, detune=-k * 18, vel=0.9); i = int(tc * SR); fin[i:i + len(s)] += s; tc += d
put(MUS, reverb(fin, 2.5, 0.45, 9), 44.65, 0.85)

# ------------------------------------------------------------ AMBIENCE
amb = noise_bed(15.4, 80, 400, 0.06) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * tt(int(15.4 * SR))))
put(SFX, amb, 0, 0.6)
# crickets
for i in range(22):
    t0 = 0.2 + i * 0.68 + rng.random() * 0.1
    n = int(0.12 * SR); t = tt(n)
    c = np.sin(2 * np.pi * 4700 * t) * (np.sin(2 * np.pi * 45 * t) > 0) * np.exp(-t * 10) * 0.05
    put(SFX, c, t0, 1.0, 0.6 if i % 2 else -0.5)
# footsteps while walking (step every ~0.385 s until 3.1 s)
for i in range(8):
    n = int(0.08 * SR); t = tt(n)
    st = filt(rng.standard_normal(n), 'band', (150, 1200)) * np.exp(-t * 60) * 0.5
    put(SFX, st, 0.15 + i * 0.385, 1.0, -0.2 if i % 2 else 0.2)
# giggles from the sewer
for i, t0 in enumerate([3.55, 3.85, 4.15, 4.33]):
    put(SFX, reverb(hee(600 - i * 30, 0.18), 1.2, 0.5, 20 + i), t0, 0.45, 0.4)

# ------------------------------------------------------------ SFX timeline
for t0 in [0.85, 2.3, 3.45, 22.68, 23.5, 32.02, 33.6, 37.78, 39.6, 42.3]:  # bubble pops
    put(SFX, pop(), t0, 0.35)
put(SFX, sparkle(84), 2.6, 0.25)                               # manhole glows
put(SFX, whoosh(0.3, True), 4.5, 0.6); put(SFX, boom(1.0, 160, 60, 5), 4.75, 0.7)   # snap to Sanya
put(SFX, filt(rng.standard_normal(int(1.5 * SR)), 'low', 200) * 0.3 * np.exp(-tt(int(1.5 * SR)) * 1.5), 5.95, 1.0)  # rumble
put(SFX, clang() * 0.5, 5.97, 0.6)                             # cover scrapes
put(SFX, whoosh(0.25, True, 600, 5000), 7.6, 0.6); put(SFX, boom(0.8, 200, 80, 6), 7.75, 0.5)   # panic
for i in range(10):                                            # running feet
    put(SFX, pop(180, 120, 0.06) * 0.8, 10.35 + i * 0.28, 0.6, -0.3)
put(SFX, sparkle(91), 11.7, 0.3)                               # wifi appears
put(SFX, whoosh(0.22, True), 13.2, 0.55); put(SFX, sparkle(96), 13.45, 0.3)
put(SFX, clang(), 15.47, 0.9, 0.3)                             # cover flies
put(SFX, whoosh(0.9, True, 200, 2500), 15.5, 0.6, 0.5)
put(SFX, boom(2.2, 100, 30, 2.0), 16.35, 1.0)                  # reveal
put(SFX, filt(rng.standard_normal(int(1.2 * SR)), 'low', 900) * np.exp(-tt(int(1.2 * SR)) * 2.5) * 0.5, 16.35, 0.8)
put(SFX, whoosh(0.4, False, 300, 3000), 18.3, 0.4)
put(SFX, whoosh(0.2, True, 600, 5000), 20.7, 0.6); put(SFX, boom(0.7, 220, 90, 7), 20.85, 0.5)  # НЕТ
put(SFX, scratch(), 21.25, 0.55); put(SFX, boing(170), 21.33, 0.6)                       # shawarma
for i in range(3): put(SFX, pop(300 + i * 150, 900 + i * 300, 0.12), 22.7 + i * 0.1, 0.4)  # ? ? ?
put(SFX, whoosh(0.2, True), 23.3, 0.4)
put(SFX, whoosh(0.5, True, 150, 1800), 24.85, 0.5)
put(SFX, scratch(), 27.4, 0.55); put(SFX, boing(220), 27.5, 0.5); put(SFX, sparkle(91), 27.7, 0.25)  # белки
put(SFX, boom(2.6, 120, 28, 1.6), 28.75, 1.1)                  # ДРЕВНЕЕ ЗЛО
put(SFX, filt(rng.standard_normal(int(1.9 * SR)), 'band', (100, 900)) * np.minimum(1, tt(int(1.9 * SR)) / 0.05) * np.exp(-tt(int(1.9 * SR)) * 2.0) * 0.45, 28.78, 0.5)
put(SFX, scratch(), 30.8, 0.55); put(SFX, boing(150), 30.9, 0.6)                         # прописка
for i in range(6): put(SFX, pop(140, 100, 0.07), 32.05 + i * 0.25, 0.4)                  # shaking
put(SFX, whoosh(0.2, True), 33.4, 0.4); put(SFX, boing(260, 0.5), 33.6, 0.35)
put(SFX, scratch(0.5), 34.75, 0.7)                             # smile drops
put(SFX, whoosh(0.2, True), 37.55, 0.4); put(SFX, pop(400, 900), 37.75, 0.3)
put(SFX, pop(900, 1400, 0.06), 39.95, 0.3)                     # phone out
put(SFX, whoosh(0.2, True, 800, 4000), 41.0, 0.4)
for t0 in (41.25, 41.33): put(SFX, pop(1200, 1200, 0.06), t0, 0.25)   # touch tones
n = int(1.0 * SR); put(SFX, np.sin(2 * np.pi * 425 * tt(n)) * np.minimum(1, tt(n) / 0.02) * np.minimum(1, (1 - tt(n)) / 0.02) * 0.12, 41.55, 1.0)  # ringback
put(SFX, boom(2.5, 70, 28, 1.8), 44.25, 1.0)                   # blackout
for i in range(5): put(SFX, boom(0.35, 160, 70, 12) * 0.5, 44.7 + i * 0.32, 0.5); put(SFX, pop(250, 500, 0.08), 44.7 + i * 0.32, 0.5)

# ------------------------------------------------------------ voice + ducking
raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", "voice.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
V = np.zeros(N); V[:min(N, len(voice))] = voice[:N]
env = np.abs(V); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode='same')
env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
duck_m = 1 - 0.7 * env
duck_s = 1 - 0.55 * env

mus = np.stack([L, R]) * duck_m
sfx = np.stack([SL, SRb]) * duck_s
mix = mus * 0.3 + sfx * 0.45 + np.stack([V, V]) * 1.0
mix = np.tanh(mix * 1.1) / 1.1
mix /= max(1e-9, np.max(np.abs(mix))) / 0.95
import wave
pcm = (mix.T * 32767).astype(np.int16)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('mix.wav', mix.shape[1] / SR, 's')
