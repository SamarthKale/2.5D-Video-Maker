"""Word timings from the vocal stem (faster-whisper). Used only for syllable timing; text stays in the file, never shown."""
import json, os, sys
from faster_whisper import WhisperModel
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = WhisperModel("medium", device="cuda", compute_type="float16")
import librosa
audio, _ = librosa.load(os.path.join(ROOT, "src_audio/sep/htdemucs/reel/vocals.wav"), sr=16000, mono=True)
segs, info = m.transcribe(audio, word_timestamps=True,
                          vad_filter=False, beam_size=5)
words = []
for s in segs:
    for w in s.words:
        words.append({"t0": round(w.start, 2), "t1": round(w.end, 2), "w": w.word.strip(), "p": round(w.probability, 2)})
json.dump({"lang": info.language, "lang_p": info.language_probability, "words": words},
          open(os.path.join(ROOT, "analysis/words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("language", info.language, round(info.language_probability, 2), "words", len(words))
# print only timing density per 4 s, no text
import collections
c = collections.Counter(int(w["t0"] // 4) * 4 for w in words)
print({k: c[k] for k in sorted(c)})
