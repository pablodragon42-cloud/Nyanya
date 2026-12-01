# Per-frame (30 fps) loudness envelope of the voiceover, used for lip sync.
import numpy as np, subprocess, json, sys
SR, FPS = 44100, 30
raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", "voice.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
hop = SR // FPS
n = len(x) // hop + 1
rms = np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2) + 1e-12) for i in range(n)])
db = 20 * np.log10(rms)
v = np.clip((db + 42) / 26, 0, 1)          # -42 dB -> 0, -16 dB -> 1
# slight smoothing so the mouth doesn't flicker
v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")
json.dump([round(float(a), 3) for a in v], open("env.json", "w"))
print(len(v), "frames", len(x) / SR, "s")
