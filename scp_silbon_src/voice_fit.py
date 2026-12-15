# Shorten long pauses in the voiceover, then time-stretch it (pitch kept) so it ends at TARGET seconds.
import numpy as np, subprocess, sys
SR = 44100
TARGET_END = 58.6     # voice must end here; the rest of the 60 s is the final title card
KEEP_PAUSE = 0.24     # every pause longer than this is shortened to it
def load(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                        capture_output=True, check=True).stdout, dtype=np.float32).copy()
x = load("voice_src.mp3")
hop = int(0.01 * SR)
n = len(x) // hop
rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms)
quiet = db < -40
# find quiet runs
segs, i = [], 0
while i < n:
    if quiet[i]:
        j = i
        while j < n and quiet[j]: j += 1
        segs.append((i, j)); i = j
    else: i += 1
out, pos = [], 0
fade = int(0.01 * SR)
for a, b in segs:
    a_s, b_s = a * hop, b * hop
    if a_s == 0: # leading silence: keep 0.25 s
        out.append(x[max(0, b_s - int(0.25 * SR)):b_s]); pos = b_s; continue
    if (b - a) * 0.01 > KEEP_PAUSE:
        out.append(x[pos:a_s])
        keep = int(KEEP_PAUSE * SR)
        h = keep // 2
        out.append(np.concatenate([x[a_s:a_s + h], x[b_s - (keep - h):b_s]]))
        pos = b_s
out.append(x[pos:])
y = np.concatenate(out)
# trim trailing silence
nz = np.nonzero(np.abs(y) > 0.003)[0]
y = y[:nz[-1] + int(0.05 * SR)]
L = len(y) / SR
tempo = L / TARGET_END
print(f"after pause trim: {L:.2f}s  tempo={tempo:.3f}")
y.astype(np.float32).tofile("/tmp/claude-0/s/070009955644/scratchpad/v_trim.f32")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "/tmp/claude-0/s/070009955644/scratchpad/v_trim.f32",
                "-af", f"rubberband=tempo={tempo:.5f}:formant=preserved:pitchq=quality:transients=crisp", "-ar", str(SR), "voice_fit.wav"], check=True)
print(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "voice_fit.wav"], capture_output=True, text=True).stdout)
