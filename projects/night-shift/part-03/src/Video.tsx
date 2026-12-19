import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender, getInputProps } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { Scene } from './Scene';
import { FPS, T, clamp, cutOf, shotNo, isPOV, rnd } from './cues';
import words from './words.json';

const inter = loadInter('normal', { weights: ['700', '900'] });

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const W = words as { w: string; s: number; e: number }[];
  let i = -1;
  for (let k = 0; k < W.length; k++) { if (W[k].s <= t + 0.02) i = k; else break; }
  if (i < 0) return null;
  const nextS = i + 1 < W.length ? W[i + 1].s : W[i].e + 0.3;
  if (t > Math.min(W[i].e + 0.35, nextS)) return null;
  const pop = Math.min(1, (t - W[i].s + 0.02) / 0.07);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1150, textAlign: 'center' }}>
      <span style={{
        display: 'inline-block', transform: `scale(${0.82 + 0.18 * pop})`,
        fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 66, lineHeight: 1.1, color: '#fff',
        WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', textShadow: '0 4px 12px rgba(0,0,0,0.45)',
      }}>{W[i].w.replace(/["“”]/g, '').replace(/[.,!?:;]+$/, '')}</span>
    </div>
  );
};

// her eyes: clouded at the edges, bloodshot, a slow blink
const ZombieEyes: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (!isPOV(n)) return null;
  const u = t - cutOf(n);
  const open = 1;
  const blinkAt = 4.6, b = Math.max(0, 1 - Math.abs(u - blinkAt) / 0.16);
  const lid = Math.max(1 - open, b) * 980;
  const veins = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2, R = 1130, x = 540 + Math.cos(a) * R * 0.62, y = 960 + Math.sin(a) * R, L = 200 + rnd(i) * 300;
    const dx = -Math.cos(a), dy = -Math.sin(a), k = (rnd(i + 3) - 0.5) * 220;
    return <g key={i} stroke="#9A0E18" fill="none" strokeLinecap="round" opacity={0.75}>
      <path d={`M${x} ${y} Q${x + dx * L * 0.5 - dy * k} ${y + dy * L * 0.5 + dx * k} ${x + dx * L} ${y + dy * L}`} strokeWidth={5 + rnd(i + 1) * 5} />
      <path d={`M${x + dx * L * 0.45} ${y + dy * L * 0.45} q${dx * L * 0.3 + dy * 90} ${dy * L * 0.3 - dx * 90} ${dx * L * 0.55 + dy * 130} ${dy * L * 0.55 - dx * 130}`} strokeWidth={3} />
    </g>;
  });
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(190,205,180,0.06) 40%, rgba(170,185,160,0.38) 66%, rgba(70,10,16,0.72) 88%, rgba(30,0,4,0.94) 100%)' }} />
    <svg width={1080} height={1920} style={{ position: 'absolute', filter: 'blur(2.5px)' }}>{veins}</svg>
    <div style={{ position: 'absolute', left: -100, right: -100, top: -100, height: 100 + lid, background: '#0A0204', borderRadius: '0 0 50% 50% / 0 0 120px 120px', filter: 'blur(14px)' }} />
    <div style={{ position: 'absolute', left: -100, right: -100, bottom: -100, height: 100 + lid, background: '#0A0204', borderRadius: '50% 50% 0 0 / 120px 120px 0 0', filter: 'blur(14px)' }} />
  </AbsoluteFill>;
};

// the swap: torn scanlines and colour blocks
const Glitch: React.FC<{ t: number; frame: number; c: number; pre?: number; post?: number; mx?: number }> = ({ t, frame, c, pre = 0.42, post = 0.55, mx = 0.9 }) => {
  const k = t < c ? clamp((t - (c - pre)) / pre) : clamp(1 - (t - c) / post);
  if (k <= 0.01) return null;
  return <AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: '#05010A', opacity: k ** 2 * mx }} />
    {Array.from({ length: 34 }, (_, i) => {
      const r = rnd(i * 13 + frame), h = 6 + rnd(i + frame * 3) ** 2 * 130;
      return <div key={i} style={{ position: 'absolute', top: rnd(i * 7 + frame * 5) * 1920, left: (r - 0.5) * 500, width: 500 + rnd(i + frame) * 900, height: h,
        background: ['#FF2A55', '#19F0E0', '#FFFFFF', '#0A0012', '#7A3BFF'][(i + frame) % 5], opacity: k * (0.25 + 0.6 * rnd(i + 2 + frame)), mixBlendMode: i % 3 ? 'screen' : 'normal' }} />;
    })}
  </AbsoluteFill>;
};

const MemoCard: React.FC<{ t: number; start: number; len: number; label: string; tag: string; top?: number }> = ({ t, start, len, label, tag, top = 230 }) => {
  const k = clamp((t - start + 0.2) / 0.3), pos = Math.max(0, t - start);
  return <div style={{ position: 'absolute', left: 150, right: 150, top, opacity: k, transform: `translateY(${(1 - k) * -30}px)` }}>
    <div style={{ background: 'rgba(14,12,22,0.9)', borderRadius: 34, padding: '22px 28px', border: '3px solid rgba(255,255,255,0.18)', fontFamily: inter.fontFamily }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ffd1dd', fontWeight: 900, fontSize: 30, letterSpacing: 4 }}><span>{label}</span><span>0:{String(Math.min(9, Math.floor(pos))).padStart(2, '0')} / 0:{String(Math.round(len)).padStart(2, '0')}</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 110, marginTop: 14 }}>
        {Array.from({ length: 34 }, (_, i) => { const played = i / 34 < pos / len; const h = 14 + 80 * Math.abs(Math.sin(i * 1.7 + 3) * Math.sin(i * 0.43 + t * (played ? 9 : 0))); return <div key={i} style={{ flex: 1, height: h, borderRadius: 6, background: played ? '#FF6B8E' : 'rgba(255,255,255,0.28)' }} />; })}
      </div>
      <div style={{ color: '#fff', fontWeight: 900, fontSize: 30, marginTop: 10, opacity: 0.85 }}>{tag}</div>
    </div></div>;
};

const Card: React.FC<{ n: string; txt: string; top: number; k: number; hi: boolean }> = ({ n, txt, top, k, hi }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, top, opacity: k, transform: `translateX(${(1 - k) * -120}px)`, display: 'flex', alignItems: 'center', gap: 26, padding: '20px 30px', borderRadius: 30,
    background: 'rgba(8,4,10,0.88)', border: `5px solid ${hi ? '#FFD23A' : 'rgba(255,255,255,0.22)'}`, fontFamily: inter.fontFamily, fontWeight: 900, color: '#fff' }}>
    <div style={{ width: 92, height: 92, borderRadius: 46, background: hi ? '#FFD23A' : '#FF3B4E', color: '#120a10', fontSize: 62, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    <div style={{ fontSize: 56, letterSpacing: 2 }}>{txt}</div>
  </div>
);

const Titles: React.FC<{ t: number }> = ({ t }) => {
  const box: React.CSSProperties = { fontFamily: inter.fontFamily, fontWeight: 900, textAlign: 'center', color: '#fff', position: 'absolute', left: 90, right: 90 };
  const glow: React.CSSProperties = { textShadow: '0 4px 18px rgba(0,0,0,0.85)' };
  const n = shotNo(t), u = t - cutOf(n);
  if (n <= 2) return <div style={{ ...box, top: 250, fontSize: 56, lineHeight: 1.22 }}>
    <span style={{ background: 'rgba(8,4,10,0.82)', padding: '8px 20px', borderRadius: 16, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>The cutest relationship in the apocalypse. <span style={{ color: '#FF3B4E' }}>Until she went outside.</span></span>
  </div>;
  if (n === 8 || n === 9) return <MemoCard t={t} start={T.memo} len={6.5} label="VOICE MEMO" tag="From: Meera (singing badly)" />;
  if (n === 14) return <MemoCard t={t} start={cutOf(14)} len={9} label="HER VOICE MEMOS" tag="playing in his head, again" />;
  if (n === 18) {
    const a = t >= T.c42 ? '42' : t >= T.c41 ? '41' : '';
    const st = t >= T.c42 ? T.c42 : T.c41, f = Math.floor(t * 30);
    return a ? <div style={{ ...box, top: 560, fontSize: 420, letterSpacing: 8, color: '#B8F5A0', opacity: 0.55 + 0.4 * rnd(f), transform: `translate(${(rnd(f + 3) - 0.5) * 14}px, ${(rnd(f + 8) - 0.5) * 10}px) scale(${1 + 0.05 * clamp((t - st) / 0.3)})`, textShadow: '0 0 40px rgba(120,255,120,0.7), 4px 0 #FF2A55, -4px 0 #19F0E0' }}>{a}</div> : null;
  }
  if (n === 21) {
    const sl = [[330, 690, 640, 1060], [450, 650, 770, 1030], [570, 640, 880, 1000]];
    return <svg width={1080} height={1920} style={{ position: 'absolute', filter: 'drop-shadow(0 0 14px rgba(255,40,60,0.8))' }}>
      {sl.map(([x0, y0, x1, y1], i) => { const k = clamp((t - T.scratches - i * 0.09) / 0.2); return k > 0 ? <line key={i} x1={x0} y1={y0} x2={x0 + (x1 - x0) * k} y2={y0 + (y1 - y0) * k} stroke="#FF3050" strokeWidth={20} strokeLinecap="round" /> : null; })}
    </svg>;
  }
  if (n === 27) {
    const k = clamp((t - T.buzzed + 0.15) / 0.18), sh = t > T.buzzed - 0.15 && t < T.buzzed + 0.3 ? Math.sin(t * 90) * 6 : 0;
    return <><AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 40% at 50% 100%, rgba(90,160,255,0.55), rgba(90,160,255,0) 70%)', opacity: k }} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: 110, transform: `translate(${sh}px, ${(1 - k) * -80}px)`, opacity: k, background: 'rgba(14,14,24,0.94)', borderRadius: 40, padding: '26px 32px', border: '3px solid rgba(255,255,255,0.2)', fontFamily: inter.fontFamily, color: '#fff', display: 'flex', gap: 26, alignItems: 'center' }}>
        <div style={{ width: 120, height: 120, borderRadius: 24, background: 'linear-gradient(135deg,#1E2A4A,#0A0E1A)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 0, height: 0, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: '46px solid #FFD23A', marginLeft: 12 }} /></div>
        <div><div style={{ fontWeight: 900, fontSize: 40, color: '#9BC4FF', letterSpacing: 4 }}>MEERA</div><div style={{ fontWeight: 900, fontSize: 56 }}>New video</div></div>
      </div></>;
  }
  if (n === 28) {
    const f = Math.floor(t * 30), blink = Math.floor(t * 1.6) % 2 === 0, sec = 14 + Math.floor(t - cutOf(28));
    return <AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 0 36px #05050A, inset 0 0 220px 90px rgba(0,0,0,0.75)', borderRadius: 70 }} />
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 3px, rgba(0,0,0,0) 3px 7px)', opacity: 0.6 + 0.2 * rnd(f) }} />
      <div style={{ position: 'absolute', left: 80, top: 90, fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 38, color: '#fff', display: 'flex', gap: 14, alignItems: 'center', textShadow: '0 2px 8px #000' }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: '#FF2A3A', opacity: blink ? 1 : 0.15 }} />REC 03:{String(sec).padStart(2, '0')} AM</div>
      <div style={{ position: 'absolute', right: 80, top: 90, fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 36, color: '#FF6B6B', textShadow: '0 2px 8px #000' }}>4%</div>
      <div style={{ position: 'absolute', left: 80, bottom: 110, fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 40, color: '#9BC4FF', textShadow: '0 2px 8px #000', letterSpacing: 3 }}>FROM: MEERA</div>
    </AbsoluteFill>;
  }
  if (n >= 29) {
    const k1 = clamp((t - T.opt1 + 0.1) / 0.2), k2 = clamp((t - T.opt2 + 0.1) / 0.2), kq = clamp((t - T.which) / 0.25);
    return <>
      <Card n="1" txt="GO FIND THEM" top={230} k={k1} hi={n === 29} />
      <Card n="2" txt="LOCK THE DOOR" top={410} k={k2} hi={n === 30} />
      {kq > 0 && <div style={{ ...box, ...glow, top: 1380, fontSize: 66, lineHeight: 1.12, opacity: kq, transform: `scale(${0.9 + 0.1 * kq})` }}>WHICH ONE<br /><span style={{ color: '#FFD23A' }}>WOULD YOU CHOOSE?</span></div>}
      {t > T.end + 0.3 && <div style={{ ...box, ...glow, top: 1650, fontSize: 44, letterSpacing: 10, opacity: clamp((t - T.end - 0.3) / 0.25) }}>NIGHT SHIFT · PART 3</div>}
    </>;
  }
  void u;
  return null;
};

// the hive: radios humming, rings spreading from several points
const Hum: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (n !== 16 && n !== 17) return null;
  const k = clamp((t - T.hum + 0.4) / 0.8) * (1 - clamp((t - cutOf(18) + 0.5) / 0.5));
  if (k <= 0) return null;
  const centres: [number, number][] = [[200, 520], [860, 380], [300, 1250], [820, 1480], [540, 880], [120, 1000], [940, 1000]];
  return <AbsoluteFill style={{ opacity: k }}>
    <svg width={1080} height={1920}>
      {centres.map(([x, y], c) => [0, 1, 2].map((r) => { const ph = ((t * 0.55 + c * 0.17 + r / 3) % 1); return <circle key={c + '_' + r} cx={x} cy={y} r={30 + ph * 360} fill="none" stroke="#B8F5A0" strokeWidth={8 * (1 - ph) + 2} opacity={0.85 * (1 - ph)} />; }))}
    </svg>
  </AbsoluteFill>;
};

// hunger: a red pulse at the edges
const Hunger: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t); if (n !== 13) return null;
  const k = clamp((t - cutOf(13)) / 0.5) * (0.5 + 0.5 * Math.sin(t * 5.5) ** 2);
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 50%, rgba(120,0,10,0) 45%, rgba(150,0,20,${0.55 * k}) 100%)` }} />;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([inter.waitUntilDone(), document.fonts.ready]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  const props = getInputProps() as { noCaptions?: boolean; noAudio?: boolean };
  return (
    <AbsoluteFill style={{ backgroundColor: '#07050c' }}>
      {ready && (
        <ThreeCanvas width={1080} height={1920} dpr={1} gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 2, 6] }} shadows>
          <Scene t={t} frame={frame} />
        </ThreeCanvas>
      )}
      <ZombieEyes t={t} />
      <Glitch t={t} frame={frame} c={cutOf(13)} />
      <Glitch t={t} frame={frame} c={cutOf(19)} />
      <Glitch t={t} frame={frame} c={cutOf(18)} pre={0.15} post={0.35} mx={0.5} />
      <Hum t={t} />
      <Hunger t={t} />
      <Titles t={t} />
      {!props.noCaptions && <Captions t={t} />}
      {!props.noAudio && <Audio src={staticFile('mix.wav')} />}
    </AbsoluteFill>
  );
};
