# Original score (synthesised here, so no licence questions) + voice -> public/mix.wav
import json, wave, subprocess, numpy as np
SR = 48000; D = 58.94; n = int(D*SR); t = np.arange(n)/SR
L = json.load(open('lines_timed.json')); glitch = L[8]['start']-0.3; door = L[9]['start']; closer = L[10]['start']; cliff = L[11]['start']
m = np.zeros(n)
def env(a, b, fi, fo): return np.clip((t-a)/fi, 0, 1)*np.clip((b-t)/fo, 0, 1)
def drone(a, b, f, g):
    e = env(a, b, 1.5, 0.8); x = sum(np.sin(2*np.pi*f*k*(1+d)*t)/k**1.6 for k in (1,2,3) for d in (-0.003,0.003))
    return g*e*x*(0.8+0.2*np.sin(2*np.pi*0.13*t))
def box(at, f, g):   # one music-box note
    i = int(at*SR); k = np.arange(min(n-i, int(3*SR)))/SR
    if len(k) <= 0: return
    m[i:i+len(k)] += g*(np.sin(2*np.pi*f*k)*np.exp(-k*2.2)+0.35*np.sin(2*np.pi*f*2.76*k)*np.exp(-k*5)+0.15*np.sin(2*np.pi*f*5.4*k)*np.exp(-k*9))*np.minimum(k/0.003,1)
m += drone(0, glitch, 55, 0.14) + drone(glitch+1.0, D, 51.9, 0.17) + drone(door, D, 77.8, 0.05)
A4 = 440; note = lambda s: A4*2**(s/12)
tune = [0,3,7,5,3,-2,0,None,-5,0,3,2,0,-4,-5,None]
def phrase(a, b, step, g, shift=0):
    k, x = 0, a
    while x < b:
        s = tune[k % len(tune)]
        if s is not None: box(x, note(s+12+shift), g)
        k += 1; x += step
phrase(0.3, 4.0, 0.72, 0.075)
phrase(4.3, 15.0, 0.55, 0.055, -2)
phrase(15.3, glitch-0.6, 0.86, 0.07)
phrase(door+0.4, closer, 1.25, 0.05, -1)
phrase(closer, cliff-0.5, 0.95, 0.065, -1)
for i, f in enumerate([note(-12), note(-11), note(1)]): box(cliff+2.75, f, 0.11)
m *= 1 - 0.0*t
with wave.open('music_raw.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
def lufs(p):
    out = subprocess.run(['ffmpeg','-nostats','-i',p,'-af','ebur128','-f','null','-'], capture_output=True, text=True).stderr
    return float(out.split('Summary:')[1].split('I:')[1].split('LUFS')[0])
v, b = lufs('voice_tight.wav'), lufs('music_raw.wav'); gv = -14 - v; gb = (-14 - 17) - b
subprocess.run(['ffmpeg','-v','error','-y','-i','voice_tight.wav','-i','music_raw.wav','-filter_complex',
  f'[0]aresample={SR},volume={gv}dB,acompressor=threshold=-20dB:ratio=2.5,apad=whole_dur={D}[v];[1]volume={gb}dB[b];[v][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=5,aresample={SR},atrim=0:{D}','-ac','2','../public/mix.wav'], check=True)
print('voice', v, 'music', b, 'mix', lufs('../public/mix.wav'))
