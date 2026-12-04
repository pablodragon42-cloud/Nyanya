# Procedural background music + cartoon SFX laid UNDER the original voice-over.
# The voice samples are passed through untouched: no EQ, compression, normalization or clipping.
# Only the background bus is ducked under speech and limited so voice+bg never clips.
# Output: mix.wav (stereo, 44.1 kHz, same rate as voice.mp3). Run: python3 sound.py
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
DUR = 65.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
ML = np.zeros(N); MR = np.zeros(N)   # music bus
SL = np.zeros(N); SR_ = np.zeros(N)  # sfx bus
MUS = (ML, MR); SFX = (SL, SR_)


def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(n): return np.arange(n) / SR


def put(bus, sig, start, gain=1.0, pan=0.0):
    l, r = bus
    i0 = int(round(start * SR))
    if i0 >= N or i0 + len(sig) <= 0: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[:N - i0]
    gl, gr = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414
    l[i0:i0 + len(sig)] += sig * gain * gl
    r[i0:i0 + len(sig)] += sig * gain * gr


def filt(x, kind, f, order=2):
    if kind == 'band': sos = butter(order, [f[0] / (SR / 2), f[1] / (SR / 2)], 'band', output='sos')
    else: sos = butter(order, f / (SR / 2), kind, output='sos')
    return sosfilt(sos, x)


def reverb(x, secs=1.2, mix=0.25, seed=1):
    n = int(secs * SR)
    r = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR * 4.5 / secs)
    r = filt(r, 'low', 6000); r /= np.sqrt(np.sum(r ** 2))
    wet = fftconvolve(x, r)[:len(x) + n]
    out = np.zeros(len(x) + n); out[:len(x)] += x * (1 - mix); out[:len(wet)] += wet * mix * 2.0
    return out


def env_ad(n, a=0.003, d=4.0):
    t = tt(n); return np.minimum(1, t / a) * np.exp(-t * d)


def noise(n): return rng.standard_normal(n)


# ------------------------------------------------------------------ instruments (original material)
def marimba(m, dur=0.6, vel=1.0):
    n = int(dur * SR); t = tt(n); f = midi(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 22) + 0.15 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)
    return s * np.minimum(1, t / 0.002) * vel * 0.3


def pluck(m, dur=0.5, vel=1.0):  # bright pizzicato
    n = int(dur * SR); t = tt(n); f = midi(m)
    s = sum((0.6 ** k) * np.sin(2 * np.pi * f * (k + 1) * t) * np.exp(-t * (6 + 5 * k)) for k in range(5))
    return s * np.minimum(1, t / 0.002) * vel * 0.25


def bass(m, dur=0.45, vel=1.0):
    n = int(dur * SR); t = tt(n); f = midi(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(1, t / 0.004) * np.exp(-t * 5) * vel * 0.4


def kick(vel=1.0):
    n = int(0.25 * SR); t = tt(n)
    f = 50 + 110 * np.exp(-t * 35); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 14) * vel * 0.55


def hat(vel=1.0, open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return filt(noise(n), 'high', 7000) * env_ad(n, 0.001, 18 if open_ else 70) * vel * 0.12


def clap(vel=1.0):
    n = int(0.2 * SR); x = filt(noise(n), 'band', (900, 2500)); t = tt(n)
    e = np.exp(-t * 25) + 0.6 * np.exp(-np.maximum(0, t - 0.012) * 30) * (t > 0.012)
    return x * e * vel * 0.18


def bell(m, dur=1.2, vel=1.0):
    n = int(dur * SR); t = tt(n); f = midi(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9)
    return s * np.minimum(1, t / 0.002) * vel * 0.25


# ------------------------------------------------------------------ SFX
def pop(f0=500, vel=1.0):
    n = int(0.09 * SR); t = tt(n); f = f0 * (1 + 2.2 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.001, 45) * vel * 0.5


def whoosh(dur=0.35, f0=500, f1=3500, vel=1.0):
    n = int(dur * SR); t = tt(n); x = noise(n); out = np.zeros(n); k = 8
    for i in range(k):
        a, b = i * n // k, (i + 1) * n // k
        fc = f0 + (f1 - f0) * (i + 0.5) / k
        out[a:b] = filt(x, 'band', (fc * 0.6, min(fc * 1.6, 18000)))[a:b]
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return out * e * vel * 0.5


def boing(f0=180, dur=0.45, vel=1.0):
    n = int(dur * SR); t = tt(n); f = f0 * (1 + 0.6 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5)) * (1 + t * 1.2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, 5) * vel * 0.45


def slide(f0, f1, dur, vel=1.0):  # slide whistle
    n = int(dur * SR); t = tt(n); f = f0 * (f1 / f0) ** (t / dur) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.1 * filt(noise(n), 'band', (1500, 4000))
    return s * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.05) * vel * 0.25


def sparkle(vel=1.0):
    out = np.zeros(int(0.9 * SR))
    for i, m in enumerate([88, 91, 95, 100]):
        b = bell(m, 0.6, 0.6); i0 = int(i * 0.05 * SR); out[i0:i0 + len(b)] += b[:len(out) - i0]
    return out * vel


def boom(vel=1.0):
    n = int(0.8 * SR); t = tt(n); f = 40 + 80 * np.exp(-t * 12)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) + 0.4 * filt(noise(n), 'low', 1200) * np.exp(-t * 14)
    return s * vel * 0.6


def crash(vel=1.0):
    n = int(1.6 * SR); return filt(noise(n), 'high', 3000) * env_ad(n, 0.002, 2.8) * vel * 0.18


def snare(vel=1.0):
    n = int(0.12 * SR); return (filt(noise(n), 'band', (1500, 7000)) + 0.4 * np.sin(2 * np.pi * 190 * tt(n))) * env_ad(n, 0.001, 32) * vel * 0.2


def drumroll(dur, vel=1.0):
    n = int(dur * SR); out = np.zeros(n + int(0.15 * SR)); t = 0.0
    while t < dur:
        g = 0.35 + 0.65 * (t / dur) ** 1.5
        s = snare(g); i0 = int(t * SR); out[i0:i0 + len(s)] += s
        t += 0.042
    return out * vel


def click(vel=1.0):
    n = int(0.03 * SR); return filt(noise(n), 'band', (2000, 6000)) * env_ad(n, 0.0005, 160) * vel * 0.4


def buzzer(dur=0.35, vel=1.0):
    n = int(dur * SR); t = tt(n); s = np.sign(np.sin(2 * np.pi * 110 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 116 * t))
    return filt(s, 'low', 2500) * np.minimum(1, (dur - t) / 0.03) * vel * 0.12


def stamp_thud(vel=1.0):
    n = int(0.3 * SR); t = tt(n)
    s = np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 18) + 0.6 * filt(noise(n), 'low', 1800) * np.exp(-t * 40)
    return s * vel * 0.55


def scribble(dur, vel=1.0):
    n = int(dur * SR); t = tt(n)
    am = 0.5 + 0.5 * np.sin(2 * np.pi * (7 + 3 * np.sin(2 * np.pi * 1.3 * t)) * t)
    return filt(noise(n), 'band', (2500, 7000)) * am * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.03) * vel * 0.18


def scratch(vel=1.0):  # record scratch
    n = int(0.45 * SR); t = tt(n); out = np.zeros(n); x = noise(n)
    fc = 600 + 1800 * np.abs(np.sin(2 * np.pi * 3.2 * t))
    for i in range(12):
        a, b = i * n // 12, (i + 1) * n // 12; f = fc[(a + b) // 2]
        out[a:b] = filt(x, 'band', (f * 0.7, f * 1.4))[a:b]
    return out * np.minimum(1, (0.45 - t) / 0.05) * vel * 0.7


def siren(dur, vel=1.0):
    n = int(dur * SR); t = tt(n); f = 700 + 250 * np.sign(np.sin(2 * np.pi * 3 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR); s = s + 0.3 * np.sign(s)
    return filt(s, 'low', 3000) * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.1) * vel * 0.1


def kaching(vel=1.0):
    out = np.zeros(int(1.2 * SR))
    c = stamp_thud(0.5); out[:len(c)] += c
    for i, m in enumerate([96, 100, 103]):
        b = bell(m, 0.9, 0.9); i0 = int((0.06 + i * 0.04) * SR); out[i0:i0 + len(b)] += b[:len(out) - i0]
    return out * vel


def tick(vel=1.0):
    n = int(0.025 * SR); return np.sin(2 * np.pi * 2400 * tt(n)) * env_ad(n, 0.0005, 200) * vel * 0.3


def beep(m=81, dur=0.12, vel=1.0):
    n = int(dur * SR); t = tt(n); return np.sin(2 * np.pi * midi(m) * t) * np.minimum(1, t / 0.003) * np.minimum(1, (dur - t) / 0.01) * vel * 0.2


def rumble(dur, vel=1.0):
    n = int(dur * SR); t = tt(n)
    return filt(noise(n), 'low', 160) * (0.4 + 0.6 * t / dur) * np.minimum(1, t / 0.1) * np.minimum(1, (dur - t) / 0.2) * vel * 1.4


def roar(dur, vel=1.0):
    n = int(dur * SR); t = tt(n)
    return filt(noise(n), 'band', (150, 2200)) * np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.4) * vel * 0.4


def vroom(dur=0.8, vel=1.0):
    n = int(dur * SR); t = tt(n); f = 90 + 140 * np.sin(np.pi * t / dur)
    ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1
    return filt(s, 'low', 1400) * np.sin(np.pi * t / dur) * vel * 0.25


def chime(vel=1.0):
    out = np.zeros(int(1.0 * SR))
    for i, m in enumerate([79, 84, 88]):
        b = bell(m, 0.8, 0.7); i0 = int(i * 0.08 * SR); out[i0:i0 + len(b)] += b[:len(out) - i0]
    return out * vel


def schoolbell(dur=0.9, vel=1.0):
    n = int(dur * SR); t = tt(n); am = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 18 * t))
    s = np.sin(2 * np.pi * 1250 * t) + 0.5 * np.sin(2 * np.pi * 3100 * t)
    return s * am * np.minimum(1, (dur - t) / 0.2) * vel * 0.06


# ------------------------------------------------------------------ music: original bouncy groove, C major, 112 bpm
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]  # C G Am F
MEL = [  # (beat, midi, dur) — two-bar original motif, varied every other cycle
    [(0, 76, .4), (0.5, 79, .4), (1, 81, .4), (1.5, 79, .4), (2.5, 76, .4), (3, 74, .6)],
    [(0, 74, .4), (0.5, 76, .4), (1, 79, .6), (2, 76, .4), (2.5, 74, .4), (3, 72, .8)],
]


def music_span(t0, t1, intensity=1.0):
    nbars = int(np.ceil((t1 - t0) / BAR))
    for b in range(nbars):
        bt = t0 + b * BAR
        root, ch = PROG[b % 4]
        for k in range(8):  # eighth-note marimba arpeggio
            tk = bt + k * BEAT / 2
            if tk >= t1: break
            m = ch[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12
            put(MUS, marimba(m, 0.5, 0.55 if k % 2 else 0.8), tk, 1.0, -0.3 + 0.6 * (k % 2))
        for k in range(4):
            tk = bt + k * BEAT
            if tk >= t1: break
            put(MUS, bass(root if k % 2 == 0 else root + 7, 0.42), tk, 1.0)
            put(MUS, kick(0.9 if k % 2 == 0 else 0.5), tk, intensity)
            if k % 2: put(MUS, clap(0.8), tk, intensity, 0.1)
            put(MUS, hat(0.6), tk + BEAT / 2, intensity, 0.4)
        if intensity > 0.6:
            for (bb, m, d) in MEL[(b // 2) % 2] if b % 2 == 0 else []:
                tk = bt + bb * BEAT
                if tk < t1: put(MUS, pluck(m, d + 0.2), tk, 0.9, -0.15)


SPANS = [(0.0, 50.19, 1.0), (52.01, 61.35, 1.0), (61.35, 63.6, 0.7)]
for a, b, it in SPANS: music_span(a, b, it)
# ending: bright final hit after the last word, ringing out under the end card
for m in [60, 64, 67, 72, 76]: put(MUS, pluck(m, 1.8, 1.2), 63.65, 0.9)
put(MUS, kick(1.0), 63.65); put(MUS, crash(0.8), 63.65)
for i, m in enumerate([72, 76, 79, 84]): put(MUS, marimba(m, 0.8, 0.8), 63.65 + 0.12 * i)
put(MUS, sparkle(0.8), 64.2)


# ------------------------------------------------------------------ SFX timeline (seconds, synced to shots)
def P(t, f=600, g=0.5, pan=0.0): put(SFX, pop(f), t, g, pan)
def WH(t, g=0.45, d=0.32, pan=0.0): put(SFX, whoosh(d), t - d * 0.5, g, pan)

# Scene 1 — birth
WH(0.05, 0.5); P(0.12, 520, 0.6); put(SFX, sparkle(), 0.55, 0.5)
WH(1.6, 0.5, 0.35, 0.5)
put(SFX, slide(1800, 500, 0.4), 2.55, 0.35); put(SFX, bell(96, 0.6), 2.95, 0.5)
WH(3.48, 0.5); P(3.78, 700, 0.45)
for i, tb in enumerate([3.95, 4.3, 4.65]): put(SFX, beep(81, 0.1), tb, 0.6)
put(SFX, beep(88, 0.25), 5.0, 0.6); put(SFX, rumble(1.0), 4.95, 0.5)
WH(6.02, 0.5)
P(8.06, 640, 0.5, -0.4); P(9.0, 700, 0.5, 0.4); put(SFX, boing(220, 0.4), 9.4, 0.35)
put(SFX, drumroll(2.05), 10.05, 0.5); put(SFX, crash(1), 12.13, 0.5)
put(SFX, boom(), 12.13, 0.55); put(SFX, boom(), 12.55, 0.5); put(SFX, boom(), 12.9, 0.55)
put(SFX, slide(900, 200, 0.5), 13.3, 0.25); put(SFX, stamp_thud(0.6), 13.85, 0.4)
WH(14.32, 0.5)
for i in range(9): put(SFX, click(), 14.58 + i * 0.066, 0.45, (i % 3 - 1) * 0.2)
put(SFX, buzzer(0.35), 15.25, 0.55); put(SFX, stamp_thud(), 15.27, 0.6)
P(17.1, 420, 0.35); put(SFX, stamp_thud(), 18.2, 0.6); put(SFX, boing(300, 0.3), 18.42, 0.3)

# Scene 2 — childhood
P(19.1, 600, 0.55); put(SFX, boing(160, 0.4), 19.1, 0.3)
for tk, f, pan in [(21.12, 620, -0.5), (21.92, 760, 0), (23.26, 880, 0.5)]:
    P(tk, f, 0.55, pan); WH(tk + 0.08, 0.25, 0.25, pan)
WH(24.64, 0.5)
put(SFX, stamp_thud(0.8), 25.42, 0.5); WH(25.6, 0.4, 0.4, -0.5)
for tk, pan in [(25.82, -0.6), (26.17, 0.6), (26.52, -0.6)]: put(SFX, vroom(0.9), tk, 0.6, pan)
put(SFX, stamp_thud(0.8), 28.21, 0.45); WH(28.3, 0.4, 0.5, 0.5)
put(SFX, chime(0.6), 29.46, 0.35); WH(30.1, 0.2, 0.6, 0.3)

# Scene 3 — school
WH(32.48, 0.5); P(32.5, 600, 0.5); put(SFX, schoolbell(0.8), 32.65, 0.7)
P(34.77, 520, 0.5)
P(36.76, 700, 0.55); P(37.27, 480, 0.45)
put(SFX, scribble(0.85), 38.08, 0.55); WH(38.95, 0.3, 0.2)
put(SFX, scribble(0.55), 39.85, 0.6); put(SFX, stamp_thud(), 40.5, 0.5); put(SFX, bell(91, 0.5), 40.52, 0.3)

# Scene 4 — teen
WH(41.11, 0.5); P(41.12, 600, 0.55); P(42.8, 720, 0.5); put(SFX, bell(93, 0.4), 42.85, 0.25)
P(46.53, 560, 0.5)
for i in range(22): put(SFX, tick(), 46.58 + i * 1.0 / 22, 0.35 + 0.3 * i / 22)
put(SFX, kaching(), 47.6, 0.55); P(47.68, 800, 0.45)
put(SFX, scribble(1.3), 48.3, 0.35)

# Scene 5 — final
put(SFX, scratch(), 50.15, 0.55); put(SFX, siren(1.8), 50.25, 0.55); P(50.7, 400, 0.5)
WH(52.03, 0.5); put(SFX, chime(0.7), 52.2, 0.35)
WH(54.22, 0.5, 0.35, 0.6); WH(54.6, 0.35, 0.45); put(SFX, stamp_thud(), 56.65, 0.6)
put(SFX, rumble(2.4), 57.55, 0.55); put(SFX, roar(1.9), 58.0, 0.45); P(57.8, 500, 0.4)
put(SFX, sparkle(0.8), 59.95, 0.45)
P(61.45, 500, 0.5); P(62.25, 650, 0.5, -0.4); P(62.5, 750, 0.5, 0.4)
P(63.7, 620, 0.55); WH(63.88, 0.3, 0.3, 0.4)

# ------------------------------------------------------------------ mix
music = np.stack([ML, MR]); music[0] = reverb(music[0], 1.0, 0.18, 3)[:N]; music[1] = reverb(music[1], 1.0, 0.18, 4)[:N]
sfx = np.stack([SL, SR_]); sfx[0] = reverb(sfx[0], 0.6, 0.12, 5)[:N]; sfx[1] = reverb(sfx[1], 0.6, 0.12, 6)[:N]

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voice.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
V = np.zeros(N); V[:min(N, len(voice))] = voice[:N]

def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)

# speech envelope -> ducking gain for music (smooth attack/release)
win = int(0.05 * SR); e = np.sqrt(np.convolve(V ** 2, np.ones(win) / win, 'same'))
active = (e > 0.02).astype(float)
k = int(0.25 * SR); active = np.convolve(active, np.ones(k) / k, 'same'); active = np.clip(active * 1.6, 0, 1)
duck = 1.0 - 0.5 * active                       # ~ -7 dB more while speaking

vr = rms_db(V[V != 0]) if np.any(V) else -20
mus_target = vr - 14.0                           # music bed well below the voice
sfx_target = vr - 11.0                           # effects audible but clearly under the voice
music *= 10 ** ((mus_target - rms_db(music[:, :int(50 * SR)].ravel())) / 20)
mix_sfx_rms = rms_db(sfx[np.abs(sfx) > 1e-4]) if np.any(np.abs(sfx) > 1e-4) else -60
sfx *= 10 ** ((sfx_target - mix_sfx_rms) / 20)
bg = music * duck + sfx * (1.0 - 0.3 * active)

# never let a background peak exceed the voice's own peak level
vpk = np.max(np.abs(V)); bpk = np.max(np.abs(bg))
if bpk > 0.6 * vpk: bg *= 0.6 * vpk / bpk

# headroom guard: limit the background only, so voice + bg stays below 0.99
head = np.maximum(0.0, 0.99 - np.abs(V))
over = np.max(np.abs(bg), axis=0)
g = np.minimum(1.0, head / np.maximum(over, 1e-9))
from scipy.ndimage import minimum_filter1d
w2 = int(0.02 * SR); gs = minimum_filter1d(g, w2); gs = np.convolve(gs, np.ones(w2) / w2, 'same'); gs = np.minimum(gs, g)
bg *= gs

out = np.stack([V + bg[0], V + bg[1]])
print(f'voice rms {vr:.1f} dBFS, peak {20*np.log10(vpk):.1f} dBFS; music {rms_db(music.ravel()):.1f}; sfx {rms_db(sfx[np.abs(sfx)>1e-4]):.1f}; out peak {20*np.log10(np.max(np.abs(out))):.2f}')
pcm = (np.clip(out.T, -1, 1) * 32767).astype(np.int16)
import wave
with wave.open('mix.wav', 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
print('wrote mix.wav', N / SR, 's')
