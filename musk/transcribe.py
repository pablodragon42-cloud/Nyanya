# Word-level timestamps of the voice-over (faster-whisper), saved to words.json
import json, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
raw = subprocess.run(["ffmpeg","-v","quiet","-i","voice.mp3","-f","f32le","-ac","1","-ar","16000","-"], capture_output=True).stdout
audio = np.frombuffer(raw, np.float32)
segs, info = m.transcribe(audio, language="ru", word_timestamps=True, beam_size=5,
                          initial_prompt="Представь, что ты родился сыном Илона Маска. X Æ A-Xii. Экс Эш Эй Твелв. Tesla.")
words = []
for s in segs:
    print(f"[{s.start:6.2f} {s.end:6.2f}] {s.text}")
    for w in s.words:
        words.append({"w": w.word.strip(), "a": round(w.start, 3), "b": round(w.end, 3), "p": round(w.probability, 2)})
json.dump(words, open("words.json", "w"), ensure_ascii=False, indent=0)
