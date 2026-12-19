// The set: two Mumbai terraces across a 1.4 m gap, under the airport's approach path. Aarav's: broken-china mosaic, a black
// Sintex tank on a brick stand, the stair-head room ("mumty") with its door and bulb, bamboo pole and string lights.
// Meera's: grey waterproofed concrete, washing line with a dupatta in the wind, blue drums, tulsi. The city all round.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, cutOf, rnd, clamp, lerp, sprog, ROOF, MUMTY, LINE_X, PLANES, planeAt, FLIGHT1, FLIGHT2, flightAt, T, tod, lightsOn, palette, SUN, BULB_A, A_SPOT, Tod } from './cues';
import { Actor, handWorld } from './cast';

const cache = new Map<string, THREE.CanvasTexture>();
const paint = (key: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1], color = true) => {
  const k = key + rep.join();
  if (cache.has(k)) return cache.get(k)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(k, t); return t;
};
const grime = (g: CanvasRenderingContext2D, w: number, h: number, n: number, col: string, seed: number, big = 40) => {
  for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = 0.04 + rnd(seed + i) * 0.14; g.beginPath(); g.ellipse(rnd(seed + i + 0.1) * w, rnd(seed + i + 0.2) * h, 4 + rnd(seed + i + 0.3) * big, 4 + rnd(seed + i + 0.4) * big * 1.6, rnd(i), 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
// broken-china mosaic, the classic Mumbai terrace waterproofing
const mosaic = (rep: [number, number]) => paint('mosaic', 512, 512, (g) => {
  g.fillStyle = '#C8C0B0'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = ['#F2EEE6', '#E8E2D6', '#D9D2C2', '#F4F0EA', '#9EC2CE', '#E6C8A8', '#C8D8C0'][i % 7];
    const x = rnd(i) * 512, y = rnd(i + 0.5) * 512, s = 9 + rnd(i + 0.9) * 16;
    g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 5; k++) { const a = (k / 5) * 6.28 + rnd(i + k) * 0.9; g.lineTo(x + Math.cos(a) * s * (0.6 + rnd(i * 3 + k) * 0.5), y + Math.sin(a) * s * (0.6 + rnd(i * 5 + k) * 0.5)); } g.closePath(); g.fill();
  }
  grime(g, 512, 512, 90, '#3A3028', 17, 50);
}, rep);
const concrete = (col: string, rep: [number, number], key = '') => paint('conc' + col + key, 512, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512); grime(g, 512, 512, 220, '#241C1C', 5, 55);
  for (let i = 0; i < 18; i++) { g.strokeStyle = 'rgba(30,24,20,0.35)'; g.lineWidth = 1 + rnd(i) * 1.5; g.beginPath(); let x = rnd(i + 3) * 512, y = rnd(i + 7) * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd(i * 9 + k) - 0.5) * 70; y += (rnd(i * 7 + k) - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
}, rep);
const plaster = (col: string, rep: [number, number]) => paint('plas' + col, 512, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512); grime(g, 512, 512, 160, '#3A2A2A', 9, 60);
  for (let i = 0; i < 30; i++) { const x = rnd(i + 40) * 512; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(40,30,30,0.45)'); gr.addColorStop(1, 'rgba(40,30,30,0)'); g.fillStyle = gr; g.fillRect(x, 0, 4 + rnd(i + 80) * 14, 300 + rnd(i) * 200); }
}, rep);
const wood = (col: string) => paint('wood' + col, 256, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) { g.strokeStyle = i % 2 ? 'rgba(30,14,6,0.3)' : 'rgba(255,220,170,0.12)'; g.lineWidth = 1 + rnd(i) * 3; const x = rnd(i + 0.3) * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, 170, x - 20, 340, x + 8, 512); g.stroke(); }
});
// building facades: a window grid; the emissive twin lights a share of the windows (more at night)
const facade = (seed: number, base: string) => paint('fac' + seed + base, 256, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512); grime(g, 256, 512, 60, '#1A1420', seed, 40);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { g.fillStyle = '#1C1A2A'; g.fillRect(14 + c * 62, 14 + r * 42, 38, 26); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(10 + c * 62, 42 + r * 42, 46, 4); }
});
const facadeLit = (seed: number, share: number) => paint('facL' + seed + share, 256, 512, (g) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) if (rnd(seed * 31 + r * 4 + c) < share) { g.fillStyle = ['#FFC874', '#FFE6B0', '#BFE8FF', '#FFB060'][(r + c + seed) % 4]; g.fillRect(14 + c * 62, 14 + r * 42, 38, 26); }
});
const sky = (td: Tod) => paint('sky' + td, 8, 512, (g) => {
  const [a, b, c] = palette(td === 'dusk' ? 0 : td === 'blue' ? T.rap : T.night + 1).sky;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(0.55, b); gr.addColorStop(0.86, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
}, [1, 1]);
let POOL: THREE.Texture | null = null;
const pool = () => (POOL ??= paint('pool', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));

const Box: React.FC<{ p: V3; s: V3; c?: string; map?: THREE.Texture; r?: number; m?: number; rot?: V3; e?: string; ei?: number; cast?: boolean; name?: string; emap?: THREE.Texture }> = ({ p, s, c = '#ffffff', map, r = 0.85, m = 0, rot = [0, 0, 0], e, ei = 1, cast = true, name, emap }) => (
  <mesh position={p} rotation={rot} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial name={name} color={c} map={map ?? null} bumpMap={map ?? null} bumpScale={1.2} roughness={r} metalness={m} emissive={e ?? (emap ? '#ffffff' : '#000000')} emissiveMap={emap ?? null} emissiveIntensity={e || emap ? ei : 0} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; a: [number, number, number]; c: string; r?: number; m?: number; rot?: V3; e?: string; ei?: number; seg?: number; map?: THREE.Texture }> = ({ p, a, c, r = 0.6, m = 0, rot = [0, 0, 0], e, ei = 1, seg = 20, map }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[...a, seg]} />
    <meshStandardMaterial color={c} map={map ?? null} roughness={r} metalness={m} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} />
  </mesh>
);
const Contact: React.FC<{ p: V3; w: number; d: number; o?: number }> = ({ p, w, d, o = 0.75 }) => (
  <mesh position={[p[0], p[1] + 0.008, p[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
    <planeGeometry args={[w, d]} /><meshBasicMaterial map={pool()} color="#1A0E38" transparent opacity={o} depthWrite={false} />
  </mesh>
);
const Glow: React.FC<{ p: V3; s: number; col: string; o?: number }> = ({ p, s, col, o = 0.8 }) => (
  <sprite position={p} scale={s}><spriteMaterial map={pool()} color={col} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
);
// a sagging wire between two points, as a tube
const Wire: React.FC<{ a: V3; b: V3; sag: number; r?: number; c?: string }> = ({ a, b, sag, r = 0.006, c = '#1C1A22' }) => {
  const geo = useMemo(() => { const pts = Array.from({ length: 16 }, (_, i) => { const u = i / 15; return new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 5); }, [a, b, sag, r]);
  return <mesh geometry={geo} castShadow><meshStandardMaterial color={c} roughness={0.7} /></mesh>;
};
const sagAt = (a: V3, b: V3, sag: number, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)];

// ---------- the paper aeroplane: a folded dart, lined paper ----------
const paperTex = () => paint('paper', 256, 256, (g) => { g.fillStyle = '#F6F1E4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(80,120,200,0.35)'; g.lineWidth = 2; for (let y = 20; y < 256; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.strokeStyle = 'rgba(200,60,60,0.4)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 256); g.stroke(); });
const DartGeo = (() => { let G: THREE.BufferGeometry | null = null; return () => {
  if (G) return G;
  // nose at +x; two wings and a keel, 22 cm long
  const v = [0.11, 0, 0, -0.11, 0.0, 0.0, -0.11, 0.012, -0.085, 0.11, 0, 0, -0.11, 0.012, 0.085, -0.11, 0, 0, 0.11, 0, 0, -0.11, 0, 0, -0.11, -0.035, 0];
  const uv = [1, 0.5, 0, 0.5, 0, 0, 1, 0.5, 0, 1, 0, 0.5, 1, 0.5, 0, 0.5, 0, 0.3];
  G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.computeVertexNormals(); return G; }; })();
const Dart: React.FC<{ p: V3; yaw: number; roll?: number; pitch?: number }> = ({ p, yaw, roll = 0, pitch = 0 }) => (
  <group position={p} rotation={[roll, yaw, pitch, 'YZX']} scale={1.5}>
    <mesh geometry={DartGeo()} castShadow><meshStandardMaterial map={paperTex()} side={THREE.DoubleSide} roughness={0.9} /></mesh>
  </group>
);
// the notes: his (to her) and hers (back), unfolded
const noteTex = (who: 'A' | 'M') => paint('note' + who, 512, 512, (g) => {
  g.drawImage((paperTex().image as HTMLCanvasElement), 0, 0, 512, 512);
  g.fillStyle = '#1E2A5A'; g.strokeStyle = '#1E2A5A'; g.lineCap = 'round'; g.textAlign = 'center';
  if (who === 'M') {
    g.strokeStyle = '#D4123F'; g.fillStyle = 'rgba(212,18,63,0.15)'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(256, 300); g.bezierCurveTo(140, 230, 160, 120, 230, 140); g.bezierCurveTo(250, 146, 256, 166, 256, 176); g.bezierCurveTo(256, 166, 262, 146, 282, 140); g.bezierCurveTo(352, 120, 372, 230, 256, 300); g.fill(); g.stroke();
    g.fillStyle = '#1E2A5A'; g.font = 'italic 700 54px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('Terrace. 9 pm?', 256, 390);
    g.font = 'italic 700 44px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('- M', 330, 452);
  } else {
    g.font = 'italic 700 46px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('Your laugh is', 256, 170); g.fillText('louder than', 256, 235); g.fillText('the planes.', 256, 300);
    g.font = 'italic 700 42px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('- A', 330, 380);
  }
});
const Note: React.FC<{ p: V3; rot: V3; who: 'A' | 'M'; s?: number }> = ({ p, rot, who, s = 0.21 }) => (
  <mesh position={p} rotation={rot} castShadow><planeGeometry args={[s, s]} /><meshStandardMaterial map={noteTex(who)} side={THREE.DoubleSide} roughness={0.9} /></mesh>
);

// ---------- real aeroplanes: an A320-ish silhouette with nav lights, strobes and (after dark) landing lights ----------
const Airliner: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const P = PLANES[i]; if (t < P.t0 || t > P.t1) return null;
  const p = planeAt(P, t), q = planeAt(P, t + 0.1), yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]), dive = Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]));
  const td = tod(t), blink = (Math.floor(t * 1.1 + i) % 2 === 0 && (t * 1.1 + i) % 1 < 0.12) ? 1 : 0, strobe = (t * 0.9 + i * 0.3) % 1 < 0.06 ? 1 : 0;
  const body = td === 'dusk' ? '#D8D4E0' : '#B4B0D0';
  return <group position={p} rotation={[0, yaw, dive]} scale={P.s}>
    <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[1.95, 33, 6, 16]} /><meshStandardMaterial color={body} roughness={0.45} metalness={0.3} /></mesh>
    <Box p={[1, -0.6, 0]} s={[6, 0.35, 34]} c={body} r={0.5} rot={[0, 0.32, 0]} cast={false} />
    <Box p={[-15.5, 4.2, 0]} s={[5, 6.5, 0.35]} c="#2A3C8A" r={0.5} rot={[0, 0, 0.45]} cast={false} />
    <Box p={[-16, 0.8, 0]} s={[3.2, 0.25, 12]} c={body} r={0.5} rot={[0, 0.3, 0]} cast={false} />
    {[-6.5, 6.5].map((z) => <mesh key={z} position={[3, -1.6, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.05, 1.05, 4.2, 14]} /><meshStandardMaterial color="#B8B4C8" roughness={0.4} metalness={0.5} /></mesh>)}
    {/* nav lights: red port, green starboard, white tail; red beacon blinks; white strobes flash */}
    <Glow p={[0, -0.4, 17]} s={3.2} col="#FF2A2A" o={0.95} />
    <Glow p={[0, -0.4, -17]} s={3.2} col="#2AFF6A" o={0.95} />
    <Glow p={[-18, 1.5, 0]} s={2.6} col="#FFFFFF" o={0.8} />
    {blink ? <Glow p={[0, -2.3, 0]} s={5} col="#FF3030" o={1} /> : null}
    {strobe ? <><Glow p={[0, -0.4, 17.3]} s={9} col="#FFFFFF" o={1} /><Glow p={[0, -0.4, -17.3]} s={9} col="#FFFFFF" o={1} /></> : null}
    {td !== 'dusk' && <><Glow p={[14, -1.6, 2.5]} s={14} col="#FFF4D8" o={0.9} /><Glow p={[14, -1.6, -2.5]} s={14} col="#FFF4D8" o={0.9} /><Glow p={[30, -6, 0]} s={24} col="#FFE8B8" o={0.25} /></>}
  </group>;
};

// ---------- the city: blocks of flats on every side, window light by time of day ----------
const City: React.FC<{ td: Tod }> = ({ td }) => {
  const share = td === 'dusk' ? 0.18 : td === 'blue' ? 0.38 : 0.55;
  const blocks = useMemo(() => {
    const out: { p: V3; s: V3; seed: number; col: string }[] = [];
    for (let i = 0; i < 64; i++) {
      const a = rnd(i) * Math.PI * 2, r = 14 + rnd(i + 0.3) * 60, h = 6 + rnd(i + 0.6) * (r > 40 ? 40 : 18);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 7 && Math.abs(z) < 7) continue;
      out.push({ p: [x, h / 2 - 9, z], s: [4 + rnd(i + 1) * 6, h + 0.0, 4 + rnd(i + 2) * 6], seed: i % 6, col: ['#B88A7A', '#8A7A90', '#C2A07A', '#7A8AA0', '#A07A7A', '#909080'][i % 6] });
    }
    return out;
  }, []);
  const tint = td === 'dusk' ? 1 : td === 'blue' ? 0.55 : 0.32;
  return <group>
    {blocks.map((b, i) => { const c = new THREE.Color(b.col).multiplyScalar(tint).getStyle(); const map = facade(b.seed, '#ffffff'); const lit = facadeLit(b.seed, share);
      [map, lit].forEach((m) => m.repeat.set(Math.max(1, Math.round(b.s[0] / 4)), Math.max(1, Math.round(b.s[1] / 9))));
      return <group key={i}>
        <Box p={b.p} s={b.s} c={c} map={map} emap={lit} ei={td === 'dusk' ? 0.6 : 1.6} cast={false} r={0.9} />
        {rnd(i + 9) > 0.55 && <Cyl p={[b.p[0] + 0.8, b.p[1] + b.s[1] / 2 + 0.7, b.p[2]]} a={[0.8, 0.8, 1.4]} c={new THREE.Color('#2A2A34').getStyle()} />}
        {rnd(i + 13) > 0.8 && <Glow p={[b.p[0], b.p[1] + b.s[1] / 2 + 2.2, b.p[2]]} s={1.4} col="#FF2A2A" o={0.9} />}
      </group>; })}
    {/* a mobile tower with its red lamps */}
    <Box p={[-22, 12, -30]} s={[0.6, 42, 0.6]} c="#3A3440" cast={false} />
    {[2, 14, 26, 32].map((y) => <Glow key={y} p={[-22, y - 9, -29.6]} s={1.3} col="#FF3030" o={0.95} />)}
    {/* a lit hoarding across the road */}
    <Box p={[16, 5, -18]} s={[7, 3.2, 0.2]} c="#20182A" map={paint('hoard', 512, 256, (g) => { const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#FF5A7A'); gr.addColorStop(1, '#FFB040'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1A0E28'; g.font = '900 86px Arial'; g.textAlign = 'center'; g.fillText('CHAI Â· COFFEE', 256, 150); })} e={td === 'dusk' ? undefined : '#ffffff'} ei={0.9} rot={[0, -0.6, 0]} cast={false} />
    {/* palms */}
    {[[-14, -12], [12, 10], [-18, 14], [20, -6]].map(([x, z], i) => <group key={i} position={[x, -2, z]}>
      <Cyl p={[0, 5, 0]} a={[0.18, 0.3, 10]} c="#3A2A2A" />
      {Array.from({ length: 7 }, (_, k) => <mesh key={k} position={[Math.cos(k * 0.9) * 1.6, 10, Math.sin(k * 0.9) * 1.6]} rotation={[Math.sin(k * 0.9) * 0.6, -k * 0.9, -Math.cos(k * 0.9) * 0.6]}><boxGeometry args={[3.4, 0.05, 0.6]} /><meshStandardMaterial color={td === 'dusk' ? '#2A3A2A' : '#141A20'} /></mesh>)}
    </group>)}
  </group>;
};

const Sky: React.FC<{ t: number; td: Tod }> = ({ t, td }) => {
  const stars = useMemo(() => { const g = new THREE.BufferGeometry(); const a = new Float32Array(500 * 3); for (let i = 0; i < 500; i++) { const th = rnd(i) * 6.28, ph = 0.15 + rnd(i + 0.5) * 1.2; a[i * 3] = Math.cos(th) * Math.cos(ph) * 150; a[i * 3 + 1] = Math.sin(ph) * 150; a[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 150; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }, []);
  return <group>
    <mesh><sphereGeometry args={[170, 32, 16]} /><meshBasicMaterial map={sky(td)} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
    {td === 'dusk' && <><sprite position={[SUN[0] * 14, 9, SUN[2] * 14]} scale={34}><spriteMaterial map={pool()} color="#FFD27A" transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>
      <sprite position={[SUN[0] * 14, 9, SUN[2] * 14]} scale={9}><spriteMaterial map={pool()} color="#FFF4D0" transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite></>}
    {td !== 'dusk' && <points geometry={stars}><pointsMaterial size={0.45} color="#D8DCFF" transparent opacity={td === 'night' ? 0.85 : 0.35} fog={false} depthWrite={false} /></points>}
    {td === 'night' && <sprite position={[-60, 70, -90]} scale={10}><spriteMaterial map={pool()} color="#F4F0FF" transparent opacity={1} fog={false} depthWrite={false} /></sprite>}
    {/* crows over the rooftops at dusk */}
    {td === 'dusk' && Array.from({ length: 7 }, (_, i) => { const u = (t * 0.08 + rnd(i)) % 1, flap = Math.sin(t * 9 + i) * 0.5; return <group key={i} position={[lerp(-40, 40, u), 12 + rnd(i + 2) * 8 + Math.sin(t + i) * 0.5, 20 + rnd(i + 4) * 16]}>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * 0.3]} rotation={[s * flap, 0, 0]}><boxGeometry args={[0.25, 0.03, 0.6]} /><meshBasicMaterial color="#1A1420" /></mesh>)}
    </group>; })}
  </group>;
};

// ---------- the two terraces ----------
const Terraces: React.FC<{ t: number }> = ({ t }) => {
  const { gap, x0, x1, z0, z1, wall } = ROOF, dz = z1 - z0, zc = (z0 + z1) / 2;
  const aw = -gap - x0, bw = x1 - gap;
  const on = lightsOn(t), td = tod(t);
  const wind = (k: number) => 0.18 * Math.sin(t * 1.7 + k) + 0.08 * Math.sin(t * 4.1 + k * 2);
  // string lights: two runs from the mumty to the bamboo pole by the parapet
  const runs: [V3, V3, number][] = [[[MUMTY.x + 0.42, 2.28, 0.85], [-0.95, 2.2, -1.25], 0.28], [[MUMTY.x + 0.42, 2.28, 2.95], [-0.95, 2.12, 3.4], 0.24], [[-0.95, 2.2, -1.25], [-0.95, 2.12, 3.4], 0.3]];
  const bulbs: V3[] = []; runs.forEach(([a, b, s]) => { const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.2); for (let i = 1; i < n; i++) { const p = sagAt(a, b, s, i / n); bulbs.push([p[0], p[1] - 0.05, p[2]]); } });
  const doorOpen = sprog(t, T.night + 0.1, T.night + 0.55) * 1.4;
  const doorLamp = td === 'dusk' ? 0 : 1;
  return <group>
    {/* Aarav's terrace */}
    <Box p={[x0 + aw / 2, -0.06, zc]} s={[aw, 0.12, dz]} map={mosaic([3, 5])} r={0.75} name="roofA" cast={false} />
    <Box p={[-gap - 0.09, wall / 2, zc]} s={[0.18, wall, dz]} map={plaster('#D8A090', [4, 1])} />
    <Box p={[-gap - 0.09, wall + 0.03, zc]} s={[0.24, 0.06, dz + 0.04]} c="#B07868" />
    <Box p={[x0 + aw / 2, wall / 2, z0 - 0.09]} s={[aw, wall, 0.18]} map={plaster('#D8A090', [4, 1])} />
    <Box p={[x0 + aw / 2, wall / 2, z1 + 0.09]} s={[aw, wall, 0.18]} map={plaster('#D8A090', [4, 1])} />
    <Box p={[x0 - 0.09, wall / 2, zc]} s={[0.18, wall, dz]} map={plaster('#D8A090', [4, 1])} />
    {/* Meera's terrace */}
    <Box p={[gap + bw / 2, -0.06, zc]} s={[bw, 0.12, dz]} map={concrete('#8E8A86', [3, 5])} r={0.8} name="roofB" cast={false} />
    <Box p={[gap + 0.09, wall / 2, zc]} s={[0.18, wall, dz]} map={plaster('#8EB0C4', [4, 1])} />
    <Box p={[gap + 0.09, wall + 0.03, zc]} s={[0.24, 0.06, dz + 0.04]} c="#6A8AA0" />
    <Box p={[gap + bw / 2, wall / 2, z0 - 0.09]} s={[bw, wall, 0.18]} map={plaster('#8EB0C4', [4, 1])} />
    <Box p={[gap + bw / 2, wall / 2, z1 + 0.09]} s={[bw, wall, 0.18]} map={plaster('#8EB0C4', [4, 1])} />
    <Box p={[x1 + 0.09, wall / 2, zc]} s={[0.18, wall, dz]} map={plaster('#8EB0C4', [4, 1])} />
    {/* the gap: two facades falling away, AC boxes, a sodium lamp far below */}
    {[-1, 1].map((s) => <group key={s}>
      <Box p={[s * gap, -7, zc]} s={[0.05, 14, dz]} map={facade(3 + s, s < 0 ? '#C89080' : '#7E9AB0')} emap={facadeLit(3 + s, td === 'dusk' ? 0.2 : 0.5)} ei={1.2} cast={false} />
      {[-2.4, -0.2, 1.8].map((z, k) => <Box key={k} p={[s * (gap - 0.22), -1.2 - k * 2.6, z]} s={[0.4, 0.32, 0.7]} c="#D8D4CC" r={0.6} />)}
      <Cyl p={[s * (gap - 0.06), -6, z0 + 0.6]} a={[0.05, 0.05, 12]} c="#4A4A52" />
    </group>)}
    <Glow p={[0, -12, 1]} s={4} col="#FFA040" o={0.6} />
    <pointLight position={[0, -11.5, 1]} intensity={6} distance={14} color="#FFA040" />
    {/* the mumty: stair-head room, door facing the terrace, a bulb over it */}
    <group>
      <Box p={[MUMTY.x - 0.45, 1.2, MUMTY.z]} s={[1.7, 2.4, 2.3]} map={plaster('#C89484', [2, 2])} />
      <Box p={[MUMTY.x - 0.45, 2.45, MUMTY.z]} s={[1.85, 0.1, 2.45]} c="#8A6A60" />
      <Box p={[MUMTY.x + 0.41, 1.0, MUMTY.z]} s={[0.02, 2.0, 0.84]} c={td === 'night' && doorOpen > 0.05 ? '#FFC880' : '#120C18'} e={td === 'night' && doorOpen > 0.05 ? '#FFB060' : undefined} ei={1.2 * clamp(doorOpen)} />
      <group position={[MUMTY.x + 0.43, 1.0, MUMTY.z - 0.42]} rotation={[0, -doorOpen, 0]}>
        <Box p={[0.0, 0, 0.42]} s={[0.05, 2.0, 0.84]} map={wood('#3A6A8A')} />
        <Cyl p={[0.04, 0, 0.75]} a={[0.015, 0.015, 0.08]} c="#C9A23A" m={0.8} r={0.3} rot={[Math.PI / 2, 0, 0]} />
      </group>
      <Box p={[MUMTY.x + 0.45, 2.12, MUMTY.z]} s={[0.08, 0.06, 1.1]} c="#5A4A48" />
      <Cyl p={[MUMTY.x + 0.48, 2.28, MUMTY.z]} a={[0.04, 0.04, 0.08]} c="#FFE6B0" e="#FFC070" ei={doorLamp * 3} />
      {doorLamp ? <Glow p={[MUMTY.x + 0.5, 2.28, MUMTY.z]} s={0.5} col="#FFB060" o={0.8} /> : null}
      {/* dish antenna on the roof */}
      <group position={[MUMTY.x - 0.7, 2.75, MUMTY.z - 0.7]} rotation={[0.3, 0.8, 0]}><mesh><sphereGeometry args={[0.32, 16, 8, 0, Math.PI * 2, 0, 0.9]} /><meshStandardMaterial color="#D8D8D8" side={THREE.DoubleSide} roughness={0.5} /></mesh></group>
    </group>
    {/* the black Sintex tank on its brick stand */}
    <group position={[-3.55, 0, -2.45]}>
      <Box p={[0, 0.26, 0]} s={[1.2, 0.52, 1.2]} map={paint('brick', 256, 256, (g) => { g.fillStyle = '#7A3A2A'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#A85A3E'; for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); grime(g, 256, 256, 30, '#201010', 4); })} />
      <Cyl p={[0, 1.08, 0]} a={[0.55, 0.58, 1.1]} c="#16141A" r={0.55} seg={28} />
      {[0.7, 0.95, 1.2, 1.45].map((y) => <Cyl key={y} p={[0, y, 0]} a={[0.59, 0.59, 0.03]} c="#0E0C12" r={0.5} seg={28} />)}
      <Cyl p={[0, 1.7, 0]} a={[0.2, 0.25, 0.14]} c="#16141A" r={0.5} />
      <Contact p={[0, 0, 0]} w={1.8} d={1.8} />
    </group>
    {/* bamboo pole for the lights, tied to the parapet */}
    <Cyl p={[-0.95, 1.12, -1.25]} a={[0.035, 0.04, 2.24]} c="#B89A5A" r={0.8} />
    <Cyl p={[-0.95, 1.08, 3.4]} a={[0.035, 0.04, 2.16]} c="#B89A5A" r={0.8} />
    {runs.map(([a, b, s], i) => <Wire key={i} a={a} b={b} sag={s} />)}
    {bulbs.map((p, i) => { const col = ['#FFC870', '#FFB0C0', '#FFE6A0', '#A8E0FF'][i % 4]; return <group key={i}>
      <mesh position={p}><sphereGeometry args={[0.022, 10, 8]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.15 + 5 * on} roughness={0.3} /></mesh>
      {on > 0 && <Glow p={p} s={0.22} col={col} o={0.7 * on} />}
    </group>; })}
    {/* the single hanging bulb by the parapet (blue hour on) */}
    <Wire a={[-1.55, 2.6, -0.25]} b={[-1.55, BULB_A[1] + 0.06, -0.25]} sag={0} r={0.004} />
    <mesh position={BULB_A}><sphereGeometry args={[0.04, 12, 10]} /><meshStandardMaterial color="#FFE2A8" emissive="#FFB050" emissiveIntensity={td === 'dusk' ? 0 : 4} /></mesh>
    {td !== 'dusk' && <Glow p={BULB_A} s={td === 'night' ? 0.28 : 0.6} col="#FFB050" o={td === 'night' ? 0.5 : 0.85} />}
    <Cyl p={[-1.55, 2.62, -0.25]} a={[0.01, 0.01, 0.06]} c="#222" />
    {/* his plastic chair and potted tulsi on a brick stand */}
    <group position={[-2.5, 0, -0.6]} rotation={[0, 0.5, 0]}>
      <Box p={[0, 0.42, 0]} s={[0.45, 0.04, 0.45]} c="#F0EEE8" r={0.4} />
      <Box p={[0, 0.7, -0.21]} s={[0.45, 0.52, 0.03]} c="#F0EEE8" r={0.4} rot={[-0.12, 0, 0]} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => <Box key={k} p={[a * 0.2, 0.2, b * 0.2]} s={[0.035, 0.42, 0.035]} c="#E8E6E0" r={0.4} />)}
      <Contact p={[0, 0, 0]} w={0.7} d={0.7} o={0.55} />
    </group>
    <group position={[-2.2, 0, 2.9]}>
      <Box p={[0, 0.25, 0]} s={[0.45, 0.5, 0.45]} c="#B85A32" />
      <mesh position={[0, 0.75, 0]} scale={[1, 0.9, 1]}><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#3C7A34" roughness={0.9} /></mesh>
      <Contact p={[0, 0, 0]} w={0.7} d={0.7} />
    </group>
    {/* Meera's side: washing line, a dupatta, kurtas, blue drums, tulsi */}
    {[-3.1, 2.7].map((z) => <Cyl key={z} p={[LINE_X, 0.95, z]} a={[0.025, 0.03, 1.9]} c="#5A5A62" m={0.6} r={0.4} />)}
    <Wire a={[LINE_X, 1.86, -3.1]} b={[LINE_X, 1.86, 2.7]} sag={0.12} r={0.004} c="#E8E4DC" />
    {[[-2.6, '#FF6A86', 0.9], [-1.6, '#F4EBD6', 0.7], [0.55, '#E8B03C', 1.15], [1.7, '#4AC8A0', 0.8]].map(([z, col, len], i) => {
      const zz = z as number, L = len as number, y = 1.86 - 0.12 * 4 * ((zz + 3.1) / 5.8) * (1 - (zz + 3.1) / 5.8);
      return <group key={i} position={[LINE_X, y, zz]} rotation={[0, 0, wind(i) * 0.9]}>
        <mesh position={[0, -L / 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[i === 2 ? 0.55 : 0.5, L, 1, 6]} /><meshStandardMaterial color={col as string} side={THREE.DoubleSide} roughness={0.95} /></mesh>
        {i === 2 && Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[0.003, -0.15 - k * 0.17, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.02]} /><meshStandardMaterial color="#9A2E3C" side={THREE.DoubleSide} /></mesh>)}
        <Box p={[0, 0.01, -0.12]} s={[0.012, 0.05, 0.015]} c="#E85A3A" /><Box p={[0, 0.01, 0.12]} s={[0.012, 0.05, 0.015]} c="#3A8AE8" />
      </group>; })}
    {[[3.6, -2.6], [4.05, -2.6]].map(([x, z], i) => <group key={i}><Cyl p={[x, 0.45, z]} a={[0.25, 0.25, 0.9]} c="#1E5AB8" r={0.5} /><Cyl p={[x, 0.92, z]} a={[0.1, 0.1, 0.05]} c="#1A4A98" /><Contact p={[x, 0, z]} w={0.7} d={0.7} /></group>)}
    <group position={[3.4, 0, 2.6]}>
      <Box p={[0, 0.35, 0]} s={[0.5, 0.7, 0.5]} c="#E8D8B8" map={plaster('#E8D8B8', [1, 1])} />
      <mesh position={[0, 0.95, 0]}><sphereGeometry args={[0.26, 12, 10]} /><meshStandardMaterial color="#3E8A3A" roughness={0.9} /></mesh>
      <Contact p={[0, 0, 0]} w={0.8} d={0.8} />
    </group>
    <Box p={[3.9, 1.0, 0.4]} s={[0.9, 2.0, 0.9]} map={plaster('#7EA0B4', [1, 2])} />
    <Box p={[3.9, 2.05, 0.4]} s={[1.0, 0.08, 1.0]} c="#5A7080" />
  </group>;
};

// fireflies of dust and moths round the bulbs at night; motes of dust in the dusk sun
const Motes: React.FC<{ t: number; c: V3; size: V3; n: number; col: string }> = ({ t, c, size, n, col }) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]);
  const a = geo.attributes.position.array as Float32Array;
  for (let i = 0; i < n; i++) {
    a[i * 3] = c[0] + (rnd(i) - 0.5) * size[0] + 0.08 * Math.sin(t * 0.6 + i);
    a[i * 3 + 1] = c[1] + (((rnd(i + 0.3) + t * 0.015 * (0.5 + rnd(i + 0.8))) % 1) - 0.5) * size[1];
    a[i * 3 + 2] = c[2] + (rnd(i + 0.6) - 0.5) * size[2] + 0.08 * Math.cos(t * 0.5 + i);
  }
  geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
  return <points geometry={geo}><pointsMaterial size={0.02} color={col} map={pool()} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

// the paper aeroplane and the notes, wherever they are in the story
const Papers: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), A = actors.find((a) => a.id === 'aarav'), M = actors.find((a) => a.id === 'meera');
  const out: React.ReactNode[] = [];
  const mid = (a: Actor) => { const l = handWorld(a, cam, 'L', 0.08), r = handWorld(a, cam, 'R', 0.08); return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] + r[2]) / 2] as V3; };
  const toCam = (p: V3) => Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  if (n === 7 && A) { const p = mid(A); out.push(<Dart key="d7" p={p} yaw={toCam(p) - Math.PI / 2 + 0.4} pitch={0.2} />); }
  if (n === 8 && A) {
    if (t < FLIGHT1.t0) { const p = handWorld(A, cam, 'R', 0.08); out.push(<Dart key="d8h" p={p} yaw={0} pitch={0.3} />); }
    else { const f = flightAt(FLIGHT1, t); out.push(<Dart key="d8" p={f.p} yaw={f.yaw} roll={f.roll} pitch={f.pitch * 0.4} />); }
  }
  if (n === 9) { const f = flightAt(FLIGHT1, t); if (f.u < 1 || !M) out.push(<Dart key="d9" p={f.p} yaw={f.yaw} roll={f.roll} pitch={f.pitch * 0.4} />); else out.push(<Dart key="d9h" p={handWorld(M, cam, 'L', 0.06)} yaw={-0.6} pitch={0.5} />); }
  if ((n === 10 || n === 11) && M) { const p = mid(M); out.push(<Note key="n10" p={[p[0], p[1] + 0.02, p[2]]} rot={[-0.5, toCam(p), 0]} who="A" />); }
  if (n === 12 && M) {
    if (t < cutOf(12) + 1.0) { const p = mid(M); out.push(<Note key="n12" p={p} rot={[-0.6, toCam(p), 0]} who="M" />); }
    else if (t < FLIGHT2.t0) out.push(<Dart key="d12h" p={handWorld(M, cam, 'R', 0.08)} yaw={Math.PI} pitch={0.3} />);
    else { const f = flightAt(FLIGHT2, t); out.push(<Dart key="d12" p={f.p} yaw={f.yaw} roll={f.roll} pitch={f.pitch * 0.4} />); }
  }
  if (n === 13 && A) { const f = flightAt(FLIGHT2, t); if (f.u < 1) out.push(<Dart key="d13" p={f.p} yaw={f.yaw} roll={f.roll} pitch={f.pitch * 0.4} />); else out.push(<Dart key="d13h" p={handWorld(A, cam, 'L', 0.06)} yaw={0.5} pitch={0.5} />); }
  if (n === 14) { // insert: the note opened in his two mittens
    const p: V3 = [A_SPOT[0] + 0.22, 1.05, A_SPOT[2] + 0.1], open = sprog(t, cutOf(14) + 0.1, cutOf(14) + 0.5);
    out.push(<group key="n14" position={p} rotation={[-Math.PI / 2 + 0.35, 0, 0.06]}>
      <mesh scale={[lerp(0.4, 1, open), 1, 1]}><planeGeometry args={[0.24, 0.24]} /><meshStandardMaterial map={noteTex('M')} side={THREE.DoubleSide} roughness={0.9} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (0.125 * lerp(0.4, 1, open)), -0.03, 0.02]}><sphereGeometry args={[0.035, 14, 10]} /><meshStandardMaterial color="#160C0E" roughness={0.6} /></mesh>)}
    </group>);
  }
  if (n === 15 && A) out.push(<Note key="n15" p={handWorld(A, cam, 'L', 0.06)} rot={[0, toCam(A.pos), 0.4]} who="M" s={0.16} />);
  return <>{out}</>;
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const td = tod(t);
  return <group>
    <Sky t={t} td={td} />
    <City td={td} />
    {PLANES.map((_, i) => <Airliner key={i} t={t} i={i} />)}
    <Terraces t={t} />
    <Papers t={t} cam={cam} actors={actors} />
    <Motes t={t} c={[-0.5, 1.4, 0.4]} size={[5, 2.2, 4]} n={td === 'night' ? 70 : 120} col={td === 'dusk' ? '#FFD8A0' : '#FFE8C0'} />
  </group>;
};
void clamp;
