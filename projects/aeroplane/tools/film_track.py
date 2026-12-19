"""Per-frame performance track for the film: jaw, mouth shape, syllable hits, pitch (normalised), plus beats/downbeats/sections.
Writes film/src/track.json."""
import json, os, numpy as np, librosa
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
song = json.load(open(os.path.join(ROOT, "analysis/song.json")))
mouth = json.load(open(os.path.join(ROOT, "analysis/mouth.json")))
voc, sr = librosa.load(os.path.join(ROOT, "src_audio/sep/htdemucs/reel/vocals.wav"), sr=22050)
hop = sr // FPS
n = len(mouth)
# syllable onsets on the vocal stem -> a jaw "hit" envelope so articulation is crisp
oenv = librosa.onset.onset_strength(y=voc, sr=sr, hop_length=hop)
ons = librosa.onset.onset_detect(onset_envelope=oenv, sr=sr, hop_length=hop, units="frames", backtrack=True, delta=0.08)
hit = np.zeros(n)
for f in ons:
    for k in range(5):
        if f + k < n: hit[f + k] = max(hit[f + k], [1, .8, .5, .25, .1][k])
# pitch normalised 0..1 over the singer's range (for brows / head lift)
f0, vf, _ = librosa.pyin(voc, fmin=70, fmax=600, sr=sr, frame_length=2048, hop_length=hop)
f0 = f0[:n]
st = 12 * np.log2(np.where(np.isnan(f0), np.nan, f0) / 110)
lo, hi = np.nanpercentile(st, 5), np.nanpercentile(st, 95)
p = np.clip((st - lo) / (hi - lo), 0, 1)
# fill gaps by holding last value, then smooth
last = 0.4; pf = np.zeros(n)
for i in range(n):
    if not np.isnan(p[i]): last = p[i]
    pf[i] = last
pf = np.convolve(pf, np.ones(7) / 7, mode="same")
# sustained notes: voiced, loud, pitch steady for >= 0.4 s -> eyes may close
steady = np.zeros(n)
for i in range(n):
    a = max(0, i - 6); b = min(n, i + 6)
    seg = st[a:b]
    if np.sum(~np.isnan(seg)) >= 10 and np.nanstd(seg) < 0.6 and mouth[i]["o"] > 0.3: steady[i] = 1
vis_code = {"closed": 0, "mid": 1, "aa": 2, "oo": 3, "ee": 4, "ss": 5}
jaw = []
for i in range(n):
    o = mouth[i]["o"]
    j = min(1.0, o * 0.85 + 0.25 * hit[i] * (o > 0.05))
    jaw.append(round(j, 3))
out = {"fps": FPS, "duration": song["duration"], "tempo": song["tempo"], "beats": song["beats"], "downbeats": song["downbeats"],
       "sections": song["section_bounds"],
       "jaw": jaw, "vis": [vis_code[m["v"]] for m in mouth], "pitch": [round(float(x), 3) for x in pf],
       "hold": [int(x) for x in steady], "hit": [round(float(x), 2) for x in hit]}
json.dump(out, open(os.path.join(ROOT, "film/src/track.json"), "w"))
print("frames", n, "onsets", len(ons), "sustained frames", int(steady.sum()))
print("downbeats:", [round(x, 2) for x in song["downbeats"]])
