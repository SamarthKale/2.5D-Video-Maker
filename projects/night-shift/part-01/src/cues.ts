// THE CONTRACT for Night Shift, part 1: timing, layout, palettes and the camera. Cuts and beats are tied to words (words.json).
import words from './words.json';

export const FPS = 30;
type W = { w: string; s: number; e: number; line: number };
const WD = words as W[];
const first = (line: number) => WD.find((x) => x.line === line)!.s;
const word = (line: number, starts: string) => WD.find((x) => x.line === line && x.w.toLowerCase().startsWith(starts))!.s;
const lineEnd = (line: number) => [...WD].reverse().find((x) => x.line === line)!.e;
export const DURATION = Math.round((WD[WD.length - 1].e + 0.85) * FPS) / FPS;

export const T = {
  turned: word(0, 'turned'), worst: word(0, 'worst'),
  saw: word(1, 'saw'), coming: word(1, 'coming'),
  pushed: word(2, 'pushed'), caught: word(2, 'caught'),
  looked: word(3, 'looked'), bite: word(3, 'bite'), laughed: word(3, 'laughed'), told: first(4), toldEnd: lineEnd(4),
  bullet: word(5, 'bullet'), hour: word(5, 'hour'), couldnt: word(5, 'couldn'),
  chained: word(6, 'chained'), sat: word(6, 'sat'), told2: word(6, 'told'), night: word(6, 'night'),
  closed: word(7, 'closed'), eyes: word(7, 'eyes'),
  woke: word(8, 'woke'), starving: word(8, 'starving'), grey: word(8, 'grey'), chain: word(8, 'chain'), me: word(8, 'me'),
  opened: word(9, 'opened'), standing: word(9, 'standing'), crying: word(9, 'crying'),
  asleep: word(10, 'asleep'), loved: word(10, 'loved'), inside: word(10, 'inside'),
  name: first(11), baby: word(11, 'baby'), its: word(11, 'it'), end: lineEnd(11),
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
export const CUTS = () => (CUTS_ ??= [0, ...[first(1) - 0.1, first(2) - 0.08, first(3) - 0.08, first(5) - 0.12, first(6) - 0.08, first(7) - 0.08, first(8) - 0.3, first(9) - 0.08, first(10) - 0.08, first(11) - 0.65].map(cutAt)]);
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const isStreet = (n: number) => n >= 2 && n <= 4;
export const isPOV = (n: number) => n === 1 || n === 8;

// ---------- layout (metres) ----------
export const ROOM = { x0: -1.6, x1: 1.6, z0: -2.6, z1: 2.6, h: 2.9 };
export const DOOR = { x0: -0.15, x1: 0.85, h: 2.15 };
export const PIPE: V3 = [-1.38, 0, -2.45];
export const BULB: V3 = [-1.38, 2.2, 0.35];
export const HALL_LAMP: V3 = [0.35, 2.45, 4.6];
export const SX = 100;                                    // the street set is built at x = 100
export const STREET_LAMP: V3 = [SX - 2.55, 3.55, -3.2];
export const doorOpen = (t: number) => { const u = prog(t, T.opened - 0.1, T.opened + 1.5); return 1.75 * (1 - (1 - u) ** 3) * (shotNo(t) >= 9 ? 1 : 0); };

// ---------- light per shot ----------
export type L = { pos: V3; col: string; i: number; rim?: number; cardCol?: string; fill?: boolean };
export type Pal = { bg: string; fogNear: number; fogFar: number; hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; exp: number; level: number; bloom: number; lights: L[] };
const flick = (t: number) => 1 - 0.1 * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.9)) - 0.05 * Math.max(0, Math.sin(t * 23));
export const palette = (t: number): Pal => {
  const n = shotNo(t);
  if (isStreet(n)) return { bg: '#3A2450', fogNear: 12, fogFar: 60, hemiTop: '#7A6AE0', hemiBot: '#5A2A50', hemi: 1.25, amb: '#FFE2D6', ambI: 0.42, exp: 1.45, level: 1.25, bloom: 0.4,
    lights: [{ pos: STREET_LAMP, col: '#FF9A2E', cardCol: '#FFD9A0', i: 34, rim: 3.5 }, { pos: [SX + 1, 3, -26], col: '#FF5A24', i: 420, rim: 2.5 }, { pos: [SX + 2.5, 2.4, 3.5], col: '#FFC08A', cardCol: '#FFE6CC', i: 16, rim: 0, fill: true }] };
  const hall = n >= 9, sick = n >= 8;
  const lights: L[] = n === 11
    ? [{ pos: [-1.1, 1.9, -1.7], col: '#FFD08A', cardCol: '#FFEFD4', i: 9, rim: 0.6 }, { pos: HALL_LAMP, col: '#FFC26A', cardCol: '#FFE3B0', i: 26, rim: 4.5 }, { pos: BULB, col: '#B8E070', cardCol: '#FFF0CC', i: 3, rim: 0 }]
    : hall
    ? [{ pos: HALL_LAMP, col: '#FFC26A', cardCol: '#FFE3B0', i: 26, rim: 4.5 }, { pos: BULB, col: sick ? '#B8E070' : '#FF9E3A', cardCol: '#FFF0CC', i: 8 * flick(t), rim: 1.5 }]
    : [{ pos: BULB, col: sick ? '#C8E060' : '#FF9E3A', cardCol: sick ? '#EAF2C8' : '#FFEBCB', i: 15 * flick(t), rim: 3.5 }, { pos: [0.6, 2.5, -0.3], col: '#5C86FF', cardCol: '#C8D4FF', i: 3.2, rim: 1.2, fill: true }];
  return { bg: '#0B0A18', fogNear: 9, fogFar: 30, hemiTop: sick ? '#3E6A60' : '#4A58D8', hemiBot: '#321E5C', hemi: 0.75, amb: sick ? '#9ABFA8' : '#8E84FF', ambI: 0.12, exp: 1.3, level: n === 1 ? 1.25 : 1.5, bloom: 0.42, lights };
};

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), e = (n: number) => cutOf(n + 1) - 0.001;
  return [
    // 1 cold open, her clouded eyes
    { t: c(1), p: [-0.78, 1.16, -1.95], l: [0.0, 0.75, 2.4], f: 76, r: -0.05, cut: true, ap: 9, fd: 4.2 },
    { t: e(1), p: [-0.58, 1.1, -1.25], l: [0.3, 0.95, 2.3], f: 60, r: 0.03, ap: 9, fd: 3.6 },
    // 2 the street
    { t: c(2), p: [SX + 0.3, 0.75, 4.6], l: [SX, 1.75, -7], f: 68, cut: true, ap: 8, fd: 6 },
    { t: e(2), p: [SX + 0.05, 0.85, 2.9], l: [SX, 1.5, -7], f: 64, ap: 8, fd: 4.6 },
    // 3 the shove
    { t: c(3), p: [SX + 0.2, 1.05, 3.3], l: [SX - 0.1, 1.15, -2], f: 70, r: 0.05, cut: true, ap: 10, fd: 4.1 },
    { t: e(3), p: [SX - 0.15, 1.15, 2.45], l: [SX - 0.3, 1.2, -2], f: 68, r: -0.07, ap: 10, fd: 3.2 },
    // 4 the laugh
    { t: c(4), p: [SX + 0.55, 1.25, 1.35], l: [SX - 0.05, 1.3, -1.8], f: 54, r: 0.03, cut: true, ap: 14, fd: 3.2 },
    { t: T.laughed, p: [SX + 0.25, 1.38, 0.55], l: [SX - 0.05, 1.35, -1.8], f: 50, r: 0, ap: 15, fd: 2.4 },
    { t: e(4), p: [SX + 0.02, 1.45, 0.05], l: [SX - 0.08, 1.4, -1.8], f: 45, r: -0.025, ap: 16, fd: 1.9 },
    // 5 one bullet
    { t: c(5), p: [0.75, 1.2, 1.75], l: [-0.2, 1.15, -1.6], f: 66, cut: true, ap: 12, fd: 2.7 },
    { t: T.couldnt, p: [0.6, 1.28, 1.2], l: [-0.2, 1.15, -1.6], f: 63, ap: 13, fd: 2.0 },
    { t: e(5), p: [0.48, 1.3, 0.85], l: [-0.15, 1.12, -1.5], f: 61, r: 0.03, ap: 14, fd: 1.8 },
    // 6 the vigil, past her shoulder to him at the door
    { t: c(6), p: [-1.42, 1.35, -2.48], l: [0.15, 0.9, 1.9], f: 66, r: -0.04, cut: true, ap: 12, fd: 4.9 },
    { t: T.sat, p: [-0.62, 1.12, -1.2], l: [0.34, 0.98, 2.2], f: 58, ap: 12, fd: 3.6 },
    { t: e(6), p: [-0.15, 0.98, -0.25], l: [0.36, 1.03, 2.25], f: 52, r: 0.02, ap: 13, fd: 2.6 },
    // 7 eyes close
    { t: c(7), p: [-0.3, 1.0, -0.3], l: [0.36, 1.08, 2.25], f: 52, cut: true, ap: 15, fd: 1.85 },
    { t: e(7), p: [0.12, 1.06, 0.5], l: [0.36, 1.1, 2.25], f: 49, r: -0.05, ap: 16, fd: 1.78 },
    // 8 her eyes again: the door, down to the hands, round to the pipe
    { t: c(8), p: [-0.55, 1.12, -1.35], l: [0.3, 1.1, 2.6], f: 76, r: 0.1, cut: true, ap: 7, fd: 4 },
    { t: T.grey - 0.25, p: [-0.55, 1.1, -1.3], l: [0.0, 0.85, 1.6], f: 72, r: -0.03, ap: 7, fd: 2.5 },
    { t: T.grey + 0.25, p: [-0.55, 1.08, -1.28], l: [-0.35, 0.15, -0.55], f: 72, r: 0, ap: 5, fd: 0.8 },
    { t: T.chain - 0.35, p: [-0.55, 1.06, -1.25], l: [-0.55, 0.1, -0.6], f: 72, r: 0.02, ap: 5, fd: 0.8 },
    { t: T.chain + 0.55, p: [-0.45, 1.03, -0.75], l: [-1.3, 0.35, -2.4], f: 66, r: -0.08, ap: 9, fd: 1.9 },
    { t: e(8), p: [-0.5, 0.98, -0.95], l: [-1.35, 0.55, -2.45], f: 58, r: -0.11, ap: 9, fd: 1.7 },
    // 9 the door opens
    { t: c(9), p: [-0.75, 0.62, -1.2], l: [0.3, 1.2, 2.7], f: 62, cut: true, ap: 11, fd: 4.2 },
    { t: T.standing, p: [-0.3, 0.75, 0.0], l: [0.34, 1.3, 2.8], f: 57, ap: 12, fd: 3.0 },
    { t: e(9), p: [0.12, 0.98, 1.2], l: [0.35, 1.38, 2.95], f: 51, r: 0.035, ap: 14, fd: 1.8 },
    // 10 both of them
    { t: c(10), p: [-0.85, 1.6, -2.42], l: [-0.05, 0.95, 1.2], f: 64, r: 0.06, cut: true, ap: 10, fd: 3.6 },
    { t: e(10), p: [-0.95, 2.05, -2.42], l: [0.0, 0.85, 0.9], f: 66, r: -0.02, ap: 10, fd: 3.9 },
    // 11 he kneels
    { t: c(11), p: [-0.75, 1.2, -2.5], l: [0.0, 1.12, -0.5], f: 62, cut: true, ap: 13, fd: 2.15 },
    { t: T.name, p: [-0.48, 1.12, -2.2], l: [0.0, 1.12, -0.5], f: 55, ap: 15, fd: 1.78 },
    { t: DURATION, p: [-0.2, 1.12, -2.15], l: [0.0, 1.1, -0.5], f: 53, r: -0.03, ap: 17, fd: 1.66 },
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
  const j = t - T.caught;                                  // a 4-frame jolt when the hand catches her
  if (j >= 0 && j < 0.2) { const a = 0.06 * (1 - j / 0.2); p[0] += a * Math.sin(j * 95); p[1] += a * Math.cos(j * 80); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0), ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: 0.02 };
};
