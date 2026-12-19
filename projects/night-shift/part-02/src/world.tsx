// The two sets: A, a small Mumbai flat bathroom at night; B, a chawl lane at dusk. Procedural textures with bump, metre scale.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { NOTE_Z, V3, shotNo, isStreet, isPOV, ROOM, DOOR, PIPE, BULB, HALL_LAMP, SX, STREET_LAMP, doorOpen, palette, rnd, clamp, sprog, T, cutOf } from './cues';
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


const noteTex = (txt: string, col: string, ink = '#1A1208') => paint('note' + txt, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = txt.split(' '); const lines: string[] = []; let cur = '';
  const size = txt.length > 30 ? 34 : txt.length > 14 ? 42 : 56; g.font = `700 ${size}px "Segoe Print","Bradley Hand","Comic Sans MS",cursive`;
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (g.measureText(t2).width > 220 && cur) { lines.push(cur); cur = w; } else cur = t2; }
  lines.push(cur); const lh = size * 1.12;
  lines.forEach((l, i) => g.fillText(l, 128 + (rnd(i + txt.length) - 0.5) * 6, 128 - ((lines.length - 1) * lh) / 2 + i * lh, 230));
});
const lastNote = () => paint('lastnote', 256, 256, (g) => {
  g.fillStyle = '#FF8A8A'; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#2A0A0A'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 46px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; g.fillText('NEVER take', 128, 36, 230);
  g.fillText('sleeping pills.', 128, 84, 232);
  g.font = '700 34px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; g.fillText('No dreams =', 128, 152, 220); g.fillText("I'm stuck in", 128, 190, 220); g.fillText('there forever.', 128, 226, 220);
});
// y, z, size, rotation, colour, text
const NOTES: [number, number, number, number, string, string][] = [
  [1.84, NOTE_Z.dont, 0.24, 0.04, '#FFE066', "Don't panic."],
  [1.72, NOTE_Z.chai, 0.24, -0.05, '#FF9EC8', 'I made chai.'],
  [1.42, NOTE_Z.snore, 0.26, 0.03, '#8FE0A8', "You snore, even when I'm the one sleeping."],
  [1.9, -0.45, 0.2, -0.08, '#9ED2FF', 'Drink water!'],
  [1.66, -0.4, 0.2, 0.06, '#FFE066', "Sorry about the hands"],
  [1.52, -0.12, 0.2, -0.03, '#FFB27A', 'Eat something real'],
  [1.95, 0.4, 0.2, 0.05, '#FF9EC8', 'Mind the chain'],
  [1.7, 0.52, 0.2, -0.06, '#8FE0A8', 'Sunrise is 6:14'],
  [1.5, 0.5, 0.2, 0.04, '#9ED2FF', "I'm still me"],
  [1.28, -0.35, 0.2, -0.04, '#FFE066', 'Charge the phone'],
  [1.4, -0.46, 0.2, 0.07, '#FFB27A', 'Brush. Please.'],
];
const Notes: React.FC<{ t: number }> = ({ t }) => {
  const X = ROOM.x1 - 0.055, last = lastNote();
  const stroke = (k: number) => clamp((t - [T.underlined, T.three, T.times][k]) / 0.35);
  return <group>
    {NOTES.map(([y, z, w, r, c, txt], i) => <mesh key={i} position={[X, y, z]} rotation={[r, -Math.PI / 2, 0]}><planeGeometry args={[w, w]} /><meshStandardMaterial map={noteTex(txt, c)} roughness={0.9} /></mesh>)}
    <mesh position={[X, 1.04, 0.1]} rotation={[0.02, -Math.PI / 2, 0]}><planeGeometry args={[0.4, 0.4]} /><meshStandardMaterial map={last} roughness={0.9} /></mesh>
    {[0, 1, 2].map((k) => <mesh key={k} position={[X - 0.004 - k * 0.0005, 1.071 - k * 0.0095, 0.1 - 0.17 * (1 - stroke(k))]} rotation={[0, -Math.PI / 2, 0]} scale={[Math.max(0.001, stroke(k)), 1, 1]}>
      <planeGeometry args={[0.31, 0.006]} /><meshBasicMaterial color="#D01818" /></mesh>)}
  </group>;
};

const Bathroom: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), { x0, x1, z0, z1, h } = ROOM, th = 0.12, tileH = 1.75;
  const wall = (p: V3, s: V3, rep: number) => <>
    <Box p={[p[0], tileH / 2, p[2]]} s={[s[0], tileH, s[2]]} map={tileTex([rep, 3])} r={0.35} />
    <Box p={[p[0], (tileH + h) / 2, p[2]]} s={[s[0], h - tileH, s[2]]} map={distemper([rep / 2, 1])} />
  </>;
  const zombie = actors.find((a) => a.id.startsWith('zombie')), aarav = actors.find((a) => a.id.startsWith('aarav'));
  const night = n === 9 || n === 10; const open = doorOpen(t), bulb = palette(t).lights.find((l) => l.pos === BULB)!;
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
    <mesh position={HALL_LAMP}><sphereGeometry args={[0.09, 20, 14]} /><meshStandardMaterial color="#FFC26A" emissive="#FFB050" emissiveIntensity={n >= 9 ? 28 : 6} /></mesh>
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
    <Notes t={t} />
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
    <mesh position={[SX, 11, -34]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color="#C24A38" fog={false} /></mesh>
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
  const n = shotNo(t);
  return isStreet(n) ? <Street t={t} /> : <Bathroom t={t} cam={cam} actors={actors} />;
};
void clamp; void cutOf;
