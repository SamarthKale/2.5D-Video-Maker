r"""Local narration with Kokoro (free, offline).

  venv\Scripts\python say.py "Text to read" out.wav [voice] [speed]
  venv\Scripts\python say.py script.txt out.wav am_michael 1.1
"""
import sys
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

if len(sys.argv) < 3:
    sys.exit(__doc__)

src, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
text = Path(src).read_text(encoding="utf-8") if src.lower().endswith(".txt") else src

here = Path(__file__).resolve().parent
k = Kokoro(str(here / "kokoro-v1.0.onnx"), str(here / "voices-v1.0.bin"))
lang = "en-gb" if voice[0] == "b" else "en-us"
audio, sr = k.create(text, voice=voice, speed=speed, lang=lang)
Path(out).resolve().parent.mkdir(parents=True, exist_ok=True)
sf.write(out, audio, sr)
print(f"{out}  {len(audio) / sr:.1f}s  voice={voice} speed={speed}")
