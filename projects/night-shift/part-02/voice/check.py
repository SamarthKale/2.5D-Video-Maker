# transcribe each line take and compare with the script
import json, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('base.en', device='cpu', compute_type='int8')
L = json.load(open('lines.json', encoding='utf-8'))
for i, l in enumerate(L):
    raw = subprocess.run(['ffmpeg','-v','quiet','-i',f'raw_lines/{i:03d}.wav','-ac','1','-ar','16000','-f','f32le','-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    s, _ = m.transcribe(a)
    print(i, f'{len(a)/16000:5.1f}s', ''.join(x.text for x in s).strip())
