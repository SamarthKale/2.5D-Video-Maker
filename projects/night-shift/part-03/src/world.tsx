// The two sets: A, a small Mumbai flat bathroom at night; B, a chawl lane at dusk. Procedural textures with bump, metre scale.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, setOf, isNight, isPOV, ROOM, DOOR, PIPE, BULB, HALL_LAMP, SX, SETX, STREET_LAMP, doorOpen, boltSlide, palette, rnd, clamp, sprog, T, cutOf, KITCHEN, BALC, STAIR, stairY } from './cues';
import { Actor, handWorld } from './cast';

export const fxLights = (t: number) => palette(t).lights;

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
const tileTex = (rep: [number, number]) => paint('tile', 512, 512, (g) => {
  g.fillStyle = '#8C958E'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = rnd(x * 7 + y); g.fillStyle = `hsl(${170 + v * 25},18%,${76 + v * 10}%)`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
  grime(g, 512, 512, 70, '#4A4022', 3);
  g.strokeStyle = 'rgba(60,50,40,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(150, 140); g.lineTo(196, 190); g.lineTo(186, 246); g.stroke();
}, rep);
const distemper = (rep: [number, number]) => paint('distemper', 512, 512, (g) => {
  g.fillStyle = '#2E7A76'; g.fillRect(0, 0, 512, 512); grime(g, 512, 512, 160, '#123230', 9, 60); grime(g, 512, 512, 60, '#C8D8C0', 31, 30);
}, rep);
const mosaic = (rep: [number, number]) => paint('mosaic', 512, 512, (g) => {
  g.fillStyle = '#8E8476'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#C9BFA8', '#6E4A3C', '#3E3A38', '#A6705A', '#D9D2C0'][i % 5]; g.save(); g.translate(rnd(i) * 512, rnd(i + 0.5) * 512); g.rotate(rnd(i + 0.7) * 6); const s = 4 + rnd(i + 0.9) * 10; g.fillRect(-s / 2, -s / 3, s, s * 0.66); g.restore(); }
  grime(g, 512, 512, 50, '#20140C', 17);
}, rep);
const wood = (col: string) => paint('wood' + col, 256, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) { g.strokeStyle = i % 2 ? 'rgba(30,14,6,0.3)' : 'rgba(255,220,170,0.12)'; g.lineWidth = 1 + rnd(i) * 3; const x = rnd(i + 0.3) * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, 170, x - 20, 340, x + 8, 512); g.stroke(); }
});
const concrete = (col: string, rep: [number, number]) => paint('conc' + col, 512, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512); grime(g, 512, 512, 220, '#241C1C', 5, 55);
  for (let i = 0; i < 26; i++) { const x = rnd(i + 40) * 512; const gr = g.createLinearGradient(0, 0, 0, 380); gr.addColorStop(0, 'rgba(20,16,14,0.5)'); gr.addColorStop(1, 'rgba(20,16,14,0)'); g.fillStyle = gr; g.fillRect(x, rnd(i + 60) * 130, 5 + rnd(i + 80) * 16, 380); }
}, rep);
const signTex = (txt: string, bg: string, ink: string) => paint('sign' + txt, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = ink; g.lineWidth = 7; g.strokeRect(10, 10, 492, 108);
  g.fillStyle = ink; g.font = '900 72px Arial, "Nirmala UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 68, 460);
  grime(g, 512, 128, 40, '#1A120C', 7, 24);
});

const Box: React.FC<{ p: V3; s: V3; c?: string; map?: THREE.Texture; r?: number; m?: number; rot?: V3; e?: string; ei?: number; cast?: boolean; name?: string }> = ({ p, s, c = '#ffffff', map, r = 0.85, m = 0, rot = [0, 0, 0], e, ei = 1, cast = true, name }) => (
  <mesh position={p} rotation={rot} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial name={name} color={c} map={map ?? null} bumpMap={map ?? null} bumpScale={1.2} roughness={r} metalness={m} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; a: [number, number, number]; c: string; r?: number; m?: number; rot?: V3; e?: string; ei?: number; seg?: number; open?: boolean }> = ({ p, a, c, r = 0.6, m = 0, rot = [0, 0, 0], e, ei = 1, seg = 20, open = false }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[...a, seg, 1, open]} />
    <meshStandardMaterial color={c} roughness={r} metalness={m} side={open ? THREE.DoubleSide : THREE.FrontSide} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} />
  </mesh>
);
let POOL: THREE.Texture | null = null;
const pool = () => (POOL ??= paint('pool', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
const Contact: React.FC<{ p: V3; w: number; d: number }> = ({ p, w, d }) => (
  <mesh position={[p[0], p[1] + 0.008, p[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
    <planeGeometry args={[w, d]} /><meshBasicMaterial map={pool()} color="#1A0E38" transparent opacity={0.75} depthWrite={false} />
  </mesh>
);

// dust hanging in the light: moving air
const Motes: React.FC<{ t: number; c: V3; size: V3; n: number; col: string }> = ({ t, c, size, n, col }) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]);
  const a = geo.attributes.position.array as Float32Array;
  for (let i = 0; i < n; i++) {
    a[i * 3] = c[0] + (rnd(i) - 0.5) * size[0] + 0.06 * Math.sin(t * 0.5 + i);
    a[i * 3 + 1] = c[1] + (((rnd(i + 0.3) + t * 0.012 * (0.5 + rnd(i + 0.8))) % 1) - 0.5) * size[1];
    a[i * 3 + 2] = c[2] + (rnd(i + 0.6) - 0.5) * size[2] + 0.06 * Math.cos(t * 0.4 + i);
  }
  geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
  return <points geometry={geo}><pointsMaterial size={0.018} color={col} map={pool()} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

const Chain: React.FC<{ from: V3; to: V3; sag: number }> = ({ from, to, sag }) => {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]), n = Math.max(6, Math.round(L / 0.052));
  const at = (u: number) => new THREE.Vector3(from[0] + (to[0] - from[0]) * u, Math.max(0.025, from[1] + (to[1] - from[1]) * u - sag * 4 * u * (1 - u)), from[2] + (to[2] - from[2]) * u);
  return <>{Array.from({ length: n }, (_, i) => {
    const p = at((i + 0.5) / n), d = at((i + 1) / n).sub(at(i / n)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), i % 2 ? Math.PI / 2 : 0));
    return <mesh key={i} position={p} quaternion={q} scale={[1.5, 1, 1]} castShadow><torusGeometry args={[0.022, 0.007, 6, 14]} /><meshStandardMaterial color="#9AA0A8" roughness={0.38} metalness={0.85} /></mesh>;
  })}</>;
};

const Pistol: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p} rotation={[0, 0.5, 0]}>
    <Box p={[-0.1, 0.035, 0]} s={[0.21, 0.045, 0.032]} c="#2A2E36" m={0.8} r={0.35} />
    <Box p={[-0.085, 0.002, 0]} s={[0.17, 0.028, 0.028]} c="#1C1F25" m={0.6} r={0.45} />
    <Box p={[0.0, -0.055, 0]} s={[0.05, 0.11, 0.03]} c="#4A2E1E" rot={[0, 0, 0.25]} />
    <mesh position={[-0.055, -0.025, 0]}><torusGeometry args={[0.028, 0.006, 6, 16]} /><meshStandardMaterial color="#1C1F25" metalness={0.7} roughness={0.4} /></mesh>
  </group>
);


// ---------- lipstick drawings on the mirror, mud prints, shoes, flowers, a letter ----------
const RED = '#D4123F', RED2 = '#FF6A86';
const lip = (key: string, draw: (g: CanvasRenderingContext2D) => void) => paint('lip' + key, 256, 256, (g) => {
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = RED; g.fillStyle = RED; g.lineWidth = 15; draw(g);
}, [1, 1], true);
const heartTex = () => lip('heart', (g) => { g.beginPath(); g.moveTo(128, 214); g.bezierCurveTo(14, 140, 44, 38, 104, 58); g.bezierCurveTo(124, 64, 128, 86, 128, 92); g.bezierCurveTo(128, 86, 134, 62, 156, 58); g.bezierCurveTo(214, 40, 242, 140, 128, 214); g.stroke(); g.strokeStyle = RED2; g.lineWidth = 4; g.beginPath(); g.moveTo(68, 80); g.quadraticCurveTo(50, 98, 56, 124); g.stroke(); });
const catTex = () => lip('cat', (g) => {
  g.beginPath(); g.ellipse(124, 150, 70, 62, 0.08, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(68, 112); g.lineTo(62, 50); g.lineTo(108, 92); g.stroke();
  g.beginPath(); g.moveTo(166, 98); g.lineTo(206, 24); g.lineTo(192, 124); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.arc(98, 144, 5, 0, 7); g.fill(); g.beginPath(); g.arc(152, 138, 5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(118, 160); g.lineTo(132, 158); g.lineTo(126, 170); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(126, 170); g.quadraticCurveTo(110, 190, 96, 178); g.moveTo(126, 170); g.quadraticCurveTo(142, 192, 158, 176); g.stroke();
  g.lineWidth = 5; for (const [a, b] of [[-1, -10], [-6, 8], [-2, 24]] as [number, number][]) { g.beginPath(); g.moveTo(70, 166); g.lineTo(18 + a, 166 + b); g.stroke(); g.beginPath(); g.moveTo(180, 160); g.lineTo(236 - a, 160 + b); g.stroke(); }
});
const portraitTex = () => lip('portrait', (g) => {
  g.lineWidth = 11; g.beginPath(); g.ellipse(128, 128, 58, 74, 0.06, 0, 7); g.stroke();
  g.lineWidth = 8; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(78 + i * 15, 70); g.lineTo(70 + i * 17 + (i % 2 ? 8 : -8), 18 + (i % 3) * 10); g.lineTo(84 + i * 15, 52); g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.arc(106, 120, 17, 0, 7); g.stroke(); g.beginPath(); g.arc(150, 126, 17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(123, 122); g.lineTo(133, 124); g.stroke();
  g.beginPath(); g.arc(106, 122, 4, 0, 7); g.fill(); g.beginPath(); g.arc(152, 128, 7, 0, 7); g.fill();
  g.beginPath(); g.moveTo(130, 134); g.lineTo(124, 156); g.lineTo(136, 158); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(92, 176); g.quadraticCurveTo(124, 204, 166, 168); g.stroke();
  g.lineWidth = 3; g.font = '700 34px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; g.textAlign = 'center'; g.fillText('(you)', 128, 236, 120);
});
const kissTex = () => lip('kiss', (g) => { g.beginPath(); g.moveTo(40, 128); g.bezierCurveTo(70, 70, 112, 84, 128, 100); g.bezierCurveTo(144, 84, 186, 70, 216, 128); g.bezierCurveTo(186, 196, 70, 196, 40, 128); g.fill(); g.strokeStyle = '#7A0C28'; g.lineWidth = 5; g.beginPath(); g.moveTo(44, 128); g.quadraticCurveTo(128, 146, 212, 128); g.stroke(); });
const Lipstick: React.FC<{ t: number }> = ({ t }) => {
  const X = ROOM.x1 - 0.058;
  const items: [number, number, number, number, number, THREE.Texture, number][] = [
    [2.0, -0.2, 0.16, 0.0, -9, kissTex(), 0.04], [1.85, 0.3, 0.38, 0.05, T.heart - 0.4, heartTex(), 0.3], [1.5, -0.1, 0.36, 0.06, T.cat - 0.4, catTex(), 0.3], [1.3, 0.44, 0.42, -0.04, T.portrait - 0.45, portraitTex(), 0.3]];
  return <group>{items.map(([y, z, w, r, a, tex, d], i) => { const k = sprog(t, a, a + d); return k < 0.01 ? null :
    <mesh key={i} position={[X, y, z]} rotation={[r, -Math.PI / 2, 0]} scale={[k, k, 1]}><planeGeometry args={[w, w]} /><meshStandardMaterial map={tex} transparent roughness={0.25} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>; })}</group>;
};
const printTex = () => paint('print', 64, 128, (g) => {
  g.fillStyle = '#3B2414'; g.beginPath(); g.ellipse(32, 38, 21, 28, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 100, 16, 20, 0, 0, 7); g.fill(); g.fillRect(20, 60, 24, 24);
  for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(8 + rnd(i) * 48, 4 + rnd(i + 3) * 120, 1.5 + rnd(i + 5) * 3, 0, 7); g.fill(); }
}, [1, 1], true);
const BATH_PRINTS: V3[] = Array.from({ length: 9 }, (_, k) => [0.35 - (k / 8) * 0.17 + (k % 2 ? 0.09 : -0.09), 2.45 - k * 0.2, (rnd(k) - 0.5) * 0.3]);
const HALL_PRINTS: V3[] = Array.from({ length: 9 }, (_, k) => [0.35 + (k % 2 ? 0.1 : -0.1), 2.8 + k * 0.32, (rnd(k + 9) - 0.5) * 0.3]);
const LANE_PRINTS: V3[] = Array.from({ length: 31 }, (_, k) => [SX + 0.15 + (k % 2 ? 0.1 : -0.1), 3.2 - k * 0.7, (rnd(k + 20) - 0.5) * 0.3]);
const Prints: React.FC<{ pts: V3[]; y: number; spin: number }> = ({ pts, y, spin }) => <group>{pts.map(([x, z, j], i) =>
  <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2, 0, spin + j]} renderOrder={1}><planeGeometry args={[0.15, 0.3]} /><meshStandardMaterial map={printTex()} transparent roughness={1} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>)}</group>;
const Shoe: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.03, 0]} s={[0.105, 0.06, 0.28]} c="#E8E4DA" r={0.8} />
    <Box p={[0, 0.085, -0.035]} s={[0.1, 0.07, 0.19]} c="#2E4A8A" r={0.85} />
    <Box p={[0, 0.075, 0.09]} s={[0.095, 0.055, 0.1]} c="#35549A" r={0.85} />
    <Box p={[0, 0.115, -0.09]} s={[0.07, 0.03, 0.07]} c="#1A1A22" r={0.9} />
    <Box p={[0, 0.03, 0.05]} s={[0.112, 0.05, 0.17]} c="#4A2E1A" r={1} />
    {[[0.03, 0.09, 0.12], [-0.03, 0.07, 0.04], [0.02, 0.1, -0.02], [-0.02, 0.06, 0.15]].map(([x, yy, z], i) => <mesh key={i} position={[x, yy, z]}><sphereGeometry args={[0.02 + 0.008 * (i % 2), 8, 6]} /><meshStandardMaterial color="#4A2E1A" roughness={1} /></mesh>)}
    <Contact p={[0, 0, 0]} w={0.4} d={0.5} />
  </group>
);
const Marigolds: React.FC<{ p: V3; n: number }> = ({ p, n }) => <group position={p}>
  {Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28, r = 0.04 + rnd(i) * 0.09; return <group key={i}>
    <mesh position={[Math.cos(a) * r, 0.048, Math.sin(a) * r]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color={['#FF9A1A', '#FFC020', '#FF7A10'][i % 3]} roughness={0.7} /></mesh>
    <mesh position={[Math.cos(a) * (r + 0.07), 0.014, Math.sin(a) * (r + 0.07)]} rotation={[Math.PI / 2, 0, a]}><capsuleGeometry args={[0.006, 0.14, 4, 6]} /><meshStandardMaterial color="#3C7A34" roughness={0.8} /></mesh></group>; })}
  <Contact p={[0, 0, 0]} w={0.5} d={0.45} />
</group>;
const letterTex = () => paint('letter', 256, 320, (g) => {
  g.fillStyle = '#F4EBD0'; g.fillRect(0, 0, 256, 320); grime(g, 256, 320, 14, '#A08860', 4, 22);
  g.strokeStyle = 'rgba(60,90,140,0.25)'; g.lineWidth = 1; for (let y = 62; y < 300; y += 34) { g.beginPath(); g.moveTo(14, y); g.lineTo(242, y); g.stroke(); }
  g.fillStyle = '#1B2A5A'; g.font = '700 32px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; g.textAlign = 'left';
  g.fillText('Meera,', 22, 56, 200); g.fillText('you were right', 22, 100, 220); g.fillText('about the chai.', 22, 134, 220); g.fillText('Sleep well.', 22, 190, 200); g.fillText('- Aarav', 120, 262, 120);
});
const Letter: React.FC = () => <mesh position={[-0.62, 0.014, -1.28]} rotation={[-Math.PI / 2, 0, 0.07]}><planeGeometry args={[0.3, 0.375]} /><meshStandardMaterial map={letterTex()} roughness={0.9} /></mesh>;
const Bolt: React.FC<{ t: number }> = ({ t }) => {
  const k = boltSlide(t), z = ROOM.z1 - 0.045, cx = DOOR.x1 - 0.3 + 0.13 * k;
  return <group>
    <Box p={[cx, 1.25, z]} s={[0.24, 0.03, 0.03]} c="#B8BEC6" m={0.9} r={0.3} cast={false} />
    <Box p={[cx + (k > 0.5 ? 0 : 0.06), 1.25, z - 0.025]} s={[0.025, 0.05, 0.03]} c="#1A1A22" cast={false} />
    {[DOOR.x1 - 0.42, DOOR.x1 - 0.2].map((x) => <Box key={x} p={[x, 1.25, z + 0.005]} s={[0.05, 0.07, 0.025]} c="#8E979E" m={0.85} r={0.4} cast={false} />)}
    <Box p={[DOOR.x1 + 0.035, 1.25, z - 0.005]} s={[0.055, 0.08, 0.04]} c="#8E979E" m={0.85} r={0.4} cast={false} />
  </group>;
};

// ---------- the kitchen ----------
const Kitchen: React.FC<{ t: number }> = ({ t }) => {
  const X = SETX.kitchen, { w, d, h } = KITCHEN, n = shotNo(t), burned = clamp((t - T.burned + 0.3) / 0.5);
  const smokeK = n === 3 ? 0.15 + 0.5 * burned : n === 4 ? 0.7 + 0.3 * burned : 0;
  return <group>
    <Box p={[X, -0.06, 0]} s={[w, 0.12, d]} map={mosaic([3, 3])} r={0.3} name="kitchenFloor" cast={false} />
    <Box p={[X, h + 0.06, 0]} s={[w, 0.12, d]} c="#6A5A58" cast={false} />
    <Box p={[X, h / 2, -d / 2 - 0.06]} s={[w, h, 0.12]} map={distemper([2, 1])} c="#E8B070" />
    <Box p={[X, 1.2, -d / 2 + 0.005]} s={[w - 0.02, 0.62, 0.03]} map={tileTex([6, 1])} r={0.3} />
    <Box p={[X, h / 2, d / 2 + 0.06]} s={[w, h, 0.12]} map={distemper([2, 1])} c="#C8905A" />
    <Box p={[X - w / 2 - 0.06, h / 2, 0]} s={[0.12, h, d]} map={distemper([2, 1])} c="#E8B070" />
    <Box p={[X + w / 2 + 0.06, h / 2, 0]} s={[0.12, h, d]} map={distemper([2, 1])} c="#D89A60" />
    {/* window */}
    <Box p={[X - w / 2 + 0.02, 1.7, -0.2]} s={[0.05, 0.9, 1.1]} c="#FFD9A0" e="#FFB45A" ei={3.2} cast={false} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[X - w / 2 + 0.07, 1.4 + i * 0.2, -0.2]} s={[0.07, 0.025, 1.1]} c="#3A4450" />)}
    {/* counter, stove, pan */}
    <Box p={[X, 0.45, -1.7]} s={[3.0, 0.9, 0.6]} map={wood('#7A5A3A')} r={0.6} />
    <Box p={[X, 0.925, -1.7]} s={[3.04, 0.05, 0.64]} c="#D8CFC0" r={0.35} />
    <Box p={[X + 0.7, 0.96, -1.7]} s={[0.6, 0.03, 0.5]} c="#2A2E36" m={0.7} r={0.35} />
    <mesh position={[X + 0.7, 0.985, -1.7]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.11, 0.014, 6, 24]} /><meshStandardMaterial color="#5CB8FF" emissive="#5CB8FF" emissiveIntensity={3 + burned * 2} /></mesh>
    <Cyl p={[X + 0.7, 1.04, -1.7]} a={[0.17, 0.15, 0.07]} c="#1A1A1E" m={0.7} r={0.4} open />
    <Cyl p={[X + 0.7, 1.062, -1.7]} a={[0.15, 0.15, 0.012]} c={burned > 0.5 ? '#150A06' : '#8A5A2A'} r={0.9} />
    <Box p={[X + 0.97, 1.05, -1.7]} s={[0.24, 0.025, 0.04]} c="#1A1A1E" m={0.6} />
    <Cyl p={[X - 0.7, 1.08, -1.7]} a={[0.1, 0.12, 0.26]} c="#C9CED6" m={0.9} r={0.25} />
    <Cyl p={[X - 0.7, 1.24, -1.7]} a={[0.025, 0.025, 0.05]} c="#2A2A30" />
    <Cyl p={[X - 0.25, 1.0, -1.72]} a={[0.07, 0.065, 0.1]} c="#2E7AC8" r={0.4} />
    <Cyl p={[X - 1.05, 1.0, -1.72]} a={[0.06, 0.06, 0.12]} c="#C8323E" r={0.4} />
    {/* shelf with jars */}
    <Box p={[X, 1.78, -1.9]} s={[2.2, 0.04, 0.2]} map={wood('#6A4A2A')} />
    {Array.from({ length: 10 }, (_, i) => <Cyl key={i} p={[X - 0.95 + i * 0.21, 1.88, -1.9]} a={[0.05, 0.05, 0.14 + rnd(i) * 0.05]} c={['#C8323E', '#E0A82A', '#3A8A4A', '#9A4A2A', '#D8CFC0'][i % 5]} r={0.45} />)}
    {/* fridge */}
    <Box p={[X + 1.2, 0.9, 0.75]} s={[0.7, 1.8, 0.7]} c="#E8E4DA" r={0.3} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[X + 1.2 - 0.2 + i * 0.13, 1.35 + (i % 2) * 0.12, 0.395]} s={[0.07, 0.07, 0.02]} c={['#FF6A86', '#FFD23A', '#4AC8A0', '#6A8AFF'][i]} />)}
    {/* hanging bulb */}
    <Cyl p={[X + 0.1, 2.65, -0.9]} a={[0.004, 0.004, 0.3]} c="#20242A" />
    <mesh position={[X + 0.1, 2.5, -0.9]}><sphereGeometry args={[0.055, 18, 12]} /><meshStandardMaterial color="#FFD08A" emissive="#FFD08A" emissiveIntensity={20} /></mesh>
    <Contact p={[X + 1.2, 0, 0.75]} w={1.0} d={1.0} />
    {smokeK > 0 && Array.from({ length: 12 }, (_, i) => { const u = (t * 0.32 + rnd(i)) % 1; return (
      <sprite key={'k' + i} position={[X + 0.7 + (rnd(i + 2) - 0.5) * 0.22 + u * 0.35, 1.1 + u * 1.5, -1.7 + u * 0.5 + (rnd(i + 5) - 0.5) * 0.12]} scale={0.25 + u * 0.95}>
        <spriteMaterial map={pool()} color="#6A6670" transparent opacity={0.6 * smokeK * Math.sin(u * Math.PI)} depthWrite={false} />
      </sprite>); })}
    <Motes t={t} c={[X, 1.4, 0]} size={[2.6, 1.8, 3]} n={90} col="#FFD08A" />
  </group>;
};

// ---------- the balcony garden at dawn ----------
const Balcony: React.FC<{ t: number }> = ({ t }) => {
  const X = SETX.balcony, { w, z0, z1 } = BALC, zc = (z0 + z1) / 2, dz = z1 - z0;
  const sky = paint('balcsky', 8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7A62C8'); gr.addColorStop(0.45, '#F08A7A'); gr.addColorStop(0.8, '#FFC080'); gr.addColorStop(1, '#FFD8A0'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); });
  const pots = Array.from({ length: 9 }, (_, k) => X - 1.9 + k * 0.47);
  return <group>
    <Box p={[X, -0.06, zc]} s={[w, 0.12, dz]} map={concrete('#8A8078', [3, 1])} r={0.5} name="balconyFloor" cast={false} />
    <Box p={[X, 3.06, zc]} s={[w + 0.2, 0.12, dz + 0.1]} c="#5A4A58" cast={false} />
    <Box p={[X, 1.5, z0 - 0.06]} s={[w, 3.0, 0.12]} map={concrete('#C09070', [3, 2])} />
    <Box p={[X + 1.35, 1.0, z0 + 0.01]} s={[0.9, 2.0, 0.05]} c="#150C1E" />
    <Box p={[X + 1.35, 2.04, z0 + 0.02]} s={[1.0, 0.08, 0.08]} map={wood('#4E2A16')} />
    {[-1, 1].map((s) => <Box key={s} p={[X + 1.35 + s * 0.5, 1.0, z0 + 0.02]} s={[0.07, 2.0, 0.08]} map={wood('#4E2A16')} />)}
    <Box p={[X - w / 2 - 0.06, 1.5, zc]} s={[0.12, 3.0, dz]} map={concrete('#B08462', [1, 2])} />
    <Box p={[X + w / 2 + 0.06, 1.5, zc]} s={[0.12, 3.0, dz]} map={concrete('#B08462', [1, 2])} />
    {/* railing */}
    <Box p={[X, 1.0, z1]} s={[w, 0.05, 0.07]} c="#3A3E48" m={0.7} r={0.4} />
    <Box p={[X, 0.08, z1]} s={[w, 0.05, 0.05]} c="#3A3E48" m={0.7} r={0.4} />
    {Array.from({ length: 30 }, (_, i) => <Box key={i} p={[X - 2.1 + i * 0.145, 0.54, z1]} s={[0.02, 0.92, 0.02]} c="#3A3E48" m={0.7} r={0.4} cast={false} />)}
    {/* pots of marigolds */}
    {pots.map((x, k) => <group key={k}>
      <Cyl p={[x, 0.15, 0.72]} a={[0.15, 0.1, 0.3]} c="#B85A32" r={0.8} />
      <Cyl p={[x, 0.3, 0.72]} a={[0.13, 0.13, 0.015]} c="#2A1A12" r={1} />
      <mesh position={[x, 0.38, 0.72]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.15, 12, 8]} /><meshStandardMaterial color="#3C7A34" roughness={0.9} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[x + (rnd(k * 9 + i) - 0.5) * 0.24, 0.42 + rnd(k * 9 + i + 3) * 0.12, 0.72 + (rnd(k * 9 + i + 6) - 0.5) * 0.2]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color={['#FF9A1A', '#FFC020', '#FF7A10'][(k + i) % 3]} roughness={0.7} emissive="#FF8A10" emissiveIntensity={0.25} /></mesh>)}
      <Contact p={[x, 0, 0.72]} w={0.5} d={0.45} />
    </group>)}
    {/* watering can */}
    <Cyl p={[X - 0.95, 0.14, 0.15]} a={[0.1, 0.1, 0.28]} c="#3A8A9A" m={0.6} r={0.4} />
    <Cyl p={[X - 0.83, 0.24, 0.15]} a={[0.012, 0.02, 0.26]} c="#3A8A9A" m={0.6} rot={[0, 0, -0.9]} />
    <Contact p={[X - 0.95, 0, 0.15]} w={0.4} d={0.35} />
    {/* washing line */}
    <Cyl p={[X, 2.5, -1.3]} a={[0.004, 0.004, w - 0.2]} c="#20242A" rot={[0, 0, Math.PI / 2]} />
    {[-1.5, -0.6, 0.4, 1.3].map((x, i) => <Box key={i} p={[X + x, 2.15, -1.3]} s={[0.4, 0.62, 0.02]} c={['#F4EBD6', '#4AC8A0', '#FF6A86', '#6A8AFF'][i]} rot={[0, 0, 0.04 * Math.sin(t * 1.2 + i)]} r={1} cast={false} />)}
    {/* the city beyond, in dawn haze */}
    <mesh position={[X, 18, 60]}><planeGeometry args={[220, 90]} /><meshBasicMaterial map={sky} fog={false} /></mesh>
    <sprite position={[X - 26, 6, 58]} scale={30}><spriteMaterial map={pool()} color="#FFE0A0" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>
    {Array.from({ length: 26 }, (_, i) => { const x = -38 + i * 3 + (rnd(i) - 0.5) * 2, hh = 6 + rnd(i + 4) * 16, z = 16 + rnd(i + 8) * 22; return <group key={i}>
      <Box p={[X + x, hh / 2, z]} s={[2.6 + rnd(i + 2) * 2, hh, 3]} c={['#6A4A7A', '#5A4070', '#7A5A84'][i % 3]} cast={false} />
      {rnd(i + 7) > 0.5 && <Cyl p={[X + x, hh + 0.6, z]} a={[0.7, 0.7, 1.2]} c="#4A3A54" />}
      {Array.from({ length: 4 }, (_, k) => rnd(i * 5 + k) > 0.5 && <Box key={k} p={[X + x - 0.8 + k * 0.5, 1.5 + rnd(i + k) * (hh - 2), z - 1.52]} s={[0.25, 0.3, 0.04]} c="#FFD08A" e="#FFB45A" ei={1.5} cast={false} />)}
    </group>; })}
    <Motes t={t} c={[X, 1.4, 0]} size={[3.8, 2, 2.4]} n={100} col="#FFD8A0" />
  </group>;
};

// ---------- the stairwell ----------
const Stairs: React.FC<{ t: number }> = ({ t }) => {
  const X = SETX.stairs, { rise, run, n, ztop, w } = STAIR, tex = concrete('#8E7A66', [1, 2]);
  const z0 = -4.4, z1 = 3.4;
  return <group>
    <Box p={[X, -0.06, (z0 + ztop - n * run) / 2 - 0.1]} s={[w, 0.12, ztop - n * run - z0]} map={mosaic([2, 3])} r={0.4} name="stairFloor" cast={false} />
    <Box p={[X, rise * n / 2, ztop + 0.7]} s={[w, rise * n, 1.4]} map={tex} />
    {Array.from({ length: n }, (_, k) => { const y = rise * (n - 1 - k) + rise; return <group key={k}>
      <Box p={[X, y / 2, ztop - k * run - run / 2]} s={[w, y, run]} map={tex} r={0.8} />
      <Box p={[X, y + 0.006, ztop - k * run - run + 0.02]} s={[w, 0.014, 0.05]} c="#C8B890" />
    </group>; })}
    {[-1, 1].map((s) => <Box key={s} p={[X + s * (w / 2 + 0.06), 2.3, (z0 + z1) / 2]} s={[0.12, 4.6, z1 - z0]} map={concrete(s < 0 ? '#9A7A60' : '#8A7058', [3, 2])} />)}
    <Box p={[X, 4.66, (z0 + z1) / 2]} s={[w + 0.3, 0.12, z1 - z0]} c="#4A3A48" cast={false} />
    <Box p={[X, 2.3, z0 - 0.06]} s={[w, 4.6, 0.12]} map={concrete('#7A6A5A', [1, 2])} />
    <Box p={[X, 1.05, z0 + 0.02]} s={[0.9, 2.1, 0.05]} map={wood('#5A301A')} />
    <Box p={[X, 3.4, z1 + 0.06]} s={[w, 2.4, 0.12]} map={concrete('#7A6A5A', [1, 1])} />
    {/* handrail along the left wall, posts per step */}
    <Box p={[X - 0.85, (rise * n + 0.95 + 0.95) / 2, (ztop + ztop - n * run) / 2]} s={[0.05, 0.05, Math.hypot(n * run, rise * n)]} c="#3A3E48" m={0.7} rot={[Math.atan2(rise * n, n * run), 0, 0]} />
    {Array.from({ length: 7 }, (_, k) => { const z = ztop - k * 2 * run, y = stairY(z) + 0.5; return <Cyl key={k} p={[X - 0.85, y, z]} a={[0.015, 0.015, 0.9]} c="#3A3E48" m={0.7} />; })}
    {/* caged bulb, pipe, meter box */}
    <mesh position={[X, 3.1, 0.2]}><sphereGeometry args={[0.07, 18, 12]} /><meshStandardMaterial color="#FFD27A" emissive="#FFD27A" emissiveIntensity={30} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[X, 3.1, 0.2]} rotation={[0, (i * Math.PI) / 3, 0]}><torusGeometry args={[0.12, 0.005, 6, 28]} /><meshStandardMaterial color="#20242A" metalness={0.8} roughness={0.4} /></mesh>)}
    <Cyl p={[X + 0.9, 2.0, 0.5]} a={[0.035, 0.035, 4]} c="#8E979E" m={0.85} r={0.4} />
    <Box p={[X + 0.97, 2.1, -1.4]} s={[0.1, 0.5, 0.4]} c="#6A7A70" m={0.5} />
    <Contact p={[X, 0, -3.2]} w={1.6} d={1.6} />
    <Motes t={t} c={[X, 2, -0.5]} size={[1.8, 3, 5]} n={90} col="#FFD27A" />
  </group>;
};

const Bathroom: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), { x0, x1, z0, z1, h } = ROOM, th = 0.12, tileH = 1.75;
  const wall = (p: V3, s: V3, rep: number) => <>
    <Box p={[p[0], tileH / 2, p[2]]} s={[s[0], tileH, s[2]]} map={tileTex([rep, 3])} r={0.35} />
    <Box p={[p[0], (tileH + h) / 2, p[2]]} s={[s[0], h - tileH, s[2]]} map={distemper([rep / 2, 1])} />
  </>;
  const zombie = actors.find((a) => a.id.startsWith('zombie')), aarav = actors.find((a) => a.id.startsWith('aarav'));
  const night = isNight(n); const open = doorOpen(t), bulb = palette(t).lights.find((l) => l.pos === BULB)!;
  const W = DOOR.x1 - DOOR.x0;
  // her own hands in the POV shots
  const handsUp = 0;
  const hy = n === 1 ? 0.72 : 0.12 + 0.38 * handsUp, hz = n === 1 ? -1.2 : -0.62;
  const hx = n === 1 ? -0.68 : -0.5;
  return <group>
    <Box p={[0, -0.06, 0]} s={[x1 - x0, 0.12, z1 - z0]} map={mosaic([3, 5])} r={0.3} name="bathFloor" cast={false} />
    <Box p={[0, h + 0.06, 0]} s={[x1 - x0, 0.12, z1 - z0]} c="#4C5A58" cast={false} />
    {wall([x0 - th / 2, 0, 0], [th, 0, z1 - z0], 8)}
    {wall([x1 + th / 2, 0, 0], [th, 0, z1 - z0], 8)}
    {wall([0, 0, z0 - th / 2], [x1 - x0, 0, th], 5)}
    {wall([(x0 + DOOR.x0) / 2, 0, z1 + th / 2], [DOOR.x0 - x0, 0, th], 2.4)}
    {wall([(x1 + DOOR.x1) / 2, 0, z1 + th / 2], [x1 - DOOR.x1, 0, th], 1.2)}
    <Box p={[(DOOR.x0 + DOOR.x1) / 2, (DOOR.h + h) / 2, z1 + th / 2]} s={[W, h - DOOR.h, th]} map={distemper([1, 0.5])} />
    {/* door leaf, hinged at x0 and swinging into the room */}
    <group position={[DOOR.x0, 0, z1]} rotation={[0, open, 0]}>
      <Box p={[W / 2, DOOR.h / 2, 0.02]} s={[W - 0.02, DOOR.h - 0.02, 0.045]} map={wood('#6E3F22')} r={0.55} />
      {[0.55, 1.55].map((y) => <Box key={y} p={[W / 2, y, -0.012]} s={[W - 0.28, 0.72, 0.02]} map={wood('#5A301A')} />)}
      <Cyl p={[W - 0.1, 1.02, -0.05]} a={[0.028, 0.028, 0.06]} c="#C9A23A" m={0.9} r={0.25} rot={[Math.PI / 2, 0, 0]} />
      <Box p={[W - 0.16, 1.55, -0.03]} s={[0.22, 0.035, 0.02]} c="#9AA0A8" m={0.9} r={0.3} />
    </group>
    {[DOOR.x0 - 0.035, DOOR.x1 + 0.035].map((x) => <Box key={x} p={[x, DOOR.h / 2, z1]} s={[0.07, DOOR.h, 0.18]} map={wood('#4E2A16')} />)}
    <Box p={[(DOOR.x0 + DOOR.x1) / 2, DOOR.h + 0.035, z1]} s={[W + 0.14, 0.07, 0.18]} map={wood('#4E2A16')} />
    {/* hallway beyond the door */}
    <Box p={[0.35, -0.06, z1 + 1.6]} s={[2.4, 0.12, 3.2]} map={mosaic([2, 3])} cast={false} />
    <Box p={[0.35, h / 2, z1 + 3.2]} s={[2.4, h, 0.1]} c="#B4703C" map={concrete('#B4703C', [1, 1])} />
    {[-0.9, 1.6].map((x) => <Box key={x} p={[x, h / 2, z1 + 1.6]} s={[0.1, h, 3.2]} map={concrete('#9A5C34', [2, 1])} />)}
    <Box p={[0.35, h + 0.05, z1 + 1.6]} s={[2.5, 0.1, 3.2]} c="#6A4A38" cast={false} />
    <mesh position={HALL_LAMP}><sphereGeometry args={[0.09, 20, 14]} /><meshStandardMaterial color="#FFC26A" emissive="#FFB050" emissiveIntensity={isNight(n) ? 28 : 8} /></mesh>
    <Box p={[1.0, 1.75, z1 + 3.12]} s={[0.42, 0.6, 0.03]} c="#E8D8A8" />
    <Box p={[-0.35, 0.3, z1 + 2.9]} s={[0.6, 0.6, 0.4]} map={wood('#7A4A26')} />
    {/* caged bulb */}
    <group position={BULB}>
      <mesh><sphereGeometry args={[0.055, 20, 14]} /><meshStandardMaterial color={bulb.col} emissive={bulb.col} emissiveIntensity={36} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, (i * Math.PI) / 3, 0]}><torusGeometry args={[0.105, 0.005, 6, 28]} /><meshStandardMaterial color="#20242A" metalness={0.8} roughness={0.4} /></mesh>)}
      <Box p={[-0.16, 0.02, 0]} s={[0.12, 0.09, 0.09]} c="#2A2E34" m={0.6} cast={false} />
    </group>
    {/* GI pipe, tap, bracket clamps */}
    <Cyl p={[PIPE[0], h / 2, PIPE[2]]} a={[0.032, 0.032, h]} c="#8E979E" m={0.85} r={0.4} />
    {[0.45, 1.3, 2.3].map((y) => <Cyl key={y} p={[PIPE[0], y, PIPE[2]]} a={[0.05, 0.05, 0.06]} c="#5E666E" m={0.85} r={0.45} />)}
    <Cyl p={[PIPE[0] + 0.11, 0.78, PIPE[2]]} a={[0.022, 0.022, 0.22]} c="#C9A23A" m={0.9} r={0.3} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[PIPE[0] + 0.21, 0.73, PIPE[2]]} a={[0.02, 0.026, 0.1]} c="#C9A23A" m={0.9} r={0.3} />
    {/* bucket, mug, stool */}
    <Cyl p={[PIPE[0] + 0.26, 0.19, PIPE[2] + 0.17]} a={[0.17, 0.135, 0.38]} c="#C8323E" r={0.35} open />
    <Contact p={[PIPE[0] + 0.26, 0, PIPE[2] + 0.17]} w={0.55} d={0.5} />
    <Cyl p={[0.95, 0.075, -2.3]} a={[0.075, 0.065, 0.15]} c="#1E86C8" r={0.35} open />
    <Contact p={[0.95, 0, -2.3]} w={0.3} d={0.28} />
    <Box p={[1.28, 0.26, -1.75]} s={[0.4, 0.05, 0.34]} c="#E0872A" r={0.4} />
    {[[1.12, -1.88], [1.44, -1.88], [1.12, -1.62], [1.44, -1.62]].map(([x, z]) => <Box key={x + '' + z} p={[x, 0.12, z]} s={[0.045, 0.24, 0.045]} c="#B8681C" />)}
    <Contact p={[1.28, 0, -1.75]} w={0.6} d={0.5} />
    {/* geyser, mirror with shelf, louvred window, towel */}
    <Cyl p={[0.95, 2.3, z0 + 0.22]} a={[0.19, 0.19, 0.55]} c="#E6E2D6" r={0.3} />
    <Box p={[0.95, 2.18, z0 + 0.42]} s={[0.12, 0.07, 0.02]} c="#C8323E" />
    <Cyl p={[0.95, 1.75, z0 + 0.1]} a={[0.015, 0.015, 0.55]} c="#8E979E" m={0.8} />
    <Box p={[x1 - 0.03, 1.5, 0.1]} s={[0.04, 1.3, 1.1]} c="#8A98A0" r={0.55} m={0.15} />
    <Lipstick t={t} />
    <Prints pts={BATH_PRINTS} y={0.012} spin={0} />
    <Prints pts={HALL_PRINTS} y={0.012} spin={Math.PI} />
    <Shoe p={[0.02, 0, 0.8]} yaw={0.5} /><Shoe p={[0.27, 0, 0.9]} yaw={-0.3} />
    <Marigolds p={[-1.0, 0.0, -1.1]} n={9} />
    <Letter />
    <Bolt t={t} />
    <Box p={[0.35, 1.05, 5.72]} s={[1.0, 2.1, 0.06]} map={wood('#5A301A')} /><Cyl p={[0.0, 1.0, 5.66]} a={[0.03, 0.03, 0.06]} c="#C9A23A" m={0.9} r={0.25} rot={[Math.PI / 2, 0, 0]} />
            <Box p={[x0 + 0.02, 2.45, -1.35]} s={[0.05, 0.5, 0.72]} c={night ? "#6FA0E8" : "#FFD9A0"} e={night ? "#5C86FF" : "#FFB45A"} ei={night ? 1.6 : 3.2} cast={false} />
    {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[x0 + 0.07, 2.25 + i * 0.1, -1.35]} s={[0.09, 0.018, 0.72]} c="#3A4450" rot={[0, 0, -0.6]} />)}
    <Cyl p={[x1 - 0.07, 1.72, 1.55]} a={[0.012, 0.012, 0.62]} c="#9AA0A8" m={0.9} rot={[Math.PI / 2, 0, 0]} />
    <Box p={[x1 - 0.07, 1.38, 1.5]} s={[0.05, 0.7, 0.4]} c="#D84A5A" r={1} />
    <Box p={[x1 - 0.02, 2.35, 1.9]} s={[0.03, 0.45, 0.32]} c="#E8D8A8" />
    <Cyl p={[0.2, 0.006, -0.9]} a={[0.11, 0.11, 0.012]} c="#4E565E" m={0.8} r={0.5} />
    {zombie && <Chain from={[PIPE[0], 0.42, PIPE[2]]} to={handWorld(zombie, cam, 'L', 0.05)} sag={0.3} />}
    {n === 99 && aarav && <Pistol p={handWorld(aarav, cam, 'L', 0.06)} />}
    {isPOV(n) && handsUp > 0.02 && <group>
      {[-1, 1].map((k) => <group key={k}>
        <mesh position={[hx + k * 0.17, hy, hz]} scale={[1, 0.75, 1.25]} castShadow><sphereGeometry args={[0.062, 20, 16]} /><meshStandardMaterial color="#8FA892" roughness={0.75} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[hx + k * (0.125 + i * 0.03), hy + 0.012, hz + 0.095]} rotation={[1.25, 0, -k * (i - 1.5) * 0.14]}><capsuleGeometry args={[0.013, 0.085, 4, 8]} /><meshStandardMaterial color="#7E9882" roughness={0.75} /></mesh>)}
        <mesh position={[hx + k * 0.2, hy - 0.04, hz - 0.25]} rotation={[Math.PI / 2 - 0.2, 0, k * 0.12]} castShadow><capsuleGeometry args={[0.04, 0.42, 6, 12]} /><meshStandardMaterial color="#86A08A" roughness={0.8} /></mesh>
        <mesh position={[hx + k * 0.178, hy - 0.012, hz - 0.085]} rotation={[0.2, 0, 0]}><torusGeometry args={[0.052, 0.014, 8, 22]} /><meshStandardMaterial color="#9AA0A8" metalness={0.85} roughness={0.35} /></mesh>
      </group>)}
      <Chain from={[hx - 0.17, hy - 0.04, hz - 0.09]} to={[hx + 0.17, hy - 0.04, hz - 0.09]} sag={0.09} />
    </group>}
    {n === 99 && <Chain from={[PIPE[0], 0.42, PIPE[2]]} to={[hx - 0.17, Math.max(0.1, hy - 0.05), hz - 0.1]} sag={0.42} />}
    {n === 99 && <Chain from={[PIPE[0], 0.42, PIPE[2]]} to={[hx - 0.17, hy - 0.05, hz - 0.1]} sag={0.3} />}
    <Motes t={t} c={[-0.6, 1.6, 0]} size={[2, 1.9, 3.6]} n={130} col={bulb.col} />
  </group>;
};

const Taxi: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.55, 0]} s={[1.5, 0.55, 3.95]} c="#14161C" r={0.3} m={0.4} />
    <Box p={[0, 0.86, 0]} s={[1.52, 0.035, 3.97]} c="#C9CED6" r={0.25} m={0.9} />
    <Box p={[0, 1.13, -0.1]} s={[1.38, 0.52, 2.1]} c="#24384A" r={0.12} m={0.6} />
    {[-1.1, -0.1, 0.9].map((z) => <Box key={z} p={[0, 1.13, z]} s={[1.41, 0.53, 0.13]} c="#F2B50E" r={0.35} />)}
    <Box p={[0, 1.42, -0.1]} s={[1.42, 0.1, 2.14]} c="#F2B50E" r={0.35} m={0.3} />
    {[-0.55, 0.55].map((x) => <Box key={x} p={[x, 1.6, -0.1]} s={[0.035, 0.035, 1.7]} c="#C9CED6" m={0.9} r={0.3} />)}
    {[-0.8, -0.3, 0.2, 0.65].map((z) => <Box key={z} p={[0, 1.6, z]} s={[1.14, 0.03, 0.035]} c="#C9CED6" m={0.9} r={0.3} />)}
    {[-0.55, 0.55].flatMap((x) => [-0.8, 0.6].map((z) => <Box key={x + '' + z} p={[x, 1.53, z]} s={[0.03, 0.14, 0.03]} c="#C9CED6" m={0.9} />))}
    {[-0.74, 0.74].flatMap((x) => [-1.3, 1.3].map((z) => <group key={x + '' + z}>
      <Cyl p={[x, 0.31, z]} a={[0.31, 0.31, 0.2]} c="#0C0C0E" r={0.9} rot={[0, 0, Math.PI / 2]} />
      <Cyl p={[x * 1.04, 0.31, z]} a={[0.17, 0.17, 0.2]} c="#B8BEC6" m={0.85} r={0.35} rot={[0, 0, Math.PI / 2]} />
    </group>))}
    {[-2.02, 2.02].map((z) => <Box key={z} p={[0, 0.38, z]} s={[1.56, 0.12, 0.12]} c="#C9CED6" m={0.9} r={0.25} />)}
    {[-0.55, 0.55].map((x) => <Cyl key={x} p={[x, 0.66, 2.0]} a={[0.1, 0.1, 0.06]} c="#FFF2C0" e="#FFD070" ei={7} rot={[Math.PI / 2, 0, 0]} />)}
    <Contact p={[0, -p[1], 0]} w={2.4} d={4.8} />
  </group>
);

const SIGNS: [string, string, string][] = [['चाय', '#C8282E', '#FFF2D0'], ['MEDICAL', '#1E7A4A', '#F4F0E0'], ['शर्मा स्टोर्स', '#1E4A9A', '#FFE070'], ['XEROX', '#E8A81E', '#20140C'], ['TAILORS', '#7A2E7A', '#FFE8F4'], ['मोबाइल', '#D85A1E', '#FFF2D0']];
const Street: React.FC<{ t: number }> = ({ t }) => {
  const WALLS = ['#B48A6E', '#7E8E8A', '#A86A58', '#9A9070', '#8A7288', '#6E7E92'];
  const WASH = ['#D84A5A', '#2E9A9A', '#E86A9A', '#4A6AC8', '#F4EBD6', '#7AB04A'];
  const block = (side: -1 | 1, i: number) => {
    const z = 4 - i * 7.2, hgt = 10 + rnd(i * 3 + side) * 4.5, x = SX + side * 3.9, fx = SX + side * 2.9, id = i * 2 + (side + 1) / 2;
    const lit = (k: number) => rnd(id * 31 + k) > 0.72;
    return <group key={side + '_' + i}>
      <Box p={[SX + side * 6.4, hgt / 2, z - 3.6]} s={[7, hgt, 7.1]} map={concrete(WALLS[id % 6], [2, 3])} />
      <Box p={[x - side * 0.93, hgt + 0.15, z - 3.6]} s={[0.3, 0.3, 7.1]} c="#4A3A38" />
      {[0, 1, 2].map((fl) => <group key={fl}>
        <Box p={[fx - side * 0.0, 3.15 + fl * 2.7, z - 3.6]} s={[0.95, 0.1, 6.9]} c="#6A5A56" />
        <Box p={[fx - side * 0.45, 4.08 + fl * 2.7, z - 3.6]} s={[0.045, 0.05, 6.9]} c="#2E4A48" m={0.6} />
        {Array.from({ length: 14 }, (_, k) => <Box key={k} p={[fx - side * 0.45, 3.63 + fl * 2.7, z - 0.4 - k * 0.5]} s={[0.025, 0.88, 0.025]} c="#2E4A48" m={0.6} cast={false} />)}
        {[0, 1, 2].map((k) => <group key={'w' + k}>
          <Box p={[SX + side * 2.87, 4.2 + fl * 2.7, z - 1.4 - k * 2.2]} s={[0.1, 1.25, 1.05]} c={lit(fl * 3 + k) ? '#FFC66A' : '#1C2234'} e={lit(fl * 3 + k) ? '#FF9A30' : undefined} ei={2.2} cast={false} />
          <Box p={[SX + side * 2.83, 4.2 + fl * 2.7, z - 1.4 - k * 2.2]} s={[0.1, 1.3, 0.07]} c="#3E2C24" cast={false} />
          <Box p={[SX + side * 2.8, 4.93 + fl * 2.7, z - 1.4 - k * 2.2]} s={[0.4, 0.07, 1.35]} c="#5A4A46" />
        </group>)}
        {rnd(id + fl * 9) > 0.35 && Array.from({ length: 4 }, (_, k) => <Box key={'l' + k} p={[fx - side * 0.5, 3.72 + fl * 2.7, z - 1.6 - k * 0.55]} s={[0.03, 0.62 + rnd(k + id) * 0.25, 0.42]} c={WASH[(id + fl + k) % 6]} rot={[0, 0, 0.06 * Math.sin(t * 1.6 + k + id)]} r={1} />)}
      </group>)}
      <Box p={[SX + side * 2.86, 1.2, z - 3.6]} s={[0.1, 2.4, 3.4]} c={WASH[(id + 3) % 6]} r={0.55} m={0.35} />
      {Array.from({ length: 11 }, (_, k) => <Box key={'s' + k} p={[SX + side * 2.79, 0.18 + k * 0.21, z - 3.6]} s={[0.05, 0.035, 3.4]} c="#20242C" cast={false} />)}
      <mesh position={[SX + side * 2.74, 2.72, z - 3.6]} rotation={[0, -side * Math.PI / 2, 0]}>
        <planeGeometry args={[3.3, 0.72]} /><meshStandardMaterial map={signTex(...SIGNS[id % 6])} roughness={0.7} />
      </mesh>
    </group>;
  };
  const rubble = useMemo(() => Array.from({ length: 420 }, (_, i) => {
    const x = SX + (i % 2 ? 1 : -1) * (2.15 + rnd(i + 0.1) * 0.5), z = 5 - rnd(i + 0.2) * 32, s = 0.02 + rnd(i + 0.3) ** 3 * 0.09;
    return { p: [x, s * 0.35, z] as V3, s: [s * (1 + rnd(i + 0.4)), s * 0.7, s * (1 + rnd(i + 0.5))] as V3, r: [0, rnd(i + 0.6) * 3, 0] as V3, c: ['#5A5058', '#8A7A6E', '#C8C0AE', '#7A3A2E', '#3A3A44'][i % 5] };
  }), []);
  return <group>
    <Box p={[SX, -0.06, -14]} s={[5.8, 0.12, 42]} map={concrete('#4A4652', [2, 14])} r={0.45} cast={false} name="road" />
    {[-1, 1].map((s) => <Box key={s} p={[SX + s * 2.7, 0.06, -14]} s={[0.5, 0.12, 42]} c="#8A8288" />)}
    {[-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => block(s as -1 | 1, i)))}
    <Box p={[SX, 8, -35]} s={[30, 16, 1]} map={concrete('#4E3448', [5, 3])} cast={false} />
    <mesh position={[SX, 11, -34]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color={shotNo(t) === 28 ? '#0B0A1A' : '#C24A38'} fog={false} /></mesh>
    <Box p={[SX, 8, 12]} s={[30, 16, 1]} map={concrete('#4E3448', [5, 3])} cast={false} />
    <mesh position={[SX, 11, 11.4]} rotation={[0, Math.PI, 0]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color={shotNo(t) === 28 ? '#0B0A1A' : '#C24A38'} fog={false} /></mesh>
    <Prints pts={LANE_PRINTS} y={0.012} spin={0} />
    <Cyl p={[SX + 0.15, 0.012, -18.5]} a={[0.42, 0.42, 0.024]} c="#2A2A30" m={0.7} r={0.5} />
    <Cyl p={[SX + 0.15, 0.026, -18.5]} a={[0.3, 0.3, 0.012]} c="#101014" m={0.5} r={0.7} />
    {/* lamp post */}
    <Cyl p={[STREET_LAMP[0] - 0.12, 1.85, STREET_LAMP[2]]} a={[0.045, 0.065, 3.7]} c="#3A4A48" m={0.6} />
    <Box p={[STREET_LAMP[0], 3.7, STREET_LAMP[2]]} s={[0.42, 0.12, 0.2]} c="#2A3432" m={0.6} />
    <mesh position={STREET_LAMP}><sphereGeometry args={[0.13, 20, 14]} /><meshStandardMaterial color="#FFB050" emissive="#FF9A2E" emissiveIntensity={32} /></mesh>
    {/* sagging wires */}
    {Array.from({ length: 9 }, (_, i) => {
      const z = 1 - i * 3.3, y = 5.2 + rnd(i) * 2.6, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(SX - 2.9, y, z), new THREE.Vector3(SX, y - 1.0 - rnd(i + 5), z - 1.3), new THREE.Vector3(SX + 2.9, y + rnd(i + 9) - 0.3, z - 2.4));
      return <mesh key={i}><tubeGeometry args={[c, 24, 0.014, 5]} /><meshStandardMaterial color="#0E0C12" /></mesh>;
    })}
    <Taxi p={[SX + 2.3, 0, -3.4]} yaw={0.03} />
    <Taxi p={[SX - 2.2, 0, -25]} yaw={-0.08} />
    {rubble.map((r, i) => <Box key={i} p={r.p} s={r.s} rot={r.r} c={r.c} />)}
    {/* smoke from further up the lane */}
    {Array.from({ length: 9 }, (_, i) => { const u = (t * 0.07 + rnd(i)) % 1; return (
      <sprite key={'sm' + i} position={[SX + (rnd(i + 2) - 0.5) * 6 + u * 1.2, 1.5 + u * 8, -19 - rnd(i + 4) * 8]} scale={3 + u * 6}>
        <spriteMaterial map={pool()} color="#4A2E3E" transparent opacity={0.55 * Math.sin(u * Math.PI)} depthWrite={false} />
      </sprite>); })}
    <Motes t={t} c={[SX, 2, -3]} size={[5, 4, 10]} n={200} col="#FF9A50" />
  </group>;
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const s = setOf(shotNo(t));
  return s === 'street' ? <Street t={t} /> : s === 'kitchen' ? <Kitchen t={t} /> : s === 'balcony' ? <Balcony t={t} /> : s === 'stairs' ? <Stairs t={t} /> : <Bathroom t={t} cam={cam} actors={actors} />;
};
void clamp; void cutOf;
