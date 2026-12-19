// THE CONTRACT for Night Shift, part 1: timing, layout, palettes and the camera. Cuts and beats are tied to words (words.json).
import words from './words.json';

export const FPS = 30;
type W = { w: string; s: number; e: number; line: number };
const WD = words as W[];
const first = (line: number) => WD.find((x) => x.line === line)!.s;
const word = (line: number, starts: string, nth = 0) => WD.filter((x) => x.line === line && x.w.toLowerCase().startsWith(starts))[nth].s;
const lineEnd = (line: number) => [...WD].reverse().find((x) => x.line === line)!.e;
export const DURATION = Math.round((WD[WD.length - 1].e + 0.85) * FPS) / FPS;

export const T = {
  days: word(0, 'days'),
  sunrise: first(1), girl: word(1, 'girlfriend'), snarled: word(1, 'snarled'), chain: word(1, 'chain'),
  notes: word(2, 'notes'), words: word(2, 'words'),
  dont: first(3), chai: word(3, 'chai'), snore: word(3, 'snore'),
  memo: first(4), swap: word(4, 'swap'), dream: word(4, 'dream'), ends: word(4, 'ends'),
  tested: first(5), napped: word(5, 'napped'), nodream: word(5, 'no'), stay: word(5, 'stay'), and2: word(5, 'and'),
  night: word(6, 'night'), hum: word(6, 'hum'), radios: word(6, 'radios'),
  rotting: word(7, 'rotting'), alive: word(7, 'alive'),
  please: first(8), keep: word(8, 'keep'),
  last: first(9), underlined: word(9, 'underlined'), three: word(9, 'three'), times: word(9, 'times'),
  never: first(10), pills: word(10, 'pills'), stuck: word(10, 'stuck'), forever: word(10, 'forever'),
  end: lineEnd(10),
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;

let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= [0, ...[first(1) - 0.1, T.girl - 0.12, first(2) - 0.08, first(3) - 0.08, first(4) - 0.08, first(5) - 0.08, T.and2 - 0.05, first(6) - 0.1, first(7) - 0.08, first(9) - 0.08, first(10) - 0.08].map(cutAt)]);
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const isStreet = (_n: number) => false;
export const isPOV = (n: number) => n === 9;

// ---------- layout (metres) ----------
export const ROOM = { x0: -1.6, x1: 1.6, z0: -2.6, z1: 2.6, h: 2.9 };
export const DOOR = { x0: -0.15, x1: 0.85, h: 2.15 };
export const PIPE: V3 = [-1.38, 0, -2.45];
export const BULB: V3 = [-1.38, 2.2, 0.35];
export const HALL_LAMP: V3 = [0.35, 2.45, 4.6];
export const SX = 100;                                    // the street set is built at x = 100
export const STREET_LAMP: V3 = [SX - 2.55, 3.55, -3.2];
export const doorOpen = (_t: number) => 0;

// ---------- light per shot ----------
export type L = { pos: V3; col: string; i: number; rim?: number; cardCol?: string; fill?: boolean };
export type Pal = { bg: string; fogNear: number; fogFar: number; hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; exp: number; level: number; bloom: number; lights: L[] };
const flick = (t: number) => 1 - 0.1 * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.9)) - 0.05 * Math.max(0, Math.sin(t * 23));
export const WINDOW_LAMP: V3 = [-1.45, 2.65, -0.5];
export const palette = (t: number): Pal => {
  const n = shotNo(t);
  if (n === 9 || n === 10) {            // night: the sick green bulb
    const lights: L[] = [{ pos: BULB, col: '#C8E060', cardCol: '#EAF2C8', i: 15 * flick(t), rim: 3.5 }, { pos: [0.6, 2.5, -0.3], col: '#5C86FF', cardCol: '#C8D4FF', i: 3.2, rim: 1.2, fill: true }];
    return { bg: '#0B0A18', fogNear: 9, fogFar: 30, hemiTop: '#3E6A60', hemiBot: '#321E5C', hemi: 0.75, amb: '#9ABFA8', ambI: 0.12, exp: 1.3, level: 1.5, bloom: 0.42, lights };
  }
  // sunrise through the louvred window: warm gold, blue fill
  const lights: L[] = [{ pos: WINDOW_LAMP, col: '#FFB45A', cardCol: '#FFE3B8', i: 20, rim: 4.2 }, { pos: [0.7, 2.5, 0.4], col: '#7F8CFF', cardCol: '#D6DCFF', i: 4.5, rim: 1.0, fill: true }, { pos: BULB, col: '#FFD08A', cardCol: '#FFEFD4', i: 2.2, rim: 0 }];
  return { bg: '#120C1E', fogNear: 9, fogFar: 30, hemiTop: '#7A82E0', hemiBot: '#4A2A58', hemi: 0.95, amb: '#FFD9C4', ambI: 0.2, exp: 1.3, level: 1.55, bloom: 0.42, lights };
};

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
export const NOTE_Z = { dont: -0.18, chai: 0.12, snore: 0.3 };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), e = (n: number) => cutOf(n + 1) - 0.001;
  return [
    // 1 asleep on the floor, her snarling far behind
    { t: c(1), p: [1.15, 0.5, 2.15], l: [0.3, 0.28, 0.25], f: 62, r: 0.04, cut: true, ap: 12, fd: 2.0 },
    { t: e(1), p: [1.05, 0.55, 1.65], l: [0.3, 0.3, 0.25], f: 58, r: 0.02, ap: 13, fd: 1.4 },
    // 2 he sits up gasping
    { t: c(2), p: [0.55, 0.85, 2.25], l: [-0.45, 0.7, 0.2], f: 62, cut: true, ap: 11, fd: 1.9 },
    { t: e(2), p: [0.4, 0.95, 1.8], l: [-0.45, 0.75, 0.2], f: 56, r: -0.03, ap: 12, fd: 1.8 },
    // 3 her snarl
    { t: c(3), p: [0.1, 0.85, -0.1], l: [-0.82, 0.8, -1.9], f: 52, r: 0.05, cut: true, ap: 14, fd: 1.6 },
    { t: e(3), p: [-0.2, 0.85, -0.55], l: [-0.82, 0.82, -1.9], f: 48, r: -0.03, ap: 15, fd: 1.05 },
    // 4 the mirror
    { t: c(4), p: [-0.05, 1.5, 0.05], l: [1.6, 1.6, 0.12], f: 58, cut: true, ap: 10, fd: 1.7 },
    { t: e(4), p: [0.5, 1.58, 0.1], l: [1.6, 1.62, 0.12], f: 52, ap: 11, fd: 1.1 },
    // 5 the three notes, read in turn
    { t: c(5), p: [0.8, 1.8, -0.5], l: [1.6, 1.82, NOTE_Z.dont], f: 42, cut: true, ap: 15, fd: 0.8 },
    { t: T.chai - 0.2, p: [0.85, 1.74, -0.05], l: [1.6, 1.72, NOTE_Z.chai], f: 42, ap: 15, fd: 0.76 },
    { t: T.snore - 0.2, p: [0.85, 1.5, 0.28], l: [1.6, 1.42, NOTE_Z.snore], f: 42, ap: 15, fd: 0.76 },
    { t: e(5), p: [0.85, 1.46, 0.34], l: [1.6, 1.4, NOTE_Z.snore], f: 40, ap: 15, fd: 0.74 },
    // 6 the voice memo: him listening
    { t: c(6), p: [-0.2, 1.05, 0.7], l: [0.36, 1.0, 2.3], f: 54, cut: true, ap: 13, fd: 2.0 },
    { t: e(6), p: [0.1, 1.0, 1.35], l: [0.36, 1.02, 2.3], f: 48, r: 0.02, ap: 15, fd: 1.4 },
    // 7 nap, no dream
    { t: c(7), p: [-0.3, 1.0, -0.3], l: [0.36, 1.08, 2.25], f: 52, cut: true, ap: 14, fd: 2.6 },
    { t: e(7), p: [-0.05, 1.04, 0.35], l: [0.36, 1.1, 2.25], f: 48, ap: 15, fd: 1.9 },
    // 8 she tests the chain
    { t: c(8), p: [0.6, 0.85, 0.1], l: [-0.9, 0.75, -1.95], f: 58, r: -0.04, cut: true, ap: 12, fd: 1.9 },
    { t: e(8), p: [0.3, 0.85, -0.3], l: [-0.88, 0.76, -1.95], f: 54, r: 0.03, ap: 13, fd: 1.4 },
    // 9 night: her eyes, the hum
    { t: c(9), p: [-0.8, 1.02, -1.72], l: [0.3, 1.1, 2.6], f: 72, r: 0.02, cut: true, ap: 7, fd: 4.2 },
    { t: T.hum, p: [-0.8, 1.02, -1.72], l: [0.15, 1.15, 2.6], f: 66, r: -0.04, ap: 7, fd: 4.4 },
    { t: e(9), p: [-0.78, 1.0, -1.66], l: [0.05, 1.2, 2.6], f: 58, r: 0.05, ap: 8, fd: 4.5 },
    // 10 her face, tender
    { t: c(10), p: [-0.3, 0.95, -0.35], l: [-0.82, 0.88, -1.9], f: 48, r: 0.04, cut: true, ap: 14, fd: 1.2 },
    { t: T.please, p: [-0.45, 0.92, -0.7], l: [-0.82, 0.88, -1.9], f: 44, r: -0.02, ap: 16, fd: 0.8 },
    { t: e(10), p: [-0.6, 0.9, -1.0], l: [-0.82, 0.88, -1.9], f: 40, r: 0.0, ap: 17, fd: 0.55 },
    // 11 the mirror again, the last note low on it
    { t: c(11), p: [-0.3, 1.3, 0.05], l: [1.6, 1.4, 0.12], f: 56, cut: true, ap: 11, fd: 1.9 },
    { t: e(11), p: [0.2, 1.18, 0.1], l: [1.6, 1.15, 0.12], f: 50, ap: 12, fd: 1.4 },
    // 12 push to the note
    { t: c(12), p: [0.3, 1.08, 0.1], l: [1.6, 1.04, 0.1], f: 46, cut: true, ap: 15, fd: 0.9 },
    { t: DURATION, p: [0.7, 1.06, 0.1], l: [1.6, 1.04, 0.1], f: 38, r: -0.02, ap: 17, fd: 0.62 },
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
  const j = 99;                                  // a 4-frame jolt when the hand catches her
  if (j >= 0 && j < 0.2) { const a = 0.06 * (1 - j / 0.2); p[0] += a * Math.sin(j * 95); p[1] += a * Math.cos(j * 80); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0), ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: 0.02 };
};
