# Trim each take by audio level, cap internal pauses, join with directed gaps, then get word timings aligned to the script.
import json, subprocess, re, difflib, wave, numpy as np
SR = 24000
def load(p, sr=SR):
    raw = subprocess.run(['ffmpeg','-v','quiet','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
TEMPO = [1.04,1.07,1.04,1.04,1.0,1.14,1.09,1.42,1.16,1.12,1.04,1.0]
def stretch(a, k):
    if k == 1: return a
    out = subprocess.run(['ffmpeg','-v','quiet','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={k}','-f','f32le','-'], input=a.tobytes(), capture_output=True).stdout
    return np.frombuffer(out, np.float32).copy()
def tighten(a, cap):
    h = SR//100
    rms = np.sqrt(np.convolve(a*a, np.ones(2*h)/(2*h), 'same'))
    on = rms > max(0.006, rms.max()*0.02)
    idx = np.where(on)[0]; a = a[max(0, idx[0]-int(.05*SR)): idx[-1]+int(.12*SR)]; on = on[max(0, idx[0]-int(.05*SR)): idx[-1]+int(.12*SR)]
    out, i, n = [], 0, len(a)
    edges = np.flatnonzero(np.diff(on.astype(int)))+1
    for s, e in zip(np.r_[0, edges], np.r_[edges, n]):
        seg = a[s:e]
        if not on[s] and s > 0 and e < n and len(seg) > cap*SR:
            k = int(cap*SR/2); f = int(.005*SR)
            l, r = seg[:k].copy(), seg[-k:].copy(); l[-f:] *= np.linspace(1,0,f); r[:f] *= np.linspace(0,1,f); seg = np.r_[l, r]
        out.append(seg)
    return np.concatenate(out)
L = json.load(open('lines.json', encoding='utf-8'))
L[11]['text'] = "Aarav? Baby... it's me."
caps = [.22,.18,.16,.28,.14,.26,.22,.18,.26,.28,.28,.5]
gaps = [.40,.12,.16,.10,.35,.15,.12,.95,.16,.16,1.00,0.80]
parts, lines, pos = [], [], int(.10*SR)
parts.append(np.zeros(pos, np.float32))
for i, l in enumerate(L):
    a = stretch(tighten(load(f'raw_lines/{i:03d}.wav'), caps[i]), TEMPO[i])
    lines.append(dict(i=i, speaker=l['speaker'], text=l['text'], start=pos/SR, end=(pos+len(a))/SR))
    g = np.zeros(int(gaps[i]*SR), np.float32); parts += [a, g]; pos += len(a)+len(g)
x = np.concatenate(parts)
with wave.open('voice_tight.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
a16 = load('voice_tight.wav', 16000)
words = []
for L_ in lines:   # per line, so words can't drift across lines
    s0, s1 = int(L_['start']*16000), int(L_['end']*16000)
    seg, _ = m.transcribe(a16[s0:s1], word_timestamps=True, initial_prompt=L_['text'])
    heard = [(w.word.strip(), L_['start']+w.start, L_['start']+w.end) for s in seg for w in s.words]
    want = L_['text'].split()
    norm = lambda z: re.sub(r'[^a-z]','', z.lower().replace('gray','grey'))
    sm = difflib.SequenceMatcher(a=[norm(z) for z in want], b=[norm(h[0]) for h in heard], autojunk=False)
    t = [None]*len(want)
    for b in sm.get_matching_blocks():
        for k in range(b.size): t[b.a+k] = heard[b.b+k][1:]
    miss = sum(v is None for v in t)
    for k in range(len(want)):   # interpolate anything whisper spelled differently
        if t[k] is None:
            lo = t[k-1][1] if k and t[k-1] else L_['start']
            nx = next((t[j][0] for j in range(k+1, len(want)) if t[j]), L_['end'])
            cnt = next((j for j in range(k+1, len(want)) if t[j]), len(want)) - k
            t[k] = (lo, lo+(nx-lo)/cnt)
    for z,(s,e) in zip(want,t): words.append(dict(w=z, s=round(s,3), e=round(e,3), line=L_['i']))
    print(L_['i'], f"{L_['start']:6.2f}-{L_['end']:6.2f}", L_['speaker'], 'unmatched', miss, '|', ' '.join(h[0] for h in heard))
json.dump(words, open('../src/words.json','w'), indent=0)
json.dump(lines, open('lines_timed.json','w'), indent=1)
print('total', len(x)/SR, 'words', len(words))
