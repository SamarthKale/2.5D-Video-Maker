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
  const open = n === 8 ? clamp((u - 0.15) / 0.7) : 1;
  const blinkAt = n === 1 ? 2.55 : 3.4, b = Math.max(0, 1 - Math.abs(u - blinkAt) / 0.16);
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
const Glitch: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const c = cutOf(8);
  const k = t < c ? clamp((t - (c - 0.42)) / 0.42) : clamp(1 - (t - c) / 0.55);
  if (k <= 0.01) return null;
  return <AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: '#05010A', opacity: k ** 2 * 0.9 }} />
    {Array.from({ length: 34 }, (_, i) => {
      const r = rnd(i * 13 + frame), h = 6 + rnd(i + frame * 3) ** 2 * 130;
      return <div key={i} style={{ position: 'absolute', top: rnd(i * 7 + frame * 5) * 1920, left: (r - 0.5) * 500, width: 500 + rnd(i + frame) * 900, height: h,
        background: ['#FF2A55', '#19F0E0', '#FFFFFF', '#0A0012', '#7A3BFF'][(i + frame) % 5], opacity: k * (0.25 + 0.6 * rnd(i + 2 + frame)), mixBlendMode: i % 3 ? 'screen' : 'normal' }} />;
    })}
  </AbsoluteFill>;
};

const Titles: React.FC<{ t: number }> = ({ t }) => {
  const box: React.CSSProperties = { fontFamily: inter.fontFamily, fontWeight: 900, textAlign: 'center', color: '#fff', position: 'absolute', left: 90, right: 90 };
  if (t < cutOf(2)) return <div style={{ ...box, top: 250, fontSize: 58, lineHeight: 1.22 }}>
    <span style={{ background: 'rgba(8,4,10,0.82)', padding: '8px 20px', borderRadius: 16, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>My girlfriend turned into a zombie. <span style={{ color: '#FF3B4E' }}>That wasn’t the worst part.</span></span>
  </div>;
  const u = t - cutOf(2);
  if (u >= 0 && u < 2.0) return <div style={{ ...box, top: 300, fontSize: 54, letterSpacing: 10, opacity: clamp((2.0 - u) / 0.25), textShadow: '0 4px 18px rgba(0,0,0,0.8)' }}>3 DAYS EARLIER</div>;
  if (t > T.end + 0.3) return <div style={{ ...box, top: 300, fontSize: 50, letterSpacing: 12, opacity: clamp((t - T.end - 0.3) / 0.2), textShadow: '0 4px 18px rgba(0,0,0,0.8)' }}>NIGHT SHIFT · PART 1</div>;
  return null;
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
      <Glitch t={t} frame={frame} />
      <Titles t={t} />
      {!props.noCaptions && <Captions t={t} />}
      {!props.noAudio && <Audio src={staticFile('mix.wav')} />}
    </AbsoluteFill>
  );
};
