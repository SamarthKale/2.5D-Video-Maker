# Part 3 score (synthesised, original) + voice -> public/mix.wav. Sweet music box by day, drone and a radio hum at night, a pulse for the chase, a held chord under the question.
import json, wave, subprocess, numpy as np
SR = 48000; D = 89.57; n = int(D*SR); t = np.arange(n)/SR
L = json.load(open('lines_timed.json')); W = json.load(open('../src/words.json'))
st = lambda i: L[i]['start']; en = lambda i: L[i]['end']
rng = np.random.default_rng(11)
m = np.zeros(n)
def env(a, b, fi, fo): return np.clip((t-a)/fi, 0, 1)*np.clip((b-t)/fo, 0, 1)
def drone(a, b, f, g):
    e = env(a, b, 1.5, 1.2); x = sum(np.sin(2*np.pi*f*k*(1+d)*t)/k**1.6 for k in (1,2,3) for d in (-0.003,0.003))
    return g*e*x*(0.8+0.2*np.sin(2*np.pi*0.11*t))
def box(at, f, g):
    i = int(at*SR); k = np.arange(min(n-i, int(3*SR)))/SR
    if len(k) <= 0: return
    m[i:i+len(k)] += g*(np.sin(2*np.pi*f*k)*np.exp(-k*2.2)+0.35*np.sin(2*np.pi*f*2.76*k)*np.exp(-k*5)+0.15*np.sin(2*np.pi*f*5.4*k)*np.exp(-k*9))*np.minimum(k/0.003,1)
note = lambda s: 440*2**(s/12)
sweet = [0,4,7,12,9,7,4,2,0,4,7,5,4,2,0,None]
dark  = [0,3,7,5,3,-2,0,None,-5,0,3,2,0,-4,-5,None]
def phrase(a, b, step, g, tune, shift=0):
    k, x = 0, a
    while x < b:
        s = tune[k % len(tune)]
        if s is not None: box(x, note(s+12+shift), g)
        k += 1; x += step
def thump(at, g):
    i = int(at*SR); k = np.arange(min(n-i, int(0.5*SR)))/SR
    if len(k) > 0: m[i:i+len(k)] += g*np.sin(2*np.pi*(52+40*np.exp(-k*30))*k)*np.exp(-k*11)
m += drone(0, st(5)-0.2, 55, 0.07)
phrase(0.3, st(5)-0.4, 0.6, 0.07, sweet)                 # the love montage: sweet and a little too bright
m += drone(st(5), st(8), 51.9, 0.15)                     # night
phrase(st(5)+0.8, st(6)-0.3, 1.5, 0.04, dark, -3)
hv = env(st(6)-0.6, st(7)-0.35, 2.0, 0.25)               # the hive, cut just before the counting voice
hum = sum(np.sin(2*np.pi*(95+rng.uniform(-30,60))*t+rng.uniform(0,6))*(0.5+0.5*np.sin(2*np.pi*rng.uniform(0.05,0.4)*t+rng.uniform(0,6))) for _ in range(40))/16
noise = rng.standard_normal(n); bpn = np.convolve(noise, np.ones(40)/40, 'same') - np.convolve(noise, np.ones(400)/400, 'same')
static = bpn*(0.35+0.65*(np.sin(2*np.pi*3.1*t)*np.sin(2*np.pi*0.7*t)>0.55))
m += hv*(0.55*hum + 0.35*static)
m += env(st(7)-0.3, en(7)+0.3, 0.2, 0.4)*0.04*static     # a thin radio hiss under the counting
m += drone(en(7), st(9)+0.5, 46, 0.12)
phrase(st(8)+0.3, st(9)-0.2, 1.2, 0.05, dark, -2)        # morning, wrong
# the chase: a pulse that speeds up
a, b = st(9), st(10)-0.2; x, bpm = a, 96.0
while x < b:
    thump(x, 0.5*min(1, (x-a)/1.5+0.3)); x += 60/bpm; bpm = min(150, bpm+3.5)
m += env(st(9), st(10), 0.6, 0.3)*0.012*static
m += drone(st(10), D, 73.4, 0.05)
phrase(st(11)+0.3, st(12)-0.2, 1.3, 0.04, dark, -4)
# the question: a held minor chord that swells and stays
ch = env(st(12)-0.3, D-0.6, 2.0, 1.0)*(0.045*np.sin(2*np.pi*note(-24)*t)+0.03*np.sin(2*np.pi*note(-21)*t)+0.025*np.sin(2*np.pi*note(-17)*t))
m += ch
with wave.open('music_raw.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
def lufs(p):
    out = subprocess.run(['ffmpeg','-nostats','-i',p,'-af','ebur128','-f','null','-'], capture_output=True, text=True).stderr
    return float(out.split('Summary:')[1].split('I:')[1].split('LUFS')[0])
v, bb = lufs('voice_tight.wav'), lufs('music_raw.wav'); gv = -14 - v; gb = (-14 - 17) - bb
subprocess.run(['ffmpeg','-v','error','-y','-i','voice_tight.wav','-i','music_raw.wav','-filter_complex',
  f'[0]aresample={SR},volume={gv}dB,acompressor=threshold=-20dB:ratio=2.5,apad=whole_dur={D}[v];[1]volume={gb}dB[b];[v][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=5,aresample={SR},atrim=0:{D}','-ac','2','../public/mix.wav'], check=True)
print('voice', v, 'music', bb, 'mix', lufs('../public/mix.wav'))
