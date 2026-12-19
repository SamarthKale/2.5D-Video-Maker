// THE CONTRACT for "Aeroplane" (Meera & Aarav): timing on the song's downbeats (track.json from librosa), layout, light, camera.
import track from './track.json';

export const FPS = 30;
type Track = { duration: number; downbeats: number[]; beats: number[]; jaw: number[]; vis: number[]; pitch: number[]; hold: number[]; hit: number[] };
export const TR = track as unknown as Track;
export const DURATION = Math.floor(TR.duration * FPS) / FPS;
const D = TR.downbeats;
export const db = (i: number) => D[i];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;

// performance track at time t (frame-accurate, 1 frame lead so the mouth shapes just before the sound like a real singer)
export const perf = (t: number) => {
  const f = clamp(Math.round(t * FPS) + 1, 0, TR.jaw.length - 1);
  return { jaw: TR.jaw[f], vis: TR.vis[f], pitch: TR.pitch[f], hold: TR.hold[f], hit: TR.hit[f] };
};
// downbeat accent: 0 between bars, a short wind-up/hit/hold envelope at each downbeat
export const barAccent = (t: number) => {
  let best = 0;
  for (const d of D) { const x = t - d; if (x > -0.2 && x < 0.9) best = Math.max(best, x < 0 ? -0.25 * smooth((x + 0.2) / 0.2) : 1 - smooth((x - 0.15) / 0.75)); }
  return best;
};

// ---------- the shots (cuts on downbeats) ----------
export const T = {
  meera: D[4], turn: D[5], ots: D[6], chorus1: D[7], blush: D[10], fold: D[11], throw1: D[13], catch1: D[14],
  rap: D[15], rack: D[16], nervous: D[17], reply: D[19], throw2: D[20], catch2: D[21], note: D[22], joy: D[23],
  night: (D[24] + D[25]) / 2, two: D[26], close: D[28], plane: D[30], crane: D[32], end: 0,
};
T.end = DURATION;
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= [0, D[2], D[4], D[6], D[7], D[9], D[11], D[13], D[14], D[15], D[17], D[19], D[21], D[22], D[23], T.night, D[26], D[28], D[30], D[32]].map((x, i) => (i ? cutAt(x) : 0)));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const isPOV = (_n: number) => false;
export const NSHOTS = 20;

// ---------- one set: two Mumbai terraces across a narrow gap ----------
export type SetName = 'roof';
export const SETX: Record<SetName, number> = { roof: 0 };
export const setOf = (_n: number): SetName => 'roof';
export const ROOF = { gap: 0.7, x0: -4.6, x1: 4.6, z0: -3.6, z1: 3.6, wall: 0.82 };
export const A_SPOT: V3 = [-1.2, 0, 0.25];   // Aarav at his parapet
export const M_SPOT: V3 = [1.25, 0, -0.35];  // Meera at hers
export const M_LINE: V3 = [1.95, 0, -0.6];  // Meera at her washing line (opening)
export const LINE_X = 2.4;                   // Meera's washing line runs along z at this x
export const MUMTY = { x: -3.6, z: 1.9 };     // the stair-head room on Aarav's terrace, door facing +x
export const NIGHT_A: V3 = [-1.85, 0, 0.75], NIGHT_M: V3 = [-1.25, 0, 0.95];

// time of day: dusk until the paper plane flies, blue hour for the notes, night from the drop
export type Tod = 'dusk' | 'blue' | 'night';
export const tod = (t: number): Tod => (t < cutOf(8) ? 'dusk' : t < T.night ? 'blue' : 'night');
// the string lights on Aarav's terrace switch on at the drop
export const lightsOn = (t: number) => (t < T.night ? 0 : clamp((t - T.night) / 0.08));

// ---------- the aeroplanes (a real thing in Mumbai: terraces under the final approach) ----------
export type Plane = { t0: number; t1: number; a: V3; b: V3; s: number };
export const PLANES: Plane[] = [
  { t0: -2, t1: 10, a: [80, 24, -40], b: [-40, 20, -80], s: 1.2 },
  { t0: 22, t1: 36, a: [60, 28, 70], b: [70, 24, -90], s: 1.0 },
  { t0: 52, t1: 66, a: [40, 18, -60], b: [-35, 14, 30], s: 1.3 },   // the low one overhead at the end
];
export const planeAt = (p: Plane, t: number): V3 => { const u = (t - p.t0) / (p.t1 - p.t0); return [lerp(p.a[0], p.b[0], u), lerp(p.a[1], p.b[1], u), lerp(p.a[2], p.b[2], u)]; };

// ---------- the paper aeroplane ----------
const A_HAND: V3 = [-0.95, 1.28, 0.3], M_HAND: V3 = [1.02, 1.3, -0.3];
export const FLIGHT1 = { t0: T.throw1 + 0.62, t1: T.catch1 + 0.3, from: A_HAND, to: M_HAND };
export const FLIGHT2 = { t0: T.throw2 + 0.55, t1: T.catch2 + 0.45, from: M_HAND, to: [-0.9, 1.22, 0.3] as V3 };
export const flightAt = (f: typeof FLIGHT1, t: number) => {
  const u = clamp((t - f.t0) / (f.t1 - f.t0));
  const e = u; // gliders keep speed
  const x = lerp(f.from[0], f.to[0], e), z = lerp(f.from[2], f.to[2], e);
  const y = lerp(f.from[1], f.to[1], e) + 0.55 * Math.sin(Math.PI * e) - (f === FLIGHT2 ? 0.25 * Math.sin(Math.PI * clamp((e - 0.55) / 0.45)) : 0);
  const dir = Math.sign(f.to[0] - f.from[0]);
  return { p: [x, y, z] as V3, u, yaw: dir > 0 ? 0 : Math.PI, roll: 0.25 * Math.sin(e * 9), pitch: 0.35 * Math.cos(Math.PI * e) };
};

// ---------- light per shot ----------
export type L = { pos: V3; col: string; i: number; rim?: number; cardCol?: string; fill?: boolean };
export type Pal = { bg: string; fogNear: number; fogFar: number; hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; exp: number; level: number; bloom: number; lights: L[]; sky: [string, string, string] };
export const SUN: V3 = [9, 2.4, -7];
export const BULB_A: V3 = [-1.55, 2.25, -0.25];
export const palette = (t: number): Pal => {
  const td = tod(t);
  if (td === 'dusk') {
    const lights: L[] = [{ pos: SUN, col: '#FF9A4A', cardCol: '#FFD8A8', i: 210, rim: 5.5 }, { pos: [-3, 3, 4], col: '#7E78FF', cardCol: '#D4D0FF', i: 7, rim: 1, fill: true }];
    return { bg: '#E8826A', fogNear: 28, fogFar: 170, hemiTop: '#B49AF0', hemiBot: '#7A4A50', hemi: 1.0, amb: '#FFD9C4', ambI: 0.22, exp: 1.25, level: 1.55, bloom: 0.45, lights, sky: ['#4E3C9E', '#E8806E', '#FFC488'] };
  }
  if (td === 'blue') {
    const lights: L[] = [{ pos: BULB_A, col: '#FFB45A', cardCol: '#FFE3B8', i: 9, rim: 3.6 }, { pos: [6, 4, -5], col: '#6C7CFF', cardCol: '#C8D0FF', i: 26, rim: 2, fill: true }, { pos: [2.2, 2.3, 0.6], col: '#FFC27A', cardCol: '#FFE8C8', i: 4, rim: 1.2 }];
    return { bg: '#2E2A6A', fogNear: 26, fogFar: 160, hemiTop: '#6A6AD8', hemiBot: '#3A2450', hemi: 0.95, amb: '#C8C4FF', ambI: 0.16, exp: 1.3, level: 1.5, bloom: 0.45, lights, sky: ['#120E3A', '#3A3290', '#B0607A'] };
  }
  const on = lightsOn(t);
  const lights: L[] = [{ pos: [-0.95, 2.25, -1.2], col: '#FFB050', cardCol: '#FFE2B4', i: 2.5 + 8 * on, rim: 3.4 }, { pos: [5, 5, -4], col: '#5468E8', cardCol: '#C0C8FF', i: 18, rim: 1.4, fill: true }, { pos: [-2.9, 2.25, 2.2], col: '#FFC070', cardCol: '#FFE8C8', i: 1 + 3 * on, rim: 1.0 }];
  return { bg: '#0C0A24', fogNear: 24, fogFar: 150, hemiTop: '#4A4AB0', hemiBot: '#2A1840', hemi: 0.8, amb: '#B8B4F0', ambI: 0.12, exp: 1.3, level: 1.5, bloom: 0.42, lights, sky: ['#05041A', '#1C1858', '#5A3468'] };
};

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), e = (n: number) => cutOf(n + 1) - 0.001;
  const k = (n: number, p0: V3, l0: V3, f0: number, p1: V3, l1: V3, f1: number, ap: number, fd0?: number, fd1?: number, r0 = 0, r1 = 0): Key[] => [
    { t: c(n), p: p0, l: l0, f: f0, r: r0, cut: true, ap, fd: fd0 }, { t: e(n), p: p1, l: l1, f: f1, r: r1, ap, fd: fd1 }];
  const mid = (n: number, u: number) => c(n) + (e(n) - c(n)) * u;
  const [ax, , az] = A_SPOT, [mx, , mz] = M_SPOT, ML = M_LINE;
  const fl = (u: number) => flightAt(FLIGHT1, lerp(FLIGHT1.t0, FLIGHT1.t1, u)).p;
  return [
    // 1 wide: low behind the water tank, plane over the city, Aarav singing at the parapet
    ...k(1, [-3.2, 0.55, 3.0], [-0.6, 1.6, -0.9], 66, [-2.75, 0.62, 2.4], [-0.9, 1.35, -0.6], 60, 8, 4.0, 3.2, 0.03, 0.01),
    // 2 CU Aarav singing, slow push (head centre 1.45 m, head 0.73 m across)
    ...k(2, [ax + 0.95, 1.38, az + 1.6], [ax, 1.48, az], 40, [ax + 0.78, 1.4, az + 1.32], [ax, 1.5, az], 36, 15, 1.85, 1.55, 0.02, 0),
    // 3 Meera at her washing line, from the gap side, dupatta behind her
    ...k(3, [0.15, 1.3, ML[2] + 2.9], [ML[0] + 0.1, 1.25, ML[2]], 50, [0.3, 1.32, ML[2] + 2.55], [ML[0] + 0.1, 1.3, ML[2]], 46, 11, 3.2, 2.8, -0.02, 0),
    // 4 side-on across the gap: him left, her right, the drop between
    ...k(4, [-0.1, 1.45, 6.6], [-0.05, 1.2, -0.05], 53, [-0.05, 1.45, 6.2], [-0.05, 1.22, -0.05], 51, 9, 6.5, 6.2),
    // 5 MCU Aarav, hand on heart
    ...k(5, [ax + 1.35, 1.22, az + 1.95], [ax, 1.3, az], 46, [ax + 1.08, 1.25, az + 1.6], [ax, 1.34, az], 41, 13, 2.35, 1.95, 0.03, -0.01),
    // 6 CU Meera: eye-roll, then the blush
    ...k(6, [mx - 0.85, 1.38, mz + 1.5], [mx, 1.47, mz], 38, [mx - 0.7, 1.4, mz + 1.25], [mx, 1.49, mz], 34, 15, 1.75, 1.45, -0.02, 0.01),
    // 7 Aarav folds the paper plane
    ...k(7, [ax + 1.25, 1.3, az + 1.65], [ax + 0.1, 1.12, az], 44, [ax + 1.0, 1.3, az + 1.35], [ax + 0.1, 1.15, az], 40, 13, 2.05, 1.7),
    // 8 the throw: camera rides along beside the paper plane across the gap
    { t: c(8), p: [ax + 0.6, 1.4, az + 2.0], l: [ax + 0.1, 1.3, az], f: 46, cut: true, ap: 12, fd: 2.0 },
    { t: FLIGHT1.t0, p: [ax + 0.55, 1.4, az + 1.8], l: fl(0), f: 46, ap: 12, fd: 1.6 },
    { t: lerp(FLIGHT1.t0, FLIGHT1.t1, 0.5), p: [-0.1, 1.75, 1.25], l: fl(0.55), f: 44, ap: 12, fd: 1.25 },
    { t: e(8), p: [0.45, 1.75, 1.0], l: fl(0.95), f: 42, ap: 12, fd: 1.4 },
    // 9 Meera catches it
    ...k(9, [mx - 1.1, 1.38, mz + 1.75], [mx - 0.1, 1.38, mz], 44, [mx - 0.92, 1.38, mz + 1.45], [mx - 0.05, 1.4, mz], 40, 13, 2.0, 1.7, 0.03, 0),
    // 10 Meera reads, Aarav soft beyond her across the gap; rack focus to him on the next bar
    { t: c(10), p: [2.25, 1.5, 4.65], l: [0.85, 1.38, 0.9], f: 53, cut: true, ap: 13, fd: 5.05 },
    { t: T.rack - 0.1, p: [2.2, 1.5, 4.6], l: [0.8, 1.38, 0.86], f: 52, ap: 13, fd: 5.0 },
    { t: T.rack + 0.5, p: [2.18, 1.5, 4.58], l: [0.72, 1.38, 0.86], f: 51, ap: 13, fd: 5.5 },
    { t: e(10), p: [2.15, 1.5, 4.55], l: [0.7, 1.38, 0.86], f: 50, ap: 13, fd: 5.45 },
    // 11 Aarav's nervous rap, Dutch tilt
    ...k(11, [ax + 1.2, 1.25, az + 1.7], [ax, 1.35, az], 42, [ax + 0.95, 1.28, az + 1.4], [ax, 1.38, az], 38, 13, 2.1, 1.7, 0.07, 0.04),
    // 12 the reply, side-on across the gap again (she throws right to left)
    ...k(12, [0.05, 1.45, 6.6], [0.0, 1.22, -0.05], 53, [0.0, 1.45, 6.2], [0.0, 1.24, -0.05], 51, 9, 6.5, 6.2),
    // 13 Aarav lunges over the parapet and catches it
    ...k(13, [0.25, 1.4, az + 2.7], [ax + 0.05, 1.3, az], 48, [0.15, 1.4, az + 2.45], [ax + 0.05, 1.32, az], 45, 12, 2.95, 2.7, -0.03, 0),
    // 14 insert: the note in his hands
    ...k(14, [ax + 0.22, 1.55, az + 0.32], [ax + 0.22, 1.05, az + 0.1], 42, [ax + 0.22, 1.5, az + 0.3], [ax + 0.22, 1.05, az + 0.1], 39, 16, 0.52, 0.47),
    // 15 joy: punch in on his face
    ...k(15, [ax + 1.4, 1.3, az + 1.95], [ax, 1.4, az], 46, [ax + 0.85, 1.38, az + 1.25], [ax, 1.48, az], 38, 15, 2.4, 1.55, -0.02, 0.03),
    // 16 NIGHT: the lights come on, Meera comes out of the stair door
    ...k(16, [1.0, 1.1, 4.7], [-2.4, 1.3, 1.0], 56, [0.75, 1.1, 4.4], [-2.2, 1.3, 1.0], 53, 9, 4.6, 4.3, 0.02, 0),
    // 17 two-shot, side on, under the bulbs
    ...k(17, [-1.55, 1.32, 4.4], [-1.55, 1.3, 0.85], 50, [-1.55, 1.34, 4.0], [-1.55, 1.32, 0.85], 46, 12, 3.55, 3.15),
    // 18 CU Meera, eyes closed, tilting into the song
    ...k(18, [NIGHT_M[0] + 0.6, 1.4, NIGHT_M[2] + 1.5], [NIGHT_M[0], 1.47, NIGHT_M[2]], 36, [NIGHT_M[0] + 0.5, 1.42, NIGHT_M[2] + 1.25], [NIGHT_M[0], 1.49, NIGHT_M[2]], 33, 15, 1.6, 1.35),
    // 19 low in front, looking up past them: the big plane comes over the terrace behind them, both look up
    ...k(19, [-1.5, 0.55, 3.4], [-1.45, 3.4, -2.5], 64, [-1.5, 0.5, 3.7], [-1.3, 4.2, -3.0], 62, 9, 2.8, 3.1, 0.0, 0.02),
    // 20 crane up and back, both small under the bulbs, the plane's lights going away
    { t: c(20), p: [0.6, 1.7, 4.0], l: [-1.55, 1.2, 0.85], f: 54, cut: true, ap: 9, fd: 3.8 },
    { t: mid(20, 0.5), p: [1.2, 3.2, 5.2], l: [-1.55, 1.0, 0.85], f: 52, ap: 9, fd: 5.4 },
    { t: e(20), p: [1.8, 4.8, 6.6], l: [-1.4, 0.9, 0.7], f: 50, ap: 9, fd: 7.2 },
  ];
};
let KEYS: Key[] | null = null;
const keys = () => (KEYS ??= K());
const herm = (ks: Key[], t: number, get: (k: Key) => number) => {
  if (t <= ks[0].t) return get(ks[0]);
  if (t >= ks[ks.length - 1].t) return get(ks[ks.length - 1]);
  let i = 0; while (i < ks.length - 2 && t > ks[i + 1].t) i++;
  const k0 = ks[i], k1 = ks[i + 1], h = k1.t - k0.t, u = (t - k0.t) / h;
  const d = (j: number) => {
    if (j <= 0 || j >= ks.length - 1) return 0;
    const a = (get(ks[j]) - get(ks[j - 1])) / (ks[j].t - ks[j - 1].t), b = (get(ks[j + 1]) - get(ks[j])) / (ks[j + 1].t - ks[j].t);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const m0 = d(i) * h, m1 = d(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * get(k0) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * get(k1) + (u3 - u2) * m1;
};
const shotOf = (t: number) => { const ks = keys(); let a = 0; for (let i = 0; i < ks.length; i++) if (ks[i].cut && ks[i].t <= t) a = i; let b = ks.length; for (let i = a + 1; i < ks.length; i++) { if (ks[i].cut) { b = i; break; } } return ks.slice(a, b); };
export const shotStart = (t: number) => shotOf(t)[0].t;
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  // a breath of handheld on the music: the camera, never the cast, carries the beat
  const a = barAccent(t) * 0.006; p[1] += a; l[1] += a * 0.5;
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0), ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: 0.02 };
};
