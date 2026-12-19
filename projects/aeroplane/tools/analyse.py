"""Analyse the song: beats, downbeats, sections, vocal phrases, singer pitch, per-frame mouth envelope.
Writes analysis/song.json (summary) and analysis/mouth.json (per 30 fps frame visemes), plus a PNG overview."""
import json, sys, os
import numpy as np, librosa, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src_audio")
OUT = os.path.join(ROOT, "analysis"); os.makedirs(OUT, exist_ok=True)
FPS = 30

mix, sr = librosa.load(os.path.join(SRC, "reel.wav"), sr=22050, mono=True)
voc, _ = librosa.load(os.path.join(SRC, "sep/htdemucs/reel/vocals.wav"), sr=22050, mono=True)
mus, _ = librosa.load(os.path.join(SRC, "sep/htdemucs/reel/no_vocals.wav"), sr=22050, mono=True)
dur = len(mix) / sr

# ---- beats
tempo, beats = librosa.beat.beat_track(y=mus, sr=sr, units="time", tightness=120)
tempo = float(np.atleast_1d(tempo)[0])
onset_env = librosa.onset.onset_strength(y=mus, sr=sr)
# downbeat guess: phase of 4 with the strongest low-band energy
S = np.abs(librosa.stft(mus, n_fft=2048, hop_length=512))
freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
low = S[freqs < 150].sum(0)
bf = librosa.time_to_frames(beats, sr=sr, hop_length=512)
bf = np.clip(bf, 0, len(low) - 1)
phase = int(np.argmax([low[bf[p::4]].mean() if len(bf[p::4]) else 0 for p in range(4)]))
downbeats = beats[phase::4]

# ---- energy curve & sections (music energy, 0.5 s)
hop = int(sr * 0.5)
rms_mix = np.array([np.sqrt(np.mean(mix[i:i + hop] ** 2)) for i in range(0, len(mix), hop)])
rms_db = 20 * np.log10(rms_mix + 1e-6)
chroma = librosa.feature.chroma_cqt(y=mus, sr=sr)
mfcc = librosa.feature.mfcc(y=mix, sr=sr, n_mfcc=13)
feat = np.vstack([librosa.util.normalize(chroma, axis=1), librosa.util.normalize(mfcc, axis=1)])
bounds = librosa.segment.agglomerative(feat, 7)
bound_t = [float(t) for t in librosa.frames_to_time(bounds, sr=sr)]

# ---- vocal activity at 30 fps
vhop = sr // FPS
vr = np.array([np.sqrt(np.mean(voc[i:i + vhop] ** 2)) for i in range(0, len(voc), vhop)])
vdb = 20 * np.log10(vr + 1e-6)
floor = np.percentile(vdb, 10); peak = np.percentile(vdb, 92)
THR = floor + 0.4 * (peak - floor)
act = vdb > THR
print(f"vocal dB p10 {floor:.1f} p92 {peak:.1f} thr {THR:.1f}")
# smooth: fill gaps < 6 frames, drop blips < 4 frames
def runs(mask):
    out = []; s = None
    for i, m in enumerate(mask):
        if m and s is None: s = i
        if not m and s is not None: out.append([s, i]); s = None
    if s is not None: out.append([s, len(mask)])
    return out
r = runs(act); merged = []
for a, b in r:
    if merged and a - merged[-1][1] < 6: merged[-1][1] = b
    else: merged.append([a, b])
phr = [[a, b] for a, b in merged if b - a >= 4]
# phrases: split long runs at gaps >= 0.35s already handled; merge into phrases with gap < 0.5s
phrases = []
for a, b in phr:
    if phrases and a - phrases[-1][1] < 15: phrases[-1][1] = b
    else: phrases.append([a, b])

# ---- pitch per phrase (pyin on vocal stem)
f0, vflag, _ = librosa.pyin(voc, fmin=70, fmax=900, sr=sr, frame_length=2048, hop_length=vhop)
f0t = np.arange(len(f0)) / FPS
phr_info = []
for a, b in phrases:
    seg = f0[a:b]; seg = seg[~np.isnan(seg)]
    med = float(np.median(seg)) if len(seg) > 5 else None
    phr_info.append({"t0": a / FPS, "t1": b / FPS, "f0_med": med,
                     "voiced_share": float(len(seg) / max(1, b - a))})

# ---- mouth envelope + viseme class per frame
# openness from vocal loudness (dB mapped), shape from spectral centroid / rolloff of vocal stem
cent = librosa.feature.spectral_centroid(y=voc, sr=sr, hop_length=vhop)[0]
zcr = librosa.feature.zero_crossing_rate(voc, hop_length=vhop)[0]
n = min(len(vdb), len(cent), len(zcr), len(f0))
open_ = np.clip((vdb[:n] - THR) / max(3.0, peak - THR), 0, 1) ** 0.8
open_[~act[:n]] = 0
# attack/decay smoothing (fast open, slower close) like a real jaw
sm = np.zeros(n);
for i in range(n):
    prev = sm[i - 1] if i else 0
    k = 0.75 if open_[i] > prev else 0.45
    sm[i] = prev + (open_[i] - prev) * k
vis = []
for i in range(n):
    o = sm[i]
    if o < 0.08: v = "closed"
    elif zcr[i] > 0.18 and o < 0.5: v = "ss"          # s / sh / t : teeth
    elif cent[i] < 1100 and o > 0.25: v = "oo"        # round o/u
    elif cent[i] > 2200 and o > 0.25: v = "ee"        # wide e/i
    elif o > 0.55: v = "aa"
    else: v = "mid"
    vis.append(v)
mouth = [{"o": round(float(sm[i]), 3), "v": vis[i]} for i in range(n)]

song = {"duration": dur, "fps": FPS, "tempo": tempo, "beats": [float(b) for b in beats],
        "downbeats": [float(b) for b in downbeats], "section_bounds": bound_t,
        "energy_db_0p5s": [round(float(x), 1) for x in rms_db], "phrases": phr_info}
json.dump(song, open(os.path.join(OUT, "song.json"), "w"), indent=1)
json.dump(mouth, open(os.path.join(OUT, "mouth.json"), "w"))

print(f"duration {dur:.2f}s tempo {tempo:.1f} beats {len(beats)} downbeat phase {phase}")
print("sections:", [round(t, 1) for t in bound_t])
for p in phr_info:
    f = p['f0_med']; tag = "?" if f is None else ("LOW" if f < 200 else "HIGH")
    print(f"  phrase {p['t0']:6.2f}-{p['t1']:6.2f}  f0 {f if f is None else round(f)}  {tag}  voiced {p['voiced_share']:.2f}")

# overview png
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
fig, ax = plt.subplots(3, 1, figsize=(18, 8), sharex=True)
ax[0].plot(np.arange(len(rms_db)) * 0.5, rms_db); ax[0].set_ylabel("mix dB")
for t in bound_t: ax[0].axvline(t, color="r")
for t in downbeats: ax[0].axvline(t, color="g", alpha=.25)
ax[1].plot(np.arange(n) / FPS, sm); ax[1].set_ylabel("mouth")
for p in phr_info: ax[1].axvspan(p["t0"], p["t1"], color="orange", alpha=.2)
ax[2].plot(f0t, f0, ".", ms=2); ax[2].set_ylabel("vocal f0")
plt.tight_layout(); plt.savefig(os.path.join(OUT, "overview.png"), dpi=70)
