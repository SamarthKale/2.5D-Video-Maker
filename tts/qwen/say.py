r"""Local narration and dialogue with Qwen3-TTS 1.7B CustomVoice.

  C:\2.5D-Video-Maker\tts\qwen\venv\Scripts\python.exe C:\2.5D-Video-Maker\tts\qwen\say.py lines.json out.wav [line numbers to redo]

lines.json is a list, in playing order:
  [{"speaker": "Ryan", "instruct": "warm, fast storyteller", "text": "...", "pause": 0.12}]
"pause" (optional) is the silence after the line, in seconds.
English speakers: Ryan, Aiden. Also available: Vivian, Serena, Uncle_Fu, Dylan, Eric, Ono_Anna, Sohee.

Writes out.wav, one file per line in out_lines\, and out_timings.json with each line's start and end time.
To re-take only some lines, pass their numbers (from 0) after out.wav; the other takes are reused.
"""
import json
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

if len(sys.argv) < 3:
    sys.exit(__doc__)

lines = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out = Path(sys.argv[2]).resolve()
redo = {int(x) for x in sys.argv[3:]}
takes = out.parent / f"{out.stem}_lines"
takes.mkdir(parents=True, exist_ok=True)

t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    str(Path(__file__).resolve().parent / "model"),
    device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa",
)
load_s = time.time() - t0

parts, timings, pos, sr, t0 = [], [], 0, None, time.time()
for i, line in enumerate(lines):
    f = takes / f"{i:03d}.wav"
    if f.exists() and redo and i not in redo:
        audio, rate = sf.read(f, dtype="float32")
    else:
        wavs, rate = model.generate_custom_voice(
            text=line["text"], language=line.get("language", "English"),
            speaker=line["speaker"], instruct=line.get("instruct", ""),
            max_new_tokens=600,
        )
        audio = np.asarray(wavs[0], dtype=np.float32)
        sf.write(f, audio, rate)
    sr = sr or rate
    gap = np.zeros(int(line.get("pause", 0.12) * sr), np.float32)
    timings.append({"i": i, "speaker": line["speaker"], "text": line["text"],
                    "start": round(pos / sr, 3), "end": round((pos + len(audio)) / sr, 3)})
    parts += [audio, gap]
    pos += len(audio) + len(gap)
    print(f"line {i} {line['speaker']}: {len(audio) / sr:.1f}s", flush=True)

sf.write(out, np.concatenate(parts), sr)
out.with_name(out.stem + "_timings.json").write_text(json.dumps(timings, indent=2), encoding="utf-8")
gen_s = time.time() - t0
print(f"{out}  audio {pos / sr:.1f}s | model load {load_s:.0f}s | generation {gen_s:.0f}s "
      f"| peak VRAM {torch.cuda.max_memory_reserved() / 2**30:.1f} GB")
