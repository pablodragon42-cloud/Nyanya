#!/usr/bin/env python3
"""Синтез музыки и звуковых эффектов + сведение с дикторской дорожкой.

Всё генерируется процедурно (numpy/scipy), без сторонних сэмплов.
Выход: audio/music_bed.wav, audio/sfx.wav, audio/mix_premaster.wav
(мастеринг до −14 LUFS выполняется ffmpeg loudnorm в build_final.sh).
Времена — в мастер-таймлайне видео (см. src/timeline.py).
"""
import wave, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 139.75
N = int(DUR * SR)
R = np.random.default_rng(7)
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
def n(s):  # 'F#3' -> midi
    name, octv = s[:-1], int(s[-1]); return 12 * (octv + 1) + NOTE[name]

def stereo(): return np.zeros((N, 2), np.float32)
def lp(x, f, order=2): return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x, axis=0)
def bp(x, f1, f2, order=2): return sosfilt(butter(order, [f1, f2], 'band', fs=SR, output='sos'), x, axis=0)
def tarr(d): return np.arange(int(d * SR)) / SR
def place(buf, t0, sig, gain=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    j = min(N, i0 + len(sig))
    if j > i0: buf[i0:j] += (sig[:j - i0] * gain).astype(np.float32)
def adsr(L, a, d, s, r, sr=SR):
    e = np.ones(L) * s; A, D, Rr = int(a * sr), int(d * sr), int(r * sr)
    A = min(A, L); e[:A] = np.linspace(0, 1, A, endpoint=False)
    D = min(D, L - A); e[A:A + D] = np.linspace(1, s, D, endpoint=False)
    if Rr > 0 and Rr < L: e[L - Rr:] *= np.linspace(1, 0, Rr)
    return e

# ───────── инструменты ─────────
def pad_note(m, dur, bright=1800, det=0.08, att=1.2, rel=1.6):
    t = tarr(dur + rel); f = mtof(m); out = np.zeros(len(t))
    for dv in (-det, 0, det):
        ff = f * 2 ** (dv / 12); ph = R.random() * 6.28
        for k in range(1, 9):
            if ff * k > 9000: break
            out += np.sin(2 * np.pi * ff * k * t + ph * k) / k
    out *= adsr(len(t), att, 0.5, 0.85, rel)
    return lp(out, bright) * 0.06
def pluck(m, dur=1.2, bright=1.0):
    t = tarr(dur); f = mtof(m); out = np.zeros(len(t))
    for k in range(1, 8):
        out += np.sin(2 * np.pi * f * k * t) * (bright ** (k - 1)) / k * np.exp(-t * (2.5 + 2.2 * k))
    out *= np.minimum(1, t / 0.003)
    return out * 0.18
def bell(m, dur=2.5):
    t = tarr(dur); f = mtof(m); ratios = [1, 2.0, 2.76, 5.4, 8.93]; amps = [1, 0.5, 0.35, 0.18, 0.08]
    out = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1.2 + r * 0.9)) for r, a in zip(ratios, amps))
    return out * np.minimum(1, t / 0.002) * 0.12
def piano(m, dur=3.0, vel=1.0):
    t = tarr(dur); f = mtof(m); out = np.zeros(len(t)); B = 0.0004
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 12000: break
        out += np.sin(2 * np.pi * fk * t) * (1 / k ** 1.3) * np.exp(-t * (0.9 + 0.55 * k) * (1 + f / 900))
    ham = lp(R.standard_normal(len(t)) * np.exp(-t * 90), 3000) * 0.06
    out = (out + ham) * np.minimum(1, t / 0.004)
    out *= np.where(t > dur - 0.3, np.linspace(1, 0, len(t))[::-1] * 0 + np.clip((dur - t) / 0.3, 0, 1), 1)
    return out * 0.16 * vel
def bass(m, dur, att=0.01, rel=0.25):
    t = tarr(dur); f = mtof(m)
    out = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return lp(out * adsr(len(t), att, 0.2, 0.75, rel), 900) * 0.22
def hat(dur=0.08, amp=1.0):
    t = tarr(dur); return hp(R.standard_normal(len(t)), 7000) * np.exp(-t * 60) * 0.05 * amp
def kick(amp=1.0):
    t = tarr(0.45); f = 48 + 90 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * 0.5 * amp
def saw_stab(ms, dur=0.7):
    t = tarr(dur); out = np.zeros(len(t))
    for m in ms:
        f = mtof(m)
        for k in range(1, 16):
            if f * k > 10000: break
            out += np.sin(2 * np.pi * f * k * t) / k
    env = np.exp(-t * 4.5) * np.minimum(1, t / 0.005)
    return lp(out * env, 2400) * 0.07

# ───────── SFX ─────────
def noise(d): return R.standard_normal(int(d * SR))
def whoosh(d=0.8, f0=300, f1=3000, peak=0.6, amp=1.0, width=0.6):
    L = int(d * SR); x = noise(d); t = np.arange(L) / L
    fc = f0 * (f1 / f0) ** t
    # банк полос для «свипа»: смешиваем 6 фиксированных полос по положению частоты
    bands = np.geomspace(min(f0, f1) * 0.8, max(f0, f1) * 1.2, 7); y = np.zeros(L)
    for i in range(len(bands) - 1):
        lo, hi = bands[i], bands[i + 1]; mid = np.sqrt(lo * hi)
        w = np.exp(-(np.log(fc / mid) / width) ** 2); y += bp(x, lo, hi) * w
    env = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.5)
    return y * env * 0.5 * amp
def thud(amp=1.0, f0=90, f1=34, dec=5.0, d=1.6):
    t = tarr(d); f = f1 + (f0 - f1) * np.exp(-t * 18); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * dec)
    click = lp(noise(d) * np.exp(-t * 70), 1800) * 0.4
    rumble = lp(noise(d), 160) * np.exp(-t * 2.5) * 1.2
    return (body + click + rumble) * 0.7 * amp
def boom(amp=1.0):
    t = tarr(4.0); f = 28 + 70 * np.exp(-t * 10); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 1.2)
    crack = bp(noise(4.0), 200, 4000) * np.exp(-t * 14) * 0.6
    tail = lp(noise(4.0), 300) * np.exp(-t * 1.1) * 0.9
    return (body + crack + tail) * 0.8 * amp
def slam(amp=1.0):
    return thud(amp, 140, 45, 4.0, 1.8) + bp(noise(1.8), 800, 6000) * np.exp(-tarr(1.8) * 22) * 0.25 * amp
def ping(f=1320, amp=1.0, d=0.6):
    t = tarr(d); y = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 12)
    return y * np.minimum(1, t / 0.002) * 0.16 * amp
def pop(amp=1.0, f0=500, f1=1300):
    t = tarr(0.15); f = f0 + (f1 - f0) * (t / 0.15); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 30) * 0.3 * amp
def tick(amp=1.0, f=2400):
    t = tarr(0.05); return (hp(noise(0.05), 2000) * np.exp(-t * 300) * 0.5 + np.sin(2 * np.pi * f * t) * np.exp(-t * 120) * 0.5) * 0.3 * amp
def beep(f=1046, d=0.16, amp=1.0):
    t = tarr(d); return np.sin(2 * np.pi * f * t) * adsr(len(t), 0.004, 0.03, 0.7, 0.06) * 0.18 * amp
def clack(amp=1.0):
    t = tarr(0.6); fs = [410, 1130, 1790, 2650, 3900]
    y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (14 + i * 6)) / (i + 1) for i, f in enumerate(fs))
    return (y * 0.35 + thud(0.5, 120, 60, 9, 0.6)) * amp
def splash(d=1.2, amp=1.0):
    t = tarr(d); x = noise(d); y = bp(x, 400, 6000) * (np.exp(-t * 3) * np.minimum(1, t / 0.03))
    y += lp(x, 400) * np.exp(-t * 2) * 0.6
    return y * 0.4 * amp
def riser(d=1.5, amp=1.0, f0=200, f1=2500):
    t = tarr(d); w = whoosh(d, f0, f1, 0.97, 1.0, 0.5)
    f = f0 * 0.5 * (f1 / f0) ** (t / d) * 0.5; ph = 2 * np.pi * np.cumsum(f) / SR
    return (w + np.sin(ph) * (t / d) ** 2 * 0.15) * amp
def shimmer(d=1.0, amp=1.0, base=86):
    y = np.zeros(int(d * SR))
    for i in range(8):
        s = bell(base + [0, 7, 12, 16, 19, 24, 28, 31][i], 1.2) * 0.5; o = int(i * d / 10 * SR)
        y[o:o + len(s)] += s[:len(y) - o]
    return y * amp
def rewind(d=2.1, amp=1.0):
    t = tarr(d); x = noise(d); trem = 0.5 + 0.5 * np.sin(2 * np.pi * (8 + 22 * t / d) * t)
    y = bp(x, 900, 5000) * trem * 0.35
    f = 300 + 1500 * (t / d) ** 1.5 + 60 * np.sin(2 * np.pi * 14 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    y += np.sign(np.sin(ph)) * 0.04
    return lp(y, 6000) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.08) * amp
def wind_bed(d, amp=1.0, gust_rate=0.25, lo=200, hi=2200, seed=0):
    rr = np.random.default_rng(seed); x = rr.standard_normal(int(d * SR)); t = np.arange(len(x)) / SR
    g = 0.55 + 0.45 * np.sin(2 * np.pi * gust_rate * t + 1.3) * np.sin(2 * np.pi * gust_rate * 0.43 * t + 0.4)
    a = bp(x, lo, hi) * g; b = bp(x, hi * 0.8, hi * 2.5) * (g ** 3) * 0.4
    return (a + b) * 0.25 * amp
def ocean_bed(d, amp=1.0):
    x = noise(d); t = np.arange(len(x)) / SR
    env = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 5.5)) ** 2
    return (lp(x, 700) * env * 0.5 + bp(x, 1500, 6000) * env ** 3 * 0.12) * amp
def counter_ticks(t0, t1, buf, amp=1.0):
    t = t0; k = 0
    while t < t1:
        place(buf, t, tick(amp * 0.7, 2000 + 30 * k)); k += 1; t += 0.035 + 0.11 * ((t - t0) / (t1 - t0)) ** 2.2

# ───────── МУЗЫКА ─────────
mus = stereo()
def chord_pad(t0, dur, notes, gain=1.0, bright=1800, att=1.2, rel=1.6):
    for i, s in enumerate(notes): place(mus, t0, pad_note(n(s), dur, bright, att=att, rel=rel), gain, pan=(i / max(1, len(notes) - 1) - 0.5) * 0.6)
def cut(t0, t1, fade=0.02, floor=0.0):  # тишина в музыке
    a, b = int(t0 * SR), int(t1 * SR); f = int(fade * SR)
    mus[a:b] *= floor
    if f: mus[max(0, a - f):a] *= np.linspace(1, floor, min(f, a))[:, None]

# Сцена 1a: космос, спокойно (0–9.3)
chord_pad(0.0, 4.6, ['D3', 'F#3', 'A3', 'C#4', 'E4'], 1.0, 1500, att=2.0)
chord_pad(4.6, 4.7, ['B2', 'D3', 'F#3', 'A3', 'C#4'], 1.0, 1500)
arp = ['D5', 'A5', 'F#5', 'C#6', 'E5', 'A5', 'F#5', 'D6']
for i in range(26):
    tt = 1.0 + i * 0.3333
    if tt > 9.2: break
    place(mus, tt, bell(n(arp[i % 8]), 1.6), 0.55 * min(1, (tt - 0.8) / 2), pan=np.sin(i) * 0.6)
place(mus, 0, bass(n('D2'), 4.5, 1.5, 1.0), 0.6); place(mus, 4.6, bass(n('B1'), 4.6, 0.8, 0.5), 0.6)
cut(9.3, 10.4)
# 1b: напряжённый дрон (10.4–15.8)
t = tarr(5.4); dr = (np.sin(2 * np.pi * mtof(n('D2')) * t) + 0.5 * np.sin(2 * np.pi * mtof(n('A2')) * t) + 0.25 * np.sin(2 * np.pi * mtof(n('D3')) * 1.003 * t))
dr *= np.minimum(1, t / 1.2) * (0.6 + 0.4 * t / 5.4) * np.clip((5.4 - t) / 0.3, 0, 1)
place(mus, 10.4, lp(dr, 600) * 0.12)
chord_pad(14.1, 1.7, ['D3', 'A3', 'D4', 'F#4'], 0.7, 2600, att=0.02, rel=0.6)
# 1c: комната, лёгкая «пиццикато»-тема 110 bpm (15.8–19.0)
b = 60 / 110 / 2; mel = ['D5', 'F#5', 'A5', 'F#5', 'E5', 'G5', 'B5', 'G5', 'D5', 'F#5', 'A5', 'D6']
for i, s in enumerate(mel):
    tt = 15.95 + i * b
    if tt < 19.0: place(mus, tt, pluck(n(s), 0.5, 0.6), 0.6, pan=0.3 * np.sin(i * 1.7))
for i, s in enumerate(['D3', 'A2', 'G2', 'A2', 'D3', 'A2']):
    tt = 15.95 + i * 2 * b
    if tt < 19.0: place(mus, tt, bass(n(s), 2 * b * 0.8), 0.7)
cut(19.0, 19.8, 0.03)
# 1d: замедление (19.8–23.4)
t = tarr(3.6); dr = np.sin(2 * np.pi * mtof(n('D1')) * t) + 0.5 * np.sin(2 * np.pi * mtof(n('A1')) * t * (1 - 0.02 * t / 3.6))
place(mus, 19.8, lp(dr * np.minimum(1, t / 0.4) * np.clip((3.6 - t) / 0.2, 0, 1), 300) * 0.16)
for tt in (20.2, 21.3, 22.4): place(mus, tt, kick(0.55))
place(mus, 22.4, whoosh(1.0, 300, 4000, 0.98, 0.5)[::-1][::-1], 0.6)
# Сцена 2: объяснение, 100 bpm (23.4–49.6)
BEAT = 0.6; BAR = 2.4
prog2 = [(['B2', 'D3', 'F#3', 'A3'], 'B1', ['B4', 'D5', 'F#5', 'D5']), (['G2', 'B2', 'D3', 'F#3'], 'G1', ['G4', 'B4', 'D5', 'B4']),
         (['D3', 'F#3', 'A3', 'C#4'], 'D2', ['A4', 'D5', 'F#5', 'D5']), (['A2', 'C#3', 'E3', 'A3'], 'A1', ['A4', 'C#5', 'E5', 'C#5'])]
def section_pulse(t0, t1, prog, padg=0.8, arpg=0.5, bassg=0.7, hats=True, kicks=False, bright=1700, arp_rate=2):
    bar = 0; tt = t0
    while tt < t1 - 0.05:
        pc, bn, ap = prog[bar % len(prog)]; d = min(BAR, t1 - tt)
        chord_pad(tt, d, pc, padg, bright, att=0.4, rel=0.8)
        for s in range(int(4 * arp_rate)):
            ts = tt + s * BEAT / arp_rate
            if ts < t1 - 0.05: place(mus, ts, pluck(n(ap[s % 4]), 0.45, 0.55), arpg * (0.8 if s % 2 else 1.0), pan=0.35 * np.sin(s * 1.3 + bar))
        for s in range(4):
            ts = tt + s * BEAT
            if ts >= t1 - 0.05: continue
            if s in (0, 2): place(mus, ts, bass(n(bn), BEAT * 0.9), bassg)
            if hats: place(mus, ts + BEAT / 2, hat(0.08, 0.8), 1.0, pan=0.2)
            if kicks and s in (0, 2): place(mus, ts, kick(0.5))
        tt += BAR; bar += 1
section_pulse(23.4, 35.5, prog2, hats=False)
cut(35.5, 36.0, 0.03, 0.08)
section_pulse(36.0, 40.4, prog2[2:] + prog2[:2], hats=True)
section_pulse(40.4, 49.0, prog2, hats=True)
cut(49.0, 49.6, 0.15, 0.3)
# Сцена 3: океан, триоли 84 bpm (49.6–65.2)
BEAT = 60 / 84; BAR = 4 * BEAT
prog3 = [(['D3', 'A3', 'F#4'], 'D2', ['D5', 'F#5', 'A5', 'F#5', 'A5', 'D6']), (['B2', 'F#3', 'D4'], 'B1', ['B4', 'D5', 'F#5', 'D5', 'F#5', 'B5']),
         (['G2', 'D3', 'B3'], 'G1', ['G4', 'B4', 'D5', 'B4', 'D5', 'G5']), (['A2', 'E3', 'C#4'], 'A1', ['A4', 'C#5', 'E5', 'C#5', 'E5', 'A5'])]
tt = 49.6; bar = 0
while tt < 61.0:
    pc, bn, ap = prog3[bar % 4]; d = min(BAR, 61.0 - tt)
    chord_pad(tt, d, pc, 0.9, 1600, att=0.8, rel=1.2)
    for s in range(12):
        ts = tt + s * BEAT / 3
        if ts < 61.0: place(mus, ts, pluck(n(ap[s % 6]), 0.7, 0.45), 0.42, pan=0.5 * np.sin(s * 0.9))
    place(mus, tt, bass(n(bn), BAR * 0.95, 0.05, 0.5), 0.55)
    tt += BAR; bar += 1
# 61.0–65.2: волна — низкий рокот и восходящая гармония
chord_pad(61.0, 3.3, ['D2', 'A2', 'D3', 'E3'], 0.9, 900, att=1.5, rel=0.8)
place(mus, 63.8, riser(1.4, 0.6, 150, 3000))
# Сцена 4: атмосфера, воздушные пэды (65.2–80.2)
prog4 = [(['E3', 'G3', 'B3', 'F#4'], 'E2'), (['C3', 'E3', 'G3', 'B3'], 'C2'), (['G2', 'B2', 'D3', 'A3'], 'G1'), (['D3', 'F#3', 'A3', 'E4'], 'D2')]
tt = 65.6; i = 0
while tt < 80.2:
    pc, bn = prog4[i % 4]; d = min(3.0, 80.2 - tt); chord_pad(tt, d, pc, 0.85, 2200, att=0.9, rel=1.2); place(mus, tt, bass(n(bn), d * 0.95, 0.3, 0.6), 0.45)
    for k, s in enumerate(['B5', 'E6', 'F#6']):
        if tt + 0.5 + k * 0.75 < 80.2: place(mus, tt + 0.5 + k * 0.75, bell(n(s) - (2 if i % 2 else 0), 2.0), 0.35, pan=0.4 * (k - 1))
    tt += 3.0; i += 1
cut(76.4, 77.0, 0.02, 0.1)
# 80.2–85.6: сильный ветер — пульс 120 bpm на E
for k in range(int(5.4 / 0.25)):
    ts = 80.2 + k * 0.25
    place(mus, ts, bass(n('E2') + (3 if (k // 8) % 2 else 0), 0.22, 0.005, 0.08), 0.6)
    if k % 2 == 0: place(mus, ts, kick(0.35))
    place(mus, ts + 0.125, hat(0.06, 0.7), 1.0, pan=-0.2)
chord_pad(80.2, 5.4, ['E3', 'B3', 'D4', 'G4'], 0.7, 2600, att=0.3, rel=0.4)
# Сцена 5: напряжение (85.6–109.6)
t = tarr(6.5); dr = np.sin(2 * np.pi * mtof(n('D2')) * t) + 0.6 * np.sin(2 * np.pi * mtof(n('D#2')) * t) + 0.3 * np.sin(2 * np.pi * mtof(n('A2')) * t)
dr *= np.minimum(1, t / 1.0) * (0.4 + 0.6 * t / 6.5)
place(mus, 85.6, lp(dr, 500) * 0.14)
for k in range(13):
    place(mus, 85.6 + k * 0.5, pluck(n('D4') + (1 if k % 4 == 3 else 0), 0.3, 0.3), 0.3 + 0.03 * k)
cut(92.1, 93.2, 0.01)
t = tarr(2.3); place(mus, 93.2, lp(np.sin(2 * np.pi * mtof(n('D2')) * t * (1 + 0.04 * np.sin(2 * np.pi * 6 * t))) * np.minimum(1, t / 0.3), 400) * 0.08)
place(mus, 95.8, saw_stab([n('B1'), n('B2'), n('F#3'), n('D4')], 0.9), 1.0)
cut(96.5, 97.2, 0.25)
BEAT = 0.6; BAR = 2.4
prog5 = [(['B2', 'D3', 'F#3'], 'B1', ['B4', 'D5', 'F#5', 'D5']), (['G2', 'B2', 'D3'], 'G1', ['G4', 'B4', 'D5', 'B4']),
         (['E3', 'G3', 'B3'], 'E2', ['E5', 'G5', 'B5', 'G5']), (['F#2', 'A#2', 'C#3'], 'F#1', ['F#4', 'A#4', 'C#5', 'A#4'])]
section_pulse(97.2, 104.1, prog5, padg=0.8, arpg=0.45, hats=True, kicks=True, bright=1500)
chord_pad(104.1, 2.0, ['B2', 'F#3', 'B3', 'D4'], 0.9, 2200, att=0.02, rel=0.8)
section_pulse(106.0, 109.4, prog5, padg=0.6, arpg=0.35, hats=False, kicks=False, bright=1300)
cut(109.3, 109.6, 0.3, 0.2)
# Сцена 6: спокойный финал, фортепиано 72 bpm (109.6–139.75)
BEAT = 60 / 72; BAR = 4 * BEAT
prog6 = [(['D3', 'A3', 'D4', 'F#4'], 'D2', ['F#5', 'E5', 'D5', 'A4']), (['C#3', 'A3', 'E4'], 'A1', ['E5', 'D5', 'C#5', 'A4']),
         (['B2', 'F#3', 'D4'], 'B1', ['D5', 'C#5', 'B4', 'F#4']), (['G2', 'D3', 'B3'], 'G1', ['B4', 'A4', 'G4', 'A4'])]
tt = 109.8; bar = 0
while tt < 131.6:
    pc, bn, mel = prog6[bar % 4]; d = min(BAR, 131.6 - tt)
    chord_pad(tt, d, pc, 0.7, 1300, att=1.0, rel=1.5)
    place(mus, tt, piano(n(bn) + 12, BAR + 0.5, 0.8), 0.9)
    for s, m in enumerate(pc[1:]): place(mus, tt + 0.03 * s, piano(n(m) + 12, BAR, 0.5), 0.6, pan=-0.2 + 0.2 * s)
    if bar >= 1:
        for s in range(4):
            if tt + s * BEAT < 131.6 and (bar % 2 == 1 or s % 2 == 0): place(mus, tt + s * BEAT, piano(n(mel[s]) + 12, 2.0, 0.7), 0.75, pan=0.25)
    tt += BAR; bar += 1
# конечная карточка: тоника Dadd9, длинное затухание
chord_pad(131.7, 6.0, ['D3', 'A3', 'E4', 'F#4', 'A4'], 0.9, 1500, att=0.4, rel=2.0)
for s, m in enumerate(['D3', 'A3', 'E4', 'F#4', 'A4', 'D5']): place(mus, 131.7 + 0.08 * s, piano(n(m) + 12, 6.0, 0.7), 0.7, pan=-0.3 + 0.12 * s)
fo = int(136.5 * SR); mus[fo:] *= np.linspace(1, 0, N - fo)[:, None] ** 1.5

# ───────── ЗВУКОВЫЕ ЭФФЕКТЫ ─────────
sfx = stereo()
S = lambda t0, sig, g=1.0, p=0.0: place(sfx, t0, sig, g, p)
# Сцена 1
S(0.0, lp(noise(9.3) * 0.08, 200) * np.minimum(1, tarr(9.3) / 2), 0.7)
S(1.0, whoosh(1.4, 200, 1200, 0.5, 0.5), 0.6, 0.5); S(2.4, whoosh(1.2, 250, 1500, 0.5, 0.5), 0.5, -0.4)
S(6.6, shimmer(0.7, 0.5), 0.7)
S(9.3, thud(1.3), 1.0)
S(11.8, ping(1175, 0.7), 1, -0.3); S(12.3, whoosh(0.25, 2000, 6000, 0.4, 0.6), 0.8, -0.3)
S(12.7, ping(1318, 0.7), 1, 0.3); S(13.2, whoosh(0.25, 2000, 6000, 0.4, 0.6), 0.8, 0.3)
S(13.75, whoosh(0.35, 300, 3000, 0.95, 0.7), 0.8); S(14.1, slam(1.1), 1.0)
S(15.3, whoosh(0.5, 400, 3000, 0.9, 0.5), 0.7); S(15.75, whoosh(0.5, 3000, 800, 0.2, 0.6), 0.8)
S(16.8, pop(0.8), 1, 0.4)
S(18.95, whoosh(0.4, 500, 5000, 0.85, 0.8), 0.9); S(19.3, ping(2637, 0.6, 0.8), 1)
S(19.8, thud(0.7, 60, 28, 2.0, 2.5), 0.9); S(19.8, wind_bed(3.6, 0.8, 0.6, 150, 900, 3) * np.minimum(1, tarr(3.6) / 0.5), 0.9)
S(23.0, whoosh(0.7, 300, 5000, 0.6, 1.0), 1.0)
# Сцена 2
S(24.2, ping(1568, 0.5), 1, -0.2); S(26.5, ping(1760, 0.5), 1, 0.2)
S(29.2, pop(0.8, 400, 900), 1); counter_ticks(29.25, 30.5, sfx, 0.8); S(30.5, ping(2093, 0.8, 0.9), 1)
S(32.4, whoosh(0.5, 400, 2000, 0.5, 0.4), 0.6)
S(35.5, thud(1.1, 110, 40, 6, 1.4), 1.0)
S(35.95, whoosh(0.4, 3000, 600, 0.3, 0.6), 0.7)
for t0, p in ((36.3, -0.5), (37.35, 0.0), (37.9, 0.5)): S(t0 - 0.05, whoosh(0.7, 300, 2500, 0.35, 0.6), 0.9, p)
for t0 in (36.0, 37.2, 37.8): S(t0, ping(1397, 0.35), 1)
S(38.6, beep(784, 0.12, 0.8), 1, -0.4)
S(40.1, whoosh(0.6, 500, 6000, 0.6, 0.8), 0.9)
for k in range(14): S(40.45 + k * 0.075, bell(96 + int(R.integers(0, 12)), 0.6), 0.35, float(R.uniform(-0.6, 0.6)))
S(41.4, pop(0.8, 450, 1000), 1); S(44.3, whoosh(0.3, 3000, 1200, 0.3, 0.4), 0.6, 0.6)
roll = lp(noise(3.9), 260) * 0.18; S(44.0, roll * np.minimum(1, tarr(3.9) / 0.3), 1.0)
for k in range(int(3.9 / 0.25)): S(44.0 + k * 0.25, clack(0.12), 1, -0.2 + 0.4 * k / 16)
S(45.0, ping(1568, 0.4), 1)
S(47.9, clack(1.0), 1.0); S(47.95, beep(659, 0.12, 0.7), 1, -0.3)
S(48.42, thud(0.55, 160, 70, 9, 0.6), 1.0, 0.3); S(48.2, ping(1760, 0.35), 1, 0.4)
S(48.95, whoosh(0.65, 300, 5000, 0.6, 1.0), 1.0)
# Сцена 3
S(49.4, splash(1.4, 1.1), 1.0); S(49.6, ocean_bed(11.4, 0.7) * np.minimum(1, tarr(11.4) / 1.0), 1.0)
S(54.0, ping(1318, 0.3), 1); S(55.1, beep(784, 0.12, 0.6), 1, -0.4); S(55.5, ping(1568, 0.4), 1, 0.4)
S(57.45, whoosh(0.4, 300, 1500, 0.6, 0.6), 0.8); S(57.7, splash(1.6, 1.0), 1.0, 0.3)
S(59.1, pop(0.7, 450, 1000), 1)
S(60.75, whoosh(0.5, 500, 6000, 0.7, 0.8), 0.9)
S(61.0, ocean_bed(4.2, 1.0) * np.minimum(1, tarr(4.2) / 0.3), 1.0)
rum = lp(noise(3.3), 120) * np.linspace(0.1, 1.0, int(3.3 * SR)) ** 1.5 * 0.9; S(61.0, rum, 1.0)
S(63.1, beep(880, 0.12, 0.7), 1); S(63.28, beep(698, 0.18, 0.7), 1)
S(64.3, whoosh(0.9, 200, 4000, 0.9, 0.9), 1.0); S(64.95, whoosh(0.5, 600, 6000, 0.6, 0.8), 0.8)
# Сцена 4
S(65.2, wind_bed(1.6, 1.0, 1.5, 300, 2500, 5) * np.sin(np.linspace(0, np.pi, int(1.6 * SR))), 1.0)
S(66.4, shimmer(0.8, 0.45, 88), 0.8)
S(65.2, wind_bed(15.0, 0.25, 0.15, 200, 1200, 6) * np.minimum(1, tarr(15.0) / 2), 1.0)
S(70.0, ping(1318, 0.45), 1); S(71.8, ping(1568, 0.45), 1)
S(76.4, thud(1.0, 100, 38, 5, 1.4), 1.0); S(76.45, beep(784, 0.12, 0.6), 1, -0.3)
S(77.0, wind_bed(3.2, 0.7, 0.8, 300, 2400, 8) * np.sin(np.linspace(0, np.pi, int(3.2 * SR))) ** 0.5, 1.0)
S(78.7, pop(0.7, 450, 1000), 1)
S(79.9, whoosh(0.6, 300, 5000, 0.6, 1.0), 1.0)
S(80.2, wind_bed(5.4, 1.7, 0.9, 250, 2600, 9) * np.minimum(1, tarr(5.4) / 0.2) * np.clip((5.4 - tarr(5.4)) / 0.4, 0, 1), 1.0)
S(81.2, ping(1175, 0.45), 1, 0.5)
S(84.4, whoosh(1.0, 300, 5000, 0.8, 1.0), 1.0)
# Сцена 5
for k in range(13): S(85.6 + k * 0.5, tick(0.35, 3000 if k % 2 else 2400), 1)
for k in range(5): S(87.1 + k, beep(1046 if k < 4 else 1318, 0.14, 0.9), 1); S(87.1 + k, ping(523, 0.3, 0.8), 1)
S(90.6, riser(1.5, 0.8, 150, 4000), 1.0)
S(92.1, boom(0.85), 1.0)
S(93.4, rewind(2.2, 0.8), 1.0)
S(95.8, slam(0.9), 1.0); S(95.8, pop(0.7, 900, 400), 1)
S(97.3, ping(1318, 0.4), 1, -0.4); S(98.1, ping(1568, 0.4), 1, 0.4)
S(97.2, ocean_bed(3.2, 0.6), 1.0); S(98.1, wind_bed(2.2, 0.7, 1.0, 300, 2000, 11), 1.0)
for k in range(5): S(100.5 + k * 0.6, whoosh(0.6, 200, 1200, 0.3, 0.45), 0.8, -0.6 + 0.3 * k)
S(103.8, whoosh(0.35, 300, 3000, 0.95, 0.6), 0.8)
e = slam(0.7); echo = np.zeros(len(e) + int(1.2 * SR))
for k, g in enumerate((1, 0.45, 0.22, 0.1)): o = int(k * 0.3 * SR); echo[o:o + len(e)] += e * g
S(104.1, echo, 1.0)
S(109.2, shimmer(0.8, 0.45), 0.8)
# Сцена 6
S(109.4, pop(0.5, 700, 1400), 1, 0.3); S(110.5, pop(1.0, 600, 1500), 1, 0.3); S(110.5, shimmer(0.6, 0.5, 91), 0.8, 0.3)
S(111.5, ping(1318, 0.4), 1)
S(115.8, wind_bed(2.4, 0.5, 0.7, 300, 2500, 13) * np.sin(np.linspace(0, np.pi, int(2.4 * SR))), 1.0); S(116.0, whoosh(1.8, 200, 3000, 0.7, 0.6), 0.8)
S(117.5, shimmer(0.8, 0.4, 86), 0.8)
S(124.0, ping(1175, 0.45), 1); S(126.2, riser(1.4, 0.5, 300, 3000), 1.0); S(127.6, bell(n('A6'), 3.0), 0.9); S(127.6, bell(n('D6'), 3.0), 0.7)
S(131.7, shimmer(1.0, 0.5, 86), 0.8); S(132.5, pop(0.6, 500, 1100), 1)

# ───────── РЕВЕРБЕРАЦИЯ ─────────
def make_ir(dur=2.6, decay=2.2, seed=1):
    rr = np.random.default_rng(seed); L = int(dur * SR); t = np.arange(L) / SR
    ir = rr.standard_normal((L, 2)) * np.exp(-t * decay)[:, None]
    ir = lp(ir, 5000); ir[:int(0.012 * SR)] = 0; return ir / np.sqrt((ir ** 2).sum(0))
def reverb(x, ir, wet):
    y = np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in range(2)], 1)
    return x + y * wet
mus = reverb(mus, make_ir(3.2, 1.6, 2), 0.35)
sfx = reverb(sfx, make_ir(1.6, 3.5, 3), 0.18)

# ───────── ГОЛОС И ДАКИНГ ─────────
w = wave.open(f'{ROOT}/audio/VO_master_timed_48k.wav'); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
vo = hp(vo, 80)
env = np.sqrt(np.maximum(lp(vo ** 2, 12), 0))
env = np.clip(env / 0.04, 0, 1)
# атака 40 мс, отпускание 450 мс
hop = 240; e = env[::hop]; sm = np.zeros_like(e); a_, r_ = np.exp(-hop / SR / 0.04), np.exp(-hop / SR / 0.45)
for i in range(1, len(e)): sm[i] = (a_ if e[i] > sm[i - 1] else r_) * sm[i - 1] + (1 - (a_ if e[i] > sm[i - 1] else r_)) * e[i]
duck = np.interp(np.arange(N), np.arange(len(sm)) * hop, sm)
mus_gain = 10 ** ((-11.0 * duck) / 20); sfx_gain = 10 ** ((-6.0 * duck) / 20)

def norm_rms(x, target):
    r = np.sqrt((x ** 2).mean()); return x * (target / max(r, 1e-9))
vo_rms = np.sqrt((vo[np.abs(vo) > 0.01] ** 2).mean())
mus = norm_rms(mus, vo_rms * 10 ** (-10 / 20))
sfx = norm_rms(sfx, vo_rms * 10 ** (-17 / 20))
mix = vo[:, None] * np.array([1.0, 1.0]) + mus * mus_gain[:, None] + sfx * sfx_gain[:, None]
# мягкий лимитер
pk = np.abs(mix).max(); print('premix peak', pk)
mix = np.tanh(mix / 0.95) * 0.95 if pk > 0.95 else mix

def write(path, x):
    x = np.clip(x, -1, 1); d = (x * 32767).astype(np.int16)
    ww = wave.open(path, 'wb'); ww.setnchannels(2 if x.ndim == 2 else 1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes(d.tobytes()); ww.close()
write(f'{ROOT}/audio/music_bed.wav', mus * 0.5)
write(f'{ROOT}/audio/sfx.wav', sfx * 0.5)
write(f'{ROOT}/audio/mix_premaster.wav', mix)
print('ok', N / SR)
