# Part 2 score (synthesised, original) + voice -> public/mix.wav. Sparse: music box by day, drone, a radio-hum bed for the hive, dread under the last line.
import json, wave, subprocess, numpy as np
SR = 48000; D = 59.55; n = int(D*SR); t = np.arange(n)/SR
L = json.load(open('lines_timed.json')); W = json.load(open('../src/words.json'))
hum_w = next(w for w in W if w['line']==6 and w['w'].lower().startswith('hum'))['s']
night = L[6]['start']; sorrow = L[7]['start']; whisper = L[8]['start']; lastl = L[9]['start']; stuck = next(w for w in W if w['line']==10 and w['w'].lower().startswith('stuck'))['s']
rng = np.random.default_rng(7)
m = np.zeros(n)
def env(a, b, fi, fo): return np.clip((t-a)/fi, 0, 1)*np.clip((b-t)/fo, 0, 1)
def drone(a, b, f, g):
    e = env(a, b, 1.5, 1.0); x = sum(np.sin(2*np.pi*f*k*(1+d)*t)/k**1.6 for k in (1,2,3) for d in (-0.003,0.003))
    return g*e*x*(0.8+0.2*np.sin(2*np.pi*0.11*t))
def box(at, f, g):
    i = int(at*SR); k = np.arange(min(n-i, int(3*SR)))/SR
    if len(k) <= 0: return
    m[i:i+len(k)] += g*(np.sin(2*np.pi*f*k)*np.exp(-k*2.2)+0.35*np.sin(2*np.pi*f*2.76*k)*np.exp(-k*5)+0.15*np.sin(2*np.pi*f*5.4*k)*np.exp(-k*9))*np.minimum(k/0.003,1)
note = lambda s: 440*2**(s/12)
tune = [0,3,7,5,3,-2,0,None,-5,0,3,2,0,-4,-5,None]
def phrase(a, b, step, g, shift=0):
    k, x = 0, a
    while x < b:
        s = tune[k % len(tune)]
        if s is not None: box(x, note(s+12+shift), g)
        k += 1; x += step
m += drone(0, night-0.2, 55, 0.12)
phrase(0.4, night-1.0, 0.8, 0.06)                        # morning: a music box, a little too gentle
# the hive: a thousand radios. Detuned hum carriers, slow tremolo, band-limited static, bits of tuning whine.
hv = env(hum_w-0.8, sorrow-0.2, 1.8, 1.2)
hum = sum(np.sin(2*np.pi*(95+rng.uniform(-30,60))*t+rng.uniform(0,6))*(0.5+0.5*np.sin(2*np.pi*rng.uniform(0.05,0.4)*t+rng.uniform(0,6))) for _ in range(40))/16
noise = rng.standard_normal(n); b, a_ = np.ones(40)/40, [1]
bpn = np.convolve(noise, np.ones(40)/40, 'same') - np.convolve(noise, np.ones(400)/400, 'same')
static = bpn*(0.35+0.65*(np.sin(2*np.pi*3.1*t)*np.sin(2*np.pi*0.7*t)>0.55))
whine = sum(0.25*np.sin(2*np.pi*(700+500*np.sin(2*np.pi*r*t+q))*t)*(np.sin(2*np.pi*rng.uniform(0.2,0.6)*t+q)>0.93) for r, q in ((0.13,1),(0.21,3),(0.09,5)))
m += hv*(0.55*hum + 0.35*static + 0.05*whine)
m += drone(night, D, 51.9, 0.15)
phrase(sorrow+0.2, whisper, 1.3, 0.05, -1)                # her sorrow: sparse, lower
m += drone(whisper, D, 77.8, 0.05)
phrase(lastl, stuck-0.4, 1.15, 0.05, -2)
m *= 1 - 0.7*env(whisper+0.2, whisper+0.4, 0.2, 3.0)*0   # (kept simple: the whisper sits on the drone)
with wave.open('music_raw.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
def lufs(p):
    out = subprocess.run(['ffmpeg','-nostats','-i',p,'-af','ebur128','-f','null','-'], capture_output=True, text=True).stderr
    return float(out.split('Summary:')[1].split('I:')[1].split('LUFS')[0])
v, bb = lufs('voice_tight.wav'), lufs('music_raw.wav'); gv = -14 - v; gb = (-14 - 17) - bb
subprocess.run(['ffmpeg','-v','error','-y','-i','voice_tight.wav','-i','music_raw.wav','-filter_complex',
  f'[0]aresample={SR},volume={gv}dB,acompressor=threshold=-20dB:ratio=2.5,apad=whole_dur={D}[v];[1]volume={gb}dB[b];[v][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=5,aresample={SR},atrim=0:{D}','-ac','2','../public/mix.wav'], check=True)
print('voice', v, 'music', bb, 'mix', lufs('../public/mix.wav'))
