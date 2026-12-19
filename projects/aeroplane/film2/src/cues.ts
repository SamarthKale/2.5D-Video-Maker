// THE CONTRACT for "Aeroplane" v2, THE LANE: timing on the song's downbeats (track.json from librosa), layout, light, camera.
// No lip sync. The song drives the cuts (every cut on a downbeat) and the climax lands on the drop at 47.3 s.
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
export const vlerp = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// downbeat accent for the camera only: 0 between bars, a short wind-up/hit/hold envelope on each downbeat
export const barAccent = (t: number) => {
  let best = 0;
  for (const d of D) { const x = t - d; if (x > -0.2 && x < 0.9) best = Math.max(best, x < 0 ? -0.25 * smooth((x + 0.2) / 0.2) : 1 - smooth((x - 0.15) / 0.75)); }
  return best;
};

// ---------- the shots (all cuts on downbeats; the drop is between bars 24 and 25) ----------
export const T = {
  drop: (D[24] + D[25]) / 2,   // 47.31: the song's climax, Aarav's roar
  end: 0,
  push: D[6] + 0.95,           // her two hands hit his chest
  touch: D[4] + 1.6,           // his hand on her shoulder
  whirl: D[4] + 2.2,           // she spins round on him
  stop: D[11] + 0.7,           // she stops: something ahead
  goons: D[11] + 1.25,         // they step out of the dark
  crack: D[13] + 0.75,         // the boss cracks his knuckles
  close: D[15] + 0.3,          // they close in
  sees: D[17] + 0.45,          // Aarav sees it
  run: D[17] + 1.0,            // and runs
  skid: D[19] + 1.05,          // he skids in between them
  sneer: D[22] + 0.35,         // the boss steps up
  step: D[23] + 2.6,           // Aarav's one big step forward
  flee: 0, trip: 0, turn: 0, hug: 0,
};
T.end = DURATION;
T.flee = T.drop + 0.85; T.trip = D[26] + 1.5; T.turn = D[28] + 0.9; T.hug = D[30] + 0.75;
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= [0, D[2], D[4], D[6], D[7], D[9], D[11], D[13], D[14], D[15], D[17], D[19], D[21], D[22], D[23], T.drop, D[26], D[28], D[30], D[32]].map((x, i) => (i ? cutAt(x) : 0)));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const isPOV = (_n: number) => false;
export const NSHOTS = 20;

// ---------- one set: a narrow Mumbai lane at night, running along z (toward -z is "down the lane") ----------
export type SetName = 'lane';
export const SETX: Record<SetName, number> = { lane: 0 };
export const setOf = (_n: number): SetName => 'lane';
export const LANE = { half: 2.9, road: 2.35, z0: -26, z1: 14 };
export const LAMP_A: V3 = [-2.2, 3.75, 0.6];     // the street lamp where they quarrel
export const LAMP_B: V3 = [2.2, 3.75, -10.4];    // the lamp the goons stand under (the one that flickers and flares)
export const TUBE: V3 = [-2.62, 2.55, -2.9];     // a tube light over a closed chai stall, near the stand-off
// marks on the road
export const M_PUSH: V3 = [0.05, 0, -0.85], A_PUSH: V3 = [0.05, 0, -0.1];   // the quarrel (A stumbles back to z +0.45)
export const M_STOP: V3 = [0.25, 0, -6.1];
export const M_WALL: V3 = [1.6, 0, -5.3];       // backed up against a shutter
export const A_SKID: V3 = [0.95, 0, -6.25];      // between her and them
export const GOON_LINE: V3[] = [[-1.35, 0, -9.3], [-0.35, 0, -9.65], [0.75, 0, -9.35], [1.75, 0, -9.7]];
export const GOON_NEAR: V3[] = [[-0.6, 0, -7.55], [0.15, 0, -7.95], [1.05, 0, -7.6], [1.95, 0, -7.85]];

// ---------- the lamp the goons stand under: flickers through the build, flares on the drop ----------
export const lampB = (t: number) => {
  if (t >= T.drop) return 1 + 2.4 * Math.exp(-(t - T.drop) / 0.35);
  const s = shotNo(t);
  if (s === 15) { const k = Math.floor(t * 18); const off = (rnd(k) > 0.72 ? 0.85 : 0) * sprog(t, cutOf(15) + 0.8, T.drop - 0.2); return 1 - off; }
  return 1;
};

// ---------- the aeroplanes overhead (a real thing in Mumbai: lanes under the final approach) ----------
export type Plane = { t0: number; t1: number; a: V3; b: V3; s: number };
export const PLANES: Plane[] = [
  { t0: -2, t1: 12, a: [70, 34, -60], b: [-50, 30, -40], s: 1.1 },
  { t0: 54, t1: 66, a: [12, 15, -70], b: [0, 12, 40], s: 1.3 },     // the low one straight over the lane at the hug
];
export const planeAt = (p: Plane, t: number): V3 => { const u = (t - p.t0) / (p.t1 - p.t0); return [lerp(p.a[0], p.b[0], u), lerp(p.a[1], p.b[1], u), lerp(p.a[2], p.b[2], u)]; };

// ---------- light ----------
export type L = { pos: V3; col: string; i: number; rim?: number; cardCol?: string; fill?: boolean };
export type Pal = { bg: string; fogNear: number; fogFar: number; hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; exp: number; level: number; bloom: number; lights: L[]; sky: [string, string, string] };
export const palette = (t: number): Pal => {
  const n = shotNo(t), b = lampB(t);
  const A: L = { pos: LAMP_A, col: '#FFA43A', cardCol: '#FFDDAA', i: 46, rim: 3.0 };
  const B: L = { pos: LAMP_B, col: '#FF9A32', cardCol: '#FFD8A0', i: 52 * b, rim: 3.2 * Math.min(b, 1.8) };
  const tube: L = { pos: TUBE, col: '#BFF0E0', cardCol: '#E0FFF4', i: 7, rim: 1.0 };
  const fill: L = { pos: [6, 6, 6], col: '#5060E0', cardCol: '#C0C8FF', i: 30, rim: 1.2, fill: true };
  const near = n <= 6 || n === 11 ? [A, fill, B] : [B, fill, tube];
  return { bg: '#0B0A22', fogNear: 14, fogFar: 46, hemiTop: '#4C4CB4', hemiBot: '#2A1840', hemi: 0.8, amb: '#B8B4F0', ambI: 0.12, exp: 1.3, level: 1.5, bloom: n === 16 ? 0.62 : 0.44, lights: near, sky: ['#05041A', '#1C1858', '#5A3468'] };
};

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), e = (n: number) => cutOf(n + 1) - 0.001;
  const k = (n: number, p0: V3, l0: V3, f0: number, p1: V3, l1: V3, f1: number, ap: number, fd0?: number, fd1?: number, r0 = 0, r1 = 0): Key[] => [
    { t: c(n), p: p0, l: l0, f: f0, r: r0, cut: true, ap, fd: fd0 }, { t: e(n), p: p1, l: l1, f: f1, r: r1, ap, fd: fd1 }];
  return [
    // 1 wide, low, down the lane: she storms at the lens, he follows with a hand out
    ...k(1, [0.6, 0.55, -2.4], [0.1, 1.35, 4.0], 62, [0.5, 0.6, -2.0], [0.1, 1.3, 3.0], 58, 8, 4.4, 3.6, 0.02, 0.0),
    // 2 backing away in front of her: furious, eyes wet
    ...k(2, [0.35, 1.42, -0.25], [0.12, 1.46, 1.55], 40, [0.3, 1.42, -1.75], [0.1, 1.46, 0.1], 38, 15, 1.8, 1.85),
    // 3 side-on: he catches up, touches her shoulder, she whirls round
    ...k(3, [2.55, 1.34, -0.25], [0.0, 1.3, -0.45], 50, [2.4, 1.34, -0.4], [0.0, 1.3, -0.45], 47, 11, 2.55, 2.4),
    // 4 THE PUSH, same axis, tighter, a jolt on the hit
    ...k(4, [2.4, 1.36, -0.15], [0.0, 1.3, -0.1], 60, [2.35, 1.36, -0.1], [0.0, 1.3, 0.05], 57, 11, 2.4, 2.35, 0, 0.02),
    // 5 close on Aarav, hurt; she walks away down the lane behind him, soft
    ...k(5, [0.75, 1.4, 1.95], [0.08, 1.45, 0.45], 38, [0.6, 1.42, 1.65], [0.06, 1.47, 0.45], 35, 14, 1.65, 1.35),
    // 6 Meera alone, walking, wiping a tear; camera backs away in front of her
    ...k(6, [0.3, 1.42, -4.9], [0.05, 1.44, -3.0], 42, [0.3, 1.42, -7.1], [0.15, 1.44, -5.2], 40, 13, 1.9, 1.9),
    // 7 side-on: she stops; four men step out of the dark under the lamp
    ...k(7, [1.35, 1.38, -3.0], [-0.05, 1.3, -9.0], 46, [1.3, 1.38, -3.4], [-0.05, 1.3, -9.2], 43, 10, 3.2, 3.0),
    // 8 low angle on the line of goons, the lamp behind them; the boss cracks his knuckles
    ...k(8, [1.2, 0.42, -6.6], [0.25, 1.75, -9.5], 72, [1.15, 0.4, -6.9], [0.25, 1.8, -9.5], 68, 10, 3.9, 3.4, 0.04, 0.02),
    // 9 close on Meera: fear
    ...k(9, [0.45, 1.42, -7.75], [0.25, 1.47, -6.1], 38, [0.42, 1.42, -7.5], [0.25, 1.48, -6.1], 34, 15, 1.67, 1.42, -0.03, -0.04),
    // 10 side-on from the other side: they close in, she backs up to a shutter
    ...k(10, [0.0, 1.4, -2.3], [0.9, 1.3, -6.8], 66, [0.05, 1.4, -2.6], [0.9, 1.3, -6.8], 62, 10, 3.6, 3.4, 0.05, 0.06),
    // 11 back up the lane: Aarav sees it, and runs at the lens
    { t: c(11), p: [0.4, 1.4, -1.35], l: [0.1, 1.45, 0.45], f: 40, cut: true, ap: 14, fd: 1.85 },
    { t: T.run, p: [0.4, 1.4, -1.4], l: [0.1, 1.45, 0.42], f: 38, ap: 14, fd: 1.85 },
    { t: e(11), p: [0.55, 1.3, -5.2], l: [0.4, 1.4, -2.8], f: 44, ap: 12, fd: 2.4 },
    // 12 side-on: he skids in between them, arms out; Meera behind him
    ...k(12, [-2.55, 1.32, -6.0], [0.7, 1.28, -6.5], 66, [-2.45, 1.32, -6.2], [0.8, 1.3, -6.5], 62, 10, 3.35, 3.25),
    // 13 slow push on Aarav from the goons' side: fierce, steady
    ...k(13, [0.95, 1.42, -8.15], [0.95, 1.46, -6.25], 40, [0.95, 1.44, -7.75], [0.95, 1.48, -6.25], 34, 15, 1.9, 1.5),
    // 14 the boss sneers and steps up (from behind Aarav's side)
    ...k(14, [-0.4, 1.4, -5.1], [0.4, 1.42, -7.45], 50, [-0.35, 1.4, -5.3], [0.4, 1.44, -7.45], 46, 14, 2.35, 2.1, 0.0, -0.03),
    // 15 the build: he takes one big step; the lamp stutters; push in to his eyes
    { t: c(15), p: [1.75, 1.36, -9.2], l: [0.95, 1.42, -6.3], f: 44, cut: true, ap: 13, fd: 3.0 },
    { t: T.step + 0.25, p: [1.45, 1.42, -8.3], l: [0.95, 1.47, -6.6], f: 38, ap: 14, fd: 1.8 },
    { t: e(15), p: [1.2, 1.47, -7.55], l: [0.95, 1.5, -6.6], f: 30, ap: 15, fd: 0.98 },
    // 16 THE DROP: the roar, wide and low from the side; the goons flinch, turn, and run
    ...k(16, [-2.55, 0.85, -6.1], [0.35, 1.45, -7.1], 64, [-2.45, 0.9, -6.3], [0.55, 1.45, -7.0], 60, 9, 3.1, 3.5, -0.04, 0.0),
    // 17 down the lane over his shoulder side: the goons flee, one trips; Aarav breathing hard
    ...k(17, [0.4, 1.3, -3.6], [0.5, 1.2, -11.5], 56, [0.4, 1.32, -3.9], [0.45, 1.2, -13.0], 54, 9, 3.1, 3.0),
    // 18 two-shot side-on: he turns to her, his face softens, her anger melts
    ...k(18, [-2.35, 1.34, -5.55], [1.05, 1.32, -5.85], 46, [-2.2, 1.35, -5.75], [1.05, 1.34, -5.85], 42, 12, 3.4, 3.25),
    // 19 low in front: she holds him; the plane comes in low over the lane behind them
    ...k(19, [1.05, 0.55, -3.65], [1.0, 2.5, -8.5], 62, [1.0, 0.5, -3.4], [1.0, 3.4, -9.0], 62, 9, 2.4, 2.65),
    // 20 crane up and back: the two of them walking home under the lamps
    { t: c(20), p: [1.5, 1.6, -2.4], l: [0.9, 1.2, -5.3], f: 54, cut: true, ap: 9, fd: 3.0 },
    { t: lerp(c(20), e(20), 0.5), p: [1.9, 3.3, -0.6], l: [0.8, 1.0, -4.9], f: 52, ap: 9, fd: 4.8 },
    { t: e(20), p: [2.2, 5.0, 1.2], l: [0.7, 0.8, -4.4], f: 50, ap: 9, fd: 6.9 },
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
// impact jolts: a short decaying shake on the push and on the roar
const jolt = (t: number, at: number, amp: number, len = 0.45) => { const x = t - at; if (x < 0 || x > len) return 0; return amp * Math.exp(-x * 9) * Math.sin(x * 70); };
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  const a = barAccent(t) * 0.006; p[1] += a; l[1] += a * 0.5;
  const j = jolt(t, T.push, 0.035) + jolt(t, T.drop, 0.09, 0.7) + jolt(t, T.skid, 0.025);
  p[1] += j; l[0] += j * 0.6;
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0), ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: 0.02 };
};
