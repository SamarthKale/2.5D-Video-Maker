// The set: a narrow Mumbai lane at night under the airport's approach. Rolling shutters with painted signboards, chawl balconies
// with washing and lit windows, a yellow-and-black curb, a closed chai stall under a tube light, a kaali-peeli taxi, a scooter,
// sagging wires, festival bunting, two sodium lamps. An alley mouth on each side at z -10.8..-12.6 where the goons wait.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, rnd, clamp, lerp, PLANES, planeAt, palette, LANE, LAMP_A, LAMP_B, TUBE, lampB, shotNo } from './cues';
import { Actor } from './cast';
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
const skyTex = () => paint('skyN', 8, 512, (g) => {
  const [a, b, c] = palette(0).sky;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(0.55, b); gr.addColorStop(0.86, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
}, [1, 1]);
// ---------- real aeroplanes: an A320-ish silhouette with nav lights, strobes and (after dark) landing lights ----------
const Airliner: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const P = PLANES[i]; if (t < P.t0 || t > P.t1) return null;
  const p = planeAt(P, t), q = planeAt(P, t + 0.1), yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]), dive = Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2]));
  const td = 'night', blink = (Math.floor(t * 1.1 + i) % 2 === 0 && (t * 1.1 + i) % 1 < 0.12) ? 1 : 0, strobe = (t * 0.9 + i * 0.3) % 1 < 0.06 ? 1 : 0;
  const body = '#B4B0D0';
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
    {<><Glow p={[14, -1.6, 2.5]} s={14} col="#FFF4D8" o={0.9} /><Glow p={[14, -1.6, -2.5]} s={14} col="#FFF4D8" o={0.9} /><Glow p={[30, -6, 0]} s={24} col="#FFE8B8" o={0.25} /></>}
  </group>;
};
const Sky: React.FC<{ t: number }> = ({ t }) => {
  const td = 'night' as string;
  const stars = useMemo(() => { const g = new THREE.BufferGeometry(); const a = new Float32Array(500 * 3); for (let i = 0; i < 500; i++) { const th = rnd(i) * 6.28, ph = 0.15 + rnd(i + 0.5) * 1.2; a[i * 3] = Math.cos(th) * Math.cos(ph) * 150; a[i * 3 + 1] = Math.sin(ph) * 150; a[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 150; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }, []);
  return <group>
    <mesh><sphereGeometry args={[170, 32, 16]} /><meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
    {td !== 'dusk' && <points geometry={stars}><pointsMaterial size={0.45} color="#D8DCFF" transparent opacity={td === 'night' ? 0.85 : 0.35} fog={false} depthWrite={false} /></points>}
    {td === 'night' && <sprite position={[-60, 70, -90]} scale={10}><spriteMaterial map={pool()} color="#F4F0FF" transparent opacity={1} fog={false} depthWrite={false} /></sprite>}
    {/* crows over the rooftops at dusk */}
    {td === 'dusk' && Array.from({ length: 7 }, (_, i) => { const u = (t * 0.08 + rnd(i)) % 1, flap = Math.sin(t * 9 + i) * 0.5; return <group key={i} position={[lerp(-40, 40, u), 12 + rnd(i + 2) * 8 + Math.sin(t + i) * 0.5, 20 + rnd(i + 4) * 16]}>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * 0.3]} rotation={[s * flap, 0, 0]}><boxGeometry args={[0.25, 0.03, 0.6]} /><meshBasicMaterial color="#1A1420" /></mesh>)}
    </group>; })}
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

// ---------- the lane ----------
const signTex = (txt: string, bg: string, ink: string, sub = '') => paint('sign' + txt + bg, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(9, 9, 494, 110);
  g.fillStyle = ink; g.font = '900 60px Arial, "Nirmala UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, sub ? 54 : 66, 460);
  if (sub) { g.font = '700 24px Arial, "Nirmala UI"'; g.fillText(sub, 256, 100, 440); }
  grime(g, 512, 128, 50, '#1A120C', 7, 22);
});
// a rolling shutter: horizontal ribs, a painted colour, rust, a scrawl of paint, the lock tab at the bottom
const shutterTex = (col: string, seed: number) => paint('shut' + col + seed, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y + 5, 256, 3); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, y, 256, 2); }
  grime(g, 256, 256, 60, '#3A1E10', seed, 30);
  g.strokeStyle = 'rgba(240,240,240,0.35)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(40 + rnd(seed) * 60, 150); for (let k = 0; k < 6; k++) g.lineTo(60 + k * 25 + rnd(seed + k) * 20, 140 + rnd(seed * 3 + k) * 40); g.stroke();
  g.fillStyle = '#2A2A2E'; g.fillRect(118, 236, 20, 16);
});
const asphalt = () => paint('asph', 512, 512, (g) => {
  g.fillStyle = '#2C2A33'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; g.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 2, 2); }
  grime(g, 512, 512, 80, '#15121A', 3, 70);
  for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(10,8,14,0.6)'; g.lineWidth = 2; g.beginPath(); let x = rnd(i + 5) * 512, y = rnd(i + 9) * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 4 + k) - 0.5) * 80; y += (rnd(i * 6 + k) - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
}, [2, 14]);
const curbTex = () => paint('curb', 256, 32, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#16161A' : '#E8C21E'; g.fillRect(i * 64, 0, 64, 32); } grime(g, 256, 32, 20, '#201810', 2, 10); }, [36, 1]);
// facade with windows (warm lit at random), rendered once per colour
const chawl = (col: string, seed: number) => paint('chawl' + col + seed, 256, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 512); grime(g, 256, 512, 90, '#20141A', seed, 50);
  for (let i = 0; i < 16; i++) { const x = rnd(seed + i) * 256; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(30,20,20,0.5)'); gr.addColorStop(1, 'rgba(30,20,20,0)'); g.fillStyle = gr; g.fillRect(x, 0, 4 + rnd(seed + i * 2) * 10, 512); }
});
const winTex = (lit: boolean, k: number) => paint('win' + lit + k, 128, 160, (g) => {
  g.fillStyle = lit ? ['#FFC874', '#FFE0A8', '#A8E0FF', '#FFB46A'][k % 4] : '#141826'; g.fillRect(0, 0, 128, 160);
  if (lit) { g.fillStyle = 'rgba(60,30,20,0.35)'; g.fillRect(10 + (k % 3) * 20, 20, 50, 130); }   // a curtain
  g.strokeStyle = '#2A2A2E'; g.lineWidth = 6; for (let x = 16; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 160); g.stroke(); }   // window grille
  g.strokeRect(3, 3, 122, 154);
});
const SIGNS: [string, string, string, string][] = [
  ['à¤¶à¤°à¥à¤®à¤¾ à¤œà¤¨à¤°à¤² à¤¸à¥à¤Ÿà¥‹à¤°à¥à¤¸', '#1E4A9A', '#FFE070', 'Kirana Â· Dairy'], ['MEDICAL', '#1E7A4A', '#F4F0E0', '24 HRS'], ['XEROX Â· STD', '#E8A81E', '#20140C', 'Lamination'],
  ['TAILORS', '#7A2E7A', '#FFE8F4', 'Ladies & Gents'], ['à¤®à¥‹à¤¬à¤¾à¤‡à¤² à¤°à¤¿à¤ªà¥‡à¤¯à¤°', '#D85A1E', '#FFF2D0', 'Recharge'], ['SAI VADA PAV', '#C8282E', '#FFF2D0', 'Since 1994'],
  ['HARDWARE', '#2E5A6A', '#F4F0E0', 'Paints Â· Pipes'], ['à¤¬à¥‡à¤•à¤°à¥€', '#8A4A1E', '#FFE8B0', 'Khari Â· Toast'],
];
const SHUT = ['#5E7A8E', '#8A8A84', '#3E6E5A', '#A86A4A', '#6A6A9A', '#9A8A5A'];
const WALLS = ['#C29A7E', '#8E9E9A', '#B87A68', '#A8A080', '#9A82A0', '#7E8EA4'];
const WASH = ['#D84A5A', '#2E9A9A', '#E86A9A', '#4A6AC8', '#F4EBD6', '#7AB04A', '#E8B03C'];
// one block of shop + chawl on side s (-1 left, +1 right) from z a down to z b
const Block: React.FC<{ s: -1 | 1; a: number; b: number; id: number; t: number }> = ({ s, a, b, id, t }) => {
  const len = a - b, zc = (a + b) / 2, X = s * LANE.half, h = 10.5 + rnd(id) * 3.5, col = WALLS[id % 6];
  const nShops = Math.max(1, Math.round(len / 3));
  const shopW = len / nShops;
  const wall = chawl(col, id); wall.repeat.set(1, 1);
  return <group>
    {/* the building mass */}
    <Box p={[X + s * 3, h / 2, zc]} s={[6, h, len]} map={wall} c="#ffffff" r={0.92} cast={false} />
    {/* shops on the ground floor: pillars, shutters, signboards */}
    {Array.from({ length: nShops }, (_, k) => {
      const z = a - shopW * (k + 0.5), sid = id * 3 + k, lit = rnd(sid + 0.7) > 0.82;
      return <group key={k}>
        <Box p={[X + s * 0.02, 1.32, z]} s={[0.05, 2.6, shopW - 0.3]} map={shutterTex(SHUT[sid % 6], sid)} r={0.6} m={0.25} cast={false} />
        <Box p={[X - s * 0.05, 2.68, z]} s={[0.16, 0.14, shopW - 0.24]} c="#3A3A40" m={0.4} r={0.5} />
        <mesh position={[X - s * 0.09, 3.2, z]} rotation={[0, -s * Math.PI / 2, 0]}>
          <planeGeometry args={[shopW - 0.2, 0.72]} /><meshStandardMaterial map={signTex(...SIGNS[sid % SIGNS.length])} roughness={0.6} emissive="#ffffff" emissiveMap={signTex(...SIGNS[sid % SIGNS.length])} emissiveIntensity={lit ? 0.5 : 0.08} />
        </mesh>
        {lit && <><Box p={[X - s * 0.14, 3.62, z]} s={[0.04, 0.04, shopW - 0.6]} c="#F0FFF8" e="#D8FFF0" ei={4} cast={false} /><Glow p={[X - s * 0.3, 3.6, z]} s={1.3} col="#C8FFF0" o={0.35} /></>}
        <Box p={[X - s * 0.06, 1.32, a - shopW * k - 0.07]} s={[0.22, 2.64, 0.14]} map={plaster(col, [1, 1])} />
        <Box p={[X - s * 0.11, 0.06, z]} s={[0.2, 0.12, shopW - 0.2]} c="#5A5658" />
      </group>;
    })}
    {/* floors above: a slab line, windows with grilles (some lit), balconies with railings and washing, AC boxes */}
    {[0, 1, 2].map((fl) => <group key={fl}>
      <Box p={[X - s * 0.25, 3.95 + fl * 2.75, zc]} s={[0.55, 0.14, len]} c="#6A5E5C" cast={false} />
      {Array.from({ length: Math.max(1, Math.round(len / 2.1)) }, (_, k) => { const arr = { length: Math.max(1, Math.round(len / 2.1)) };
        const z = a - (len / arr.length) * (k + 0.5), wid = id * 17 + fl * 5 + k, lit = rnd(wid) > 0.55;
        return <group key={k}>
          <mesh position={[X - s * 0.01, 5.05 + fl * 2.75, z]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[1.0, 1.25]} /><meshStandardMaterial map={winTex(lit, wid)} emissive="#ffffff" emissiveMap={winTex(lit, wid)} emissiveIntensity={lit ? 1.3 : 0} roughness={0.5} /></mesh>
          {rnd(wid + 3) > 0.6 && <Box p={[X - s * 0.22, 4.4 + fl * 2.75, z + 0.85]} s={[0.4, 0.5, 0.7]} c="#D8D4CC" r={0.55} />}
        </group>;
      })}
      {rnd(id + fl * 3) > 0.35 && <group>
        <Box p={[X - s * 0.55, 4.05 + fl * 2.75, zc]} s={[0.04, 0.05, len - 0.4]} c="#2E4A48" m={0.6} r={0.4} />
        {Array.from({ length: Math.floor(len / 0.3) }, (_, k) => <Box key={k} p={[X - s * 0.55, 3.75 + fl * 2.75, a - 0.2 - k * 0.3]} s={[0.02, 0.6, 0.02]} c="#2E4A48" m={0.6} cast={false} />)}
        <Wire a={[X - s * 0.4, 4.55 + fl * 2.75, a - 0.3]} b={[X - s * 0.4, 4.55 + fl * 2.75, b + 0.3]} sag={0.08} r={0.004} c="#D8D4CC" />
        {Array.from({ length: 5 }, (_, k) => { const u = (k + 0.5) / 5, z = lerp(a - 0.3, b + 0.3, u), y = 4.55 + fl * 2.75 - 0.08 * 4 * u * (1 - u);
          return <group key={k} position={[X - s * 0.4, y, z]} rotation={[0.06 * Math.sin(t * 1.4 + k + id), 0, 0]}>
            <mesh position={[0, -0.32, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.45, 0.62 + rnd(k + id) * 0.25]} /><meshStandardMaterial color={WASH[(id + fl + k) % 7]} side={THREE.DoubleSide} roughness={0.95} /></mesh>
          </group>; })}
      </group>}
    </group>)}
    <Box p={[X - s * 0.1, h + 0.2, zc]} s={[0.4, 0.4, len]} c="#4A3A38" cast={false} />
    {rnd(id + 7) > 0.5 && <Cyl p={[X + s * 1.0, h + 0.75, zc]} a={[0.55, 0.58, 1.1]} c="#16141A" seg={18} />}
  </group>;
};
// a sodium lamp on a pole leaning over the road
const Lamp: React.FC<{ p: V3; k: number; s: -1 | 1 }> = ({ p, k, s }) => (
  <group>
    <Cyl p={[p[0] - s * 0.36, 1.9, p[2]]} a={[0.05, 0.075, 3.8]} c="#3A4A48" m={0.6} r={0.45} />
    <Box p={[p[0] - s * 0.18, 3.83, p[2]]} s={[0.42, 0.06, 0.08]} c="#2A3432" m={0.6} />
    <Box p={[p[0], 3.8, p[2]]} s={[0.36, 0.1, 0.18]} c="#2A3432" m={0.6} r={0.4} />
    <mesh position={[p[0], p[1] - 0.04, p[2]]}><sphereGeometry args={[0.09, 16, 10]} /><meshStandardMaterial color="#FFC070" emissive="#FF9A2E" emissiveIntensity={24 * k} /></mesh>
    <Glow p={[p[0], p[1] - 0.05, p[2]]} s={1.1 + 0.5 * Math.max(0, k - 1)} col="#FFA040" o={clamp(0.55 * k, 0, 1)} />
    <Contact p={[p[0] - s * 0.36, 0, p[2]]} w={0.5} d={0.5} />
  </group>
);
const Taxi: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.55, 0]} s={[1.5, 0.55, 3.95]} c="#14161C" r={0.3} m={0.4} />
    <Box p={[0, 0.86, 0]} s={[1.52, 0.035, 3.97]} c="#C9CED6" r={0.25} m={0.9} />
    <Box p={[0, 1.13, -0.1]} s={[1.38, 0.52, 2.1]} c="#24384A" r={0.12} m={0.6} />
    {[-1.1, -0.1, 0.9].map((z) => <Box key={z} p={[0, 1.13, z]} s={[1.41, 0.53, 0.13]} c="#F2B50E" r={0.35} />)}
    <Box p={[0, 1.42, -0.1]} s={[1.42, 0.1, 2.14]} c="#F2B50E" r={0.35} m={0.3} />
    <Box p={[0, 1.55, -0.1]} s={[0.5, 0.16, 0.2]} c="#F4F0E0" e="#FFF0C0" ei={0.4} />
    {[-0.74, 0.74].flatMap((x) => [-1.3, 1.3].map((z) => <group key={x + '' + z}>
      <Cyl p={[x, 0.31, z]} a={[0.31, 0.31, 0.2]} c="#0C0C0E" r={0.9} rot={[0, 0, Math.PI / 2]} />
      <Cyl p={[x * 1.04, 0.31, z]} a={[0.17, 0.17, 0.2]} c="#B8BEC6" m={0.85} r={0.35} rot={[0, 0, Math.PI / 2]} />
    </group>))}
    {[-2.02, 2.02].map((z) => <Box key={z} p={[0, 0.38, z]} s={[1.56, 0.12, 0.12]} c="#C9CED6" m={0.9} r={0.25} />)}
    <Contact p={[0, -p[1], 0]} w={2.4} d={4.8} />
  </group>
);
const Scooter: React.FC<{ p: V3; yaw: number; col: string }> = ({ p, yaw, col }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-0.6, 0.6].map((z) => <Cyl key={z} p={[0, 0.22, z]} a={[0.22, 0.22, 0.1]} c="#0E0E10" r={0.9} rot={[0, 0, Math.PI / 2]} />)}
    <Box p={[0, 0.5, -0.05]} s={[0.34, 0.42, 1.05]} c={col} r={0.3} m={0.3} />
    <Box p={[0, 0.76, -0.2]} s={[0.3, 0.1, 0.62]} c="#1A1A1E" r={0.6} />
    <Box p={[0, 0.8, 0.55]} s={[0.36, 0.7, 0.16]} c={col} r={0.3} m={0.3} rot={[0.25, 0, 0]} />
    <Box p={[0, 1.18, 0.62]} s={[0.62, 0.04, 0.04]} c="#B8BEC6" m={0.8} />
    <Cyl p={[0, 1.08, 0.68]} a={[0.07, 0.07, 0.04]} c="#E8E4D0" e="#FFF0C0" ei={0.2} rot={[Math.PI / 2, 0, 0]} />
    <Contact p={[0, 0, 0]} w={0.7} d={1.6} />
  </group>
);
// the chai stall: a wooden counter with a kettle and glasses, a tarp, a tube light over it
const Chai: React.FC = () => {
  const x = -2.25, z = TUBE[2];
  return <group>
    <Box p={[x, 0.5, z]} s={[0.8, 1.0, 1.8]} map={wood('#7A4A2A')} />
    <Box p={[x, 1.03, z]} s={[0.9, 0.06, 1.9]} c="#C8C0B0" r={0.5} />
    <Cyl p={[x, 1.16, z - 0.5]} a={[0.1, 0.13, 0.2]} c="#B8BEC6" m={0.85} r={0.3} />
    <Cyl p={[x, 1.1, z - 0.5]} a={[0.16, 0.16, 0.06]} c="#2A2A2E" m={0.4} />
    {[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[x + 0.12, 1.11, z + 0.1 + i * 0.1]} a={[0.025, 0.02, 0.09]} c="#E8D8B8" r={0.1} m={0.1} />)}
    <Box p={[x + 0.25, 2.5, z]} s={[1.3, 0.04, 2.2]} c="#2E6AB8" r={0.8} rot={[0, 0, -0.18]} />
    {[-0.9, 0.9].map((dz) => <Cyl key={dz} p={[x + 0.62, 1.2, z + dz]} a={[0.025, 0.025, 2.4]} c="#6A5A4A" />)}
    <Box p={TUBE} s={[0.04, 0.04, 1.2]} c="#F0FFF8" e="#D0FFF0" ei={6} cast={false} />
    <Glow p={[TUBE[0] + 0.1, TUBE[1], TUBE[2]]} s={1.6} col="#C8FFF0" o={0.45} />
    <Box p={[x + 0.9, 0.22, z + 1.4]} s={[0.4, 0.44, 0.4]} c="#3A6AB8" r={0.5} />
    <Contact p={[x, 0, z]} w={1.4} d={2.4} />
  </group>;
};
const Bunting: React.FC<{ z: number; y: number; t: number }> = ({ z, y, t }) => {
  const a: V3 = [-LANE.half, y, z], b: V3 = [LANE.half, y + 0.2, z - 0.6], n = 22;
  return <group>
    <Wire a={a} b={b} sag={0.45} r={0.004} c="#D8D4CC" />
    {Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, p = sagAt(a, b, 0.45, u); return (
      <mesh key={i} position={[p[0], p[1] - 0.12, p[2]]} rotation={[0.25 * Math.sin(t * 2 + i), 0, Math.PI]}>
        <coneGeometry args={[0.1, 0.24, 3]} /><meshStandardMaterial color={['#E8302E', '#F2B50E', '#2E9A4A', '#2E6AB8', '#E86A9A'][i % 5]} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>); })}
  </group>;
};
const SEGS: [number, number][] = [[14, 8.2], [8.2, 2.1], [2.1, -4.4], [-4.4, -10.8], [-12.6, -19], [-19, -26]];
const Lane: React.FC<{ t: number }> = ({ t }) => {
  const b = lampB(t), road = asphalt();
  const rubble = useMemo(() => Array.from({ length: 260 }, (_, i) => {
    const sd = i % 2 ? 1 : -1, x = sd * (2.15 + rnd(i + 0.1) * 0.65), z = 13 - rnd(i + 0.2) * 38, s = 0.02 + rnd(i + 0.3) ** 3 * 0.08;
    return { p: [x, s * 0.35, z] as V3, s: [s * (1 + rnd(i + 0.4)), s * 0.7, s * (1 + rnd(i + 0.5))] as V3, r: [0, rnd(i + 0.6) * 3, 0] as V3, c: ['#5A5058', '#8A7A6E', '#C8C0AE', '#7A3A2E', '#3A3A44'][i % 5] };
  }), []);
  return <group>
    <Box p={[0, -0.06, -6]} s={[LANE.half * 2 + 0.2, 0.12, 42]} map={road} r={0.42} m={0.05} cast={false} name="road" />
    {[-1, 1].map((s) => <Box key={s} p={[s * LANE.road, 0.03, -6]} s={[0.14, 0.06, 42]} map={curbTex()} r={0.6} cast={false} />)}
    {/* puddles from the evening rain: glossy dark patches that catch the lamps */}
    {[[0.4, -0.6, 1.6, 1.0], [-0.8, -5.2, 1.2, 0.8], [1.2, -8.6, 1.8, 1.1], [-0.5, -13, 1.4, 0.9], [0.6, 4.2, 1.3, 0.8]].map(([x, z, w, d], i) => (
      <mesh key={i} position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, rnd(i) * 3]} scale={[w, d, 1]} receiveShadow><circleGeometry args={[0.5, 24]} /><meshStandardMaterial color="#30303E" roughness={0.06} metalness={0.35} transparent opacity={0.55} />
        </mesh>))}
    {/* the open drain line along the right side, with its grating */}
    <Box p={[2.72, 0.01, -6]} s={[0.26, 0.02, 40]} c="#121014" r={0.3} />
    {Array.from({ length: 40 }, (_, i) => <Box key={i} p={[2.72, 0.025, 13.5 - i * 1.0]} s={[0.28, 0.015, 0.05]} c="#3A3A40" m={0.6} cast={false} />)}
    {[-1, 1].flatMap((s) => SEGS.map(([a, bb], i) => <Block key={s + '_' + i} s={s as -1 | 1} a={a} b={bb} id={i * 2 + (s + 1) / 2} t={t} />))}
    {/* the two alley mouths: dark, a little rubbish, a far bulb */}
    {[-1, 1].map((s) => <group key={'al' + s}>
      <Box p={[s * (LANE.half + 4), 6, -11.7]} s={[0.2, 12, 1.8]} c="#2A2430" cast={false} />
      <Box p={[s * (LANE.half + 2), -0.05, -11.7]} s={[4, 0.1, 1.8]} c="#1E1C22" cast={false} />
      <Glow p={[s * (LANE.half + 3.6), 2.4, -11.7]} s={0.5} col="#FFB060" o={0.6} />
      {[0, 1, 2].map((k) => <mesh key={k} position={[s * (LANE.half + 0.4 + k * 0.5), 0.2, -11.2 - k * 0.3]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.24, 10, 8]} /><meshStandardMaterial color="#1A1A1E" roughness={0.3} /></mesh>)}
    </group>)}
    {/* far ends of the lane: a cross street glowing at the bottom, a wall of flats at the top */}
    <Box p={[0, 7, -27.5]} s={[14, 14, 1]} map={chawl('#6E4E5E', 40)} cast={false} />
    <Glow p={[0, 1.5, -26.5]} s={6} col="#FFB060" o={0.45} />
    <Box p={[0, 7, 15.5]} s={[14, 14, 1]} map={chawl('#5E5E7A', 41)} cast={false} />
    <Lamp p={LAMP_A} k={1} s={-1} />
    <Lamp p={LAMP_B} k={b} s={1} />
    <Lamp p={[-2.2, 3.75, -20.5]} k={1} s={-1} />
    <pointLight position={[-2.2, 3.7, -20.5]} intensity={30} distance={16} color="#FFA040" />
    <Chai />
    <Taxi p={[2.05, 0, 8.5]} yaw={0.02} />
    <Taxi p={[-2.0, 0, -16.5]} yaw={-0.05} />
    <Scooter p={[-2.15, 0, 1.0]} yaw={0.1} col="#C8282E" />
    <Scooter p={[2.3, 0, -14.2]} yaw={-0.2} col="#2E6AB8" />
    {/* crates and a handcart by the chai stall */}
    <group position={[-2.3, 0, -5.2]}>
      {[0, 1].map((k) => <Box key={k} p={[0, 0.16 + k * 0.32, 0]} s={[0.5, 0.3, 0.38]} map={wood('#8A6A3A')} />)}
      <Contact p={[0, 0, 0]} w={0.8} d={0.7} />
    </group>
    <group position={[2.35, 0, 2.6]} rotation={[0, 0.1, 0]}>
      <Box p={[0, 0.75, 0]} s={[0.9, 0.06, 1.8]} map={wood('#9A7A4A')} />
      {[-0.7, 0.7].map((z) => <Cyl key={z} p={[0, 0.38, z]} a={[0.36, 0.36, 0.05]} c="#2A2A2E" rot={[0, 0, Math.PI / 2]} />)}
      <Box p={[0, 0.92, -0.3]} s={[0.7, 0.3, 0.6]} c="#3E8A3A" r={0.9} />
      <Contact p={[0, 0, 0]} w={1.2} d={2.2} />
    </group>
    {/* sagging wires and cables across the lane */}
    {Array.from({ length: 10 }, (_, i) => { const z = 10 - i * 3.6, y = 5.4 + rnd(i) * 2.4; return <Wire key={i} a={[-LANE.half, y, z]} b={[LANE.half, y + rnd(i + 9) - 0.3, z - 1.6 - rnd(i + 3) * 1.2]} sag={0.9 + rnd(i + 5) * 0.6} r={0.012} c="#0E0C12" />; })}
    <Bunting z={-2.6} y={5.0} t={t} />
    <Bunting z={-15.5} y={5.3} t={t} />
    {rubble.map((r, i) => <Box key={i} p={r.p} s={r.s} rot={r.r} c={r.c} cast={false} />)}
    <Motes t={t} c={[LAMP_B[0], 3.4, LAMP_B[2]]} size={[1.2, 1.2, 1.2]} n={40} col="#FFC070" />
    <Motes t={t} c={[0.3, 1.6, -4]} size={[5, 3, 14]} n={160} col="#FFD8A0" />
  </group>;
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => (
  <group>
    <Sky t={t} />
    {PLANES.map((_, i) => <Airliner key={i} t={t} i={i} />)}
    <Lane t={t} />
  </group>
);
void shotNo;

