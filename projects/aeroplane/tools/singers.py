"""Split the vocal stem into sung lines and test whether there are two singers (pitch + timbre clustering)."""
import json, os, numpy as np, librosa
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
voc, sr = librosa.load(os.path.join(ROOT, "src_audio/sep/htdemucs/reel/vocals.wav"), sr=22050)
hop = sr // FPS
vdb = librosa.amplitude_to_db(librosa.feature.rms(y=voc, frame_length=hop * 2, hop_length=hop)[0])
floor, peak = np.percentile(vdb, 10), np.percentile(vdb, 92)
act = vdb > floor + 0.4 * (peak - floor)
lines, s = [], None
for i, a in enumerate(np.append(act, False)):
    if a and s is None: s = i
    if not a and s is not None: lines.append([s, i]); s = None
m = []
for a, b in lines:
    if m and a - m[-1][1] < 7: m[-1][1] = b   # gap < 0.23 s joins
    else: m.append([a, b])
lines = [l for l in m if l[1] - l[0] >= 8]
f0, vf, _ = librosa.pyin(voc, fmin=70, fmax=900, sr=sr, frame_length=2048, hop_length=hop)
mf = librosa.feature.mfcc(y=voc, sr=sr, n_mfcc=20, hop_length=hop)
feats, info = [], []
for a, b in lines:
    seg = f0[a:b]; seg = seg[~np.isnan(seg)]
    med = float(np.median(seg)) if len(seg) > 3 else np.nan
    feats.append(np.r_[mf[1:, a:b].mean(1), [np.log(med) * 10 if med == med else 0]])
    info.append({"t0": round(a / FPS, 2), "t1": round(b / FPS, 2), "f0": None if med != med else round(med)})
X = np.array(feats); X = (X - X.mean(0)) / (X.std(0) + 1e-6)
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
km = KMeans(2, n_init=20, random_state=0).fit(X)
sil = silhouette_score(X, km.labels_)
for i, l in enumerate(info): l["cluster"] = int(km.labels_[i])
for c in (0, 1):
    fs = [l["f0"] for l in info if l["cluster"] == c and l["f0"]]
    print(f"cluster {c}: {sum(1 for l in info if l['cluster']==c)} lines, f0 median {np.median(fs) if fs else None}")
print(f"silhouette {sil:.2f}  (below ~0.25 = no clear second voice)")
for l in info: print(l)
json.dump({"lines": info, "silhouette": float(sil)}, open(os.path.join(ROOT, "analysis/lines.json"), "w"), indent=1)
