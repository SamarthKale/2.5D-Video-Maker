// THE CONTRACT for Night Shift, part 1: timing, layout, palettes and the camera. Cuts and beats are tied to words (words.json).
import words from './words.json';

export const FPS = 30;
type W = { w: string; s: number; e: number; line: number };
const WD = words as W[];
const first = (line: number) => WD.find((x) => x.line === line)!.s;
const word = (line: number, starts: string, nth = 0) => WD.filter((x) => x.line === line && x.w.toLowerCase().startsWith(starts))[nth].s;
const lineEnd = (line: number) => [...WD].reverse().find((x) => x.line === line)!.e;
export const DURATION = Math.round((lineEnd(12) + 2.2) * FPS) / FPS;

export const T = {
  weird: word(0, 'weird'),
  cook: first(1), burned: word(1, 'burned'),
  lip: first(2), heart: word(2, 'heart'), crooked: word(2, 'crooked'), cat: word(2, 'cat'), really: word(2, 'really'), portrait: word(2, 'portrait'),
  memo: first(3), terrible: word(3, 'terrible'), laugh: word(3, 'laugh'), goodnight: word(3, 'goodnight'),
  mari: word(4, 'marigolds'), left: word(4, 'left'), letters: word(4, 'letters'),
  night: first(5), hunger: word(5, 'hunger'), recited: word(5, 'recited'), until: word(5, 'until'),
  hum: word(6, 'hum'), under: word(6, 'under'), counting: word(6, 'counting'),
  c41: first(7), c42: word(7, 'forty-t'),
  morning: first(8), mud: word(8, 'mud'), shoes: word(8, 'shoes'), scratches: word(8, 'scratches'), never: word(8, 'never'), flat: word(8, 'flat'),
  mudled: first(9), followed: word(9, 'followed'), down: word(9, 'down'), through: word(9, 'through'), past: word(9, 'past'),
  buzzed: word(10, 'buzzed'), video: word(10, 'video'),
  vid: first(11), sorry: word(11, 'sorry'), others: word(11, 'others'),
  tell: first(12), opt1: word(12, 'option', 0), opt2: word(12, 'option', 1), which: word(12, 'which'), choose: word(12, 'choose'),
  end: lineEnd(12),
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
export const CUTS = () => (CUTS_ ??= [0, ...[
  T.weird - 0.1, T.cook - 0.1, T.burned - 0.15, T.lip - 0.1, T.crooked - 0.1, T.really - 0.1, T.memo - 0.1, T.terrible - 0.1,
  first(4) - 0.1, T.left - 0.1, T.letters - 0.1, T.night - 0.1, T.recited - 0.1, T.until - 0.1, first(6) - 0.1, T.counting - 0.12, T.c41 - 0.05,
  T.morning - 0.1, T.mud - 0.1, T.scratches - 0.1, T.never - 0.1, T.mudled - 0.1, T.down - 0.1, T.through - 0.1, T.past - 0.1,
  T.buzzed - 0.25, T.vid - 0.1, T.opt1 - 0.15, T.opt2 - 0.15, T.which - 0.1,
].map(cutAt)]);
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const isPOV = (n: number) => n === 16 || n === 17;

// ---------- the five sets, each built at its own x offset ----------
export type SetName = 'bath' | 'street' | 'kitchen' | 'balcony' | 'stairs';
export const SETX: Record<SetName, number> = { bath: 0, street: 100, kitchen: 200, balcony: 300, stairs: 400 };
const SET_OF: SetName[] = ['bath', 'bath', 'kitchen', 'kitchen', 'bath', 'bath', 'bath', 'bath', 'bath', 'balcony', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'bath', 'stairs', 'street', 'street', 'street', 'street', 'street', 'bath', 'street'];
export const setOf = (n: number): SetName => SET_OF[n - 1] ?? 'bath';
export const isNight = (n: number) => (n >= 13 && n <= 18) || n === 28;
export const NSHOTS = SET_OF.length;
export const isStreet = (n: number) => setOf(n) === 'street';
const at = (s: SetName, x: number, y: number, z: number): V3 => [SETX[s] + x, y, z];
export const Bt = (x: number, y: number, z: number) => at('bath', x, y, z);
const Kt = (x: number, y: number, z: number) => at('kitchen', x, y, z);
const Ba = (x: number, y: number, z: number) => at('balcony', x, y, z);
const St = (x: number, y: number, z: number) => at('stairs', x, y, z);
const Sr = (x: number, y: number, z: number) => at('street', x, y, z);

// ---------- layout (metres) ----------
export const ROOM = { x0: -1.6, x1: 1.6, z0: -2.6, z1: 2.6, h: 2.9 };
export const DOOR = { x0: -0.15, x1: 0.85, h: 2.15 };
export const PIPE: V3 = [-1.38, 0, -2.45];
export const BULB: V3 = [-1.38, 2.2, 0.35];
export const HALL_LAMP: V3 = [0.35, 2.45, 4.6];
export const SX = 100;
export const STREET_LAMP: V3 = [SX - 2.55, 3.55, -3.2];
export const doorOpen = (t: number) => (shotNo(t) === 23 ? 1.55 * sprog(t, cutOf(23) - 0.05, cutOf(23) + 0.35) : 0);
export const boltSlide = (t: number) => (shotNo(t) === 30 ? sprog(t, cutOf(30) + 0.45, cutOf(30) + 0.75) : shotNo(t) > 30 ? 1 : 0);
export const KITCHEN = { w: 3.2, d: 4.0, h: 2.8 };
export const BALC = { w: 4.4, z0: -1.7, z1: 1.0 };
export const STAIR = { rise: 0.18, run: 0.35, n: 12, ztop: 2.0, w: 2.0 };
export const stairY = (z: number) => { if (z >= STAIR.ztop) return STAIR.rise * STAIR.n; const k = Math.floor((STAIR.ztop - z) / STAIR.run); return k >= STAIR.n ? 0 : STAIR.rise * (STAIR.n - k); };

// ---------- light per shot ----------
export type L = { pos: V3; col: string; i: number; rim?: number; cardCol?: string; fill?: boolean };
export type Pal = { bg: string; fogNear: number; fogFar: number; hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; exp: number; level: number; bloom: number; lights: L[] };
const flick = (t: number) => 1 - 0.1 * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.9)) - 0.05 * Math.max(0, Math.sin(t * 23));
export const WINDOW_LAMP: V3 = [-1.45, 2.65, -0.5];
export const palette = (t: number): Pal => {
  const n = shotNo(t), s = setOf(n);
  if (s === 'bath' && isNight(n)) {
    const lights: L[] = [{ pos: BULB, col: '#C8E060', cardCol: '#EAF2C8', i: 15 * flick(t), rim: 3.5 }, { pos: [0.6, 2.5, -0.3], col: '#5C86FF', cardCol: '#C8D4FF', i: 3.2, rim: 1.2, fill: true }];
    return { bg: '#0B0A18', fogNear: 9, fogFar: 30, hemiTop: '#3E6A60', hemiBot: '#321E5C', hemi: 0.75, amb: '#9ABFA8', ambI: 0.12, exp: 1.3, level: 1.5, bloom: 0.42, lights };
  }
  if (s === 'bath') {
    const lights: L[] = [{ pos: WINDOW_LAMP, col: '#FFB45A', cardCol: '#FFE3B8', i: 20, rim: 4.2 }, { pos: [0.7, 2.5, 0.4], col: '#7F8CFF', cardCol: '#D6DCFF', i: 4.5, rim: 1.0, fill: true }, { pos: BULB, col: '#FFD08A', cardCol: '#FFEFD4', i: 2.2, rim: 0 }];
    return { bg: '#120C1E', fogNear: 9, fogFar: 30, hemiTop: '#7A82E0', hemiBot: '#4A2A58', hemi: 0.95, amb: '#FFD9C4', ambI: 0.2, exp: 1.3, level: 1.55, bloom: 0.42, lights };
  }
  if (s === 'kitchen') {
    const lights: L[] = [{ pos: Kt(-1.25, 2.1, -0.2), col: '#FFB45A', cardCol: '#FFE3B8', i: 20, rim: 4 }, { pos: Kt(0.9, 2.3, 0.6), col: '#7F8CFF', cardCol: '#D6DCFF', i: 4.5, rim: 1, fill: true }, { pos: Kt(0.1, 2.5, -0.9), col: '#FFD08A', cardCol: '#FFEFD4', i: 3.2, rim: 0 }];
    return { bg: '#1A1020', fogNear: 9, fogFar: 30, hemiTop: '#9A86D8', hemiBot: '#58305A', hemi: 0.95, amb: '#FFD9C4', ambI: 0.2, exp: 1.3, level: 1.55, bloom: 0.42, lights };
  }
  if (s === 'balcony') {
    const lights: L[] = [{ pos: Ba(-2.6, 1.5, -2.0), col: '#FFA652', cardCol: '#FFE0B0', i: 30, rim: 5 }, { pos: Ba(1.6, 2.6, 1.4), col: '#8090FF', cardCol: '#D6DCFF', i: 5, rim: 1, fill: true }];
    return { bg: '#E89A78', fogNear: 14, fogFar: 70, hemiTop: '#C2A8F0', hemiBot: '#7A4A44', hemi: 1.05, amb: '#FFD9C4', ambI: 0.22, exp: 1.25, level: 1.55, bloom: 0.45, lights };
  }
  if (s === 'stairs') {
    const lights: L[] = [{ pos: St(0.3, 3.4, 0.2), col: '#FFD27A', cardCol: '#FFEFD0', i: 5, rim: 1.2 }, { pos: St(0.4, 2.0, 2.8), col: '#6C86FF', cardCol: '#C8D4FF', i: 4, rim: 1, fill: true }];
    return { bg: '#0E0A18', fogNear: 8, fogFar: 26, hemiTop: '#6A6AC0', hemiBot: '#40264E', hemi: 0.8, amb: '#FFD9C4', ambI: 0.15, exp: 1.3, level: 1.5, bloom: 0.42, lights };
  }
  if (n === 28) {                                              // the phone video: a dark lane, one lamp
    const lights: L[] = [{ pos: STREET_LAMP, col: '#FFA040', cardCol: '#FFD8A0', i: 26, rim: 4.5 }, { pos: [SX + 1, 4, 1], col: '#5C86FF', cardCol: '#C8D4FF', i: 4, rim: 1.2, fill: true }];
    return { bg: '#06050F', fogNear: 8, fogFar: 34, hemiTop: '#3A4AA8', hemiBot: '#2A1840', hemi: 0.6, amb: '#9AA8E0', ambI: 0.1, exp: 1.3, level: 1.5, bloom: 0.45, lights };
  }
  const lights: L[] = [{ pos: STREET_LAMP, col: '#FFB050', cardCol: '#FFE0B0', i: 30, rim: 4.5 }, { pos: [SX + 1, 4, 2], col: '#8090FF', cardCol: '#D6DCFF', i: 6, rim: 1, fill: true }];
  return { bg: '#C24A38', fogNear: 12, fogFar: 50, hemiTop: '#D8806A', hemiBot: '#503050', hemi: 1.0, amb: '#FFD9C4', ambI: 0.22, exp: 1.3, level: 1.55, bloom: 0.45, lights };
};

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), e = (n: number) => cutOf(n + 1) - 0.001;
  const k = (n: number, p0: V3, l0: V3, f0: number, p1: V3, l1: V3, f1: number, ap: number, fd0: number, fd1: number, r0 = 0, r1 = 0): Key[] => [
    { t: c(n), p: p0, l: l0, f: f0, r: r0, cut: true, ap, fd: fd0 }, { t: e(n), p: p1, l: l1, f: f1, r: r1, ap, fd: fd1 }];
  return [
    ...k(1, Bt(0.95, 0.72, 0.95), Bt(-0.4, 0.62, -1.75), 58, Bt(0.6, 0.72, 0.35), Bt(-0.4, 0.66, -1.75), 52, 11, 3.0, 2.4, 0.03, 0.01),
    ...k(2, Bt(0.5, 0.88, -0.65), Bt(-0.5, 0.86, -1.8), 44, Bt(0.25, 0.88, -0.9), Bt(-0.5, 0.86, -1.8), 38, 14, 1.4, 1.1, 0.03, -0.02),
    ...k(3, Kt(-0.9, 1.05, 1.3), Kt(0.35, 0.85, -1.7), 60, Kt(-0.45, 1.0, 0.8), Kt(0.35, 0.88, -1.7), 54, 10, 3.1, 2.6, 0.03, 0),
    ...k(4, Kt(1.25, 1.25, -0.5), Kt(0.6, 1.0, -1.7), 44, Kt(1.0, 1.2, -0.9), Kt(0.65, 1.0, -1.7), 38, 13, 1.4, 1.0, -0.03, 0.02),
    ...k(5, Bt(0.2, 1.8, -0.25), Bt(1.6, 1.8, 0.28), 50, Bt(0.6, 1.82, -0.1), Bt(1.6, 1.82, 0.28), 42, 11, 1.5, 1.1),
    ...k(6, Bt(0.5, 1.5, -0.7), Bt(1.6, 1.45, -0.12), 46, Bt(0.75, 1.5, -0.45), Bt(1.6, 1.45, -0.12), 40, 11, 1.3, 1.0, 0.03, 0),
    ...k(7, Bt(0.55, 1.3, 0.95), Bt(1.6, 1.32, 0.4), 46, Bt(0.8, 1.32, 0.7), Bt(1.6, 1.32, 0.4), 40, 11, 1.3, 1.0, -0.03, 0),
    ...k(8, Bt(-0.2, 1.05, 0.7), Bt(0.36, 1.0, 2.3), 54, Bt(0.1, 1.0, 1.35), Bt(0.36, 1.02, 2.3), 48, 13, 2.0, 1.4, 0, 0.02),
    ...k(9, Bt(-0.1, 1.05, 1.1), Bt(0.36, 1.0, 2.3), 46, Bt(0.1, 1.04, 1.4), Bt(0.36, 1.0, 2.3), 42, 14, 1.3, 1.0),
    ...k(10, Ba(0.6, 0.9, -1.3), Ba(-0.65, 0.85, 0.5), 62, Ba(0.2, 0.88, -0.9), Ba(-0.65, 0.85, 0.5), 54, 10, 2.4, 1.9, 0.03, 0),
    ...k(11, Bt(0.5, 0.6, 0.5), Bt(-0.5, 0.45, -1.6), 54, Bt(0.3, 0.55, 0.1), Bt(-0.5, 0.45, -1.6), 48, 12, 2.4, 2.0),
    ...k(12, Bt(-0.62, 1.1, -0.62), Bt(-0.62, 0.0, -1.28), 44, Bt(-0.62, 1.0, -0.85), Bt(-0.62, 0.0, -1.28), 38, 14, 1.1, 0.9),
    ...k(13, Bt(0.1, 0.85, -0.1), Bt(-0.82, 0.8, -1.9), 52, Bt(-0.2, 0.85, -0.55), Bt(-0.82, 0.82, -1.9), 48, 14, 1.6, 1.05, 0.05, -0.03),
    ...k(14, Bt(-0.2, 0.95, -0.4), Bt(-0.82, 0.88, -1.9), 46, Bt(-0.35, 0.92, -0.6), Bt(-0.82, 0.88, -1.9), 42, 15, 1.6, 1.4, 0.03, -0.02),
    ...k(15, Bt(-0.4, 0.9, -0.7), Bt(-0.82, 0.88, -1.9), 42, Bt(-0.55, 0.88, -0.95), Bt(-0.82, 0.88, -1.9), 38, 16, 1.2, 1.0),
    ...k(16, Bt(-0.8, 1.02, -1.72), Bt(0.3, 1.1, 2.6), 72, Bt(-0.8, 1.02, -1.72), Bt(0.15, 1.15, 2.6), 66, 7, 4.2, 4.4, 0.02, -0.04),
    ...k(17, Bt(-0.8, 1.02, -1.72), Bt(0.15, 1.15, 2.6), 66, Bt(-0.78, 1.0, -1.66), Bt(-0.4, 1.9, 1.2), 56, 8, 4.4, 3.0, -0.04, 0.05),
    ...k(18, Bt(-0.6, 0.95, -0.95), Bt(-0.82, 0.88, -1.9), 36, Bt(-0.72, 0.92, -1.25), Bt(-0.82, 0.88, -1.9), 30, 16, 1.0, 0.7, 0.04, -0.03),
    ...k(19, Bt(0.55, 0.85, 2.25), Bt(-0.45, 0.7, 0.2), 62, Bt(0.4, 0.95, 1.8), Bt(-0.45, 0.75, 0.2), 56, 11, 1.9, 1.8, 0, -0.03),
    ...k(20, Bt(0.6, 0.4, 1.5), Bt(0.15, 0.1, 0.82), 46, Bt(0.45, 0.32, 1.3), Bt(0.15, 0.1, 0.82), 40, 13, 1.0, 0.8, 0.04, 0),
    ...k(21, Bt(-0.1, 0.85, 1.0), Bt(-0.5, 0.6, 0.3), 42, Bt(-0.2, 0.8, 0.8), Bt(-0.5, 0.6, 0.3), 38, 13, 1.0, 0.8, -0.03, 0.02),
    ...k(22, Bt(0.4, 0.35, 0.9), Bt(0.35, 0.25, 2.6), 50, Bt(0.4, 0.3, 1.5), Bt(0.35, 0.2, 2.6), 44, 12, 1.8, 1.1, 0.03, 0),
    ...k(23, Bt(0.35, 0.5, 1.5), Bt(0.35, 0.35, 6.0), 60, Bt(0.35, 0.5, 4.4), Bt(0.35, 0.45, 6.0), 54, 10, 3.0, 1.6),
    ...k(24, St(0.15, 0.8, -2.6), St(0, 1.7, 1.4), 62, St(0.15, 0.8, -3.6), St(0, 1.2, -0.6), 56, 9, 4.0, 3.2, 0.04, -0.03),
    ...k(25, Sr(0.1, 0.75, -9.5), Sr(0.2, 0.95, -2), 58, Sr(0.1, 0.75, -13.5), Sr(0.2, 0.95, -6), 54, 10, 8, 8, 0.03, -0.02),
    ...k(26, Sr(1.7, 0.95, -9), Sr(-1.4, 1.0, -9.6), 56, Sr(1.7, 0.95, -15), Sr(-1.4, 1.0, -15.6), 52, 10, 3.2, 3.2),
    ...k(27, Sr(-0.5, 1.05, -16.4), Sr(0.0, 0.95, -18), 44, Sr(-0.35, 1.05, -16.9), Sr(0.0, 0.95, -18), 38, 14, 1.8, 1.2, 0.03, 0),
    ...k(28, Sr(0.3, 1.05, -2.2), Sr(-0.1, 1.0, -4.6), 46, Sr(0.15, 1.05, -2.9), Sr(-0.1, 1.0, -4.6), 40, 12, 2.4, 1.7),
    ...k(29, Sr(0.3, 0.75, -3.4), Sr(0.0, 0.95, -6), 56, Sr(0.15, 0.75, -4.1), Sr(0.0, 0.95, -6), 50, 11, 2.8, 2.2, 0.02, 0),
    ...k(30, Bt(0.2, 0.9, 0.6), Bt(0.4, 0.9, 2.45), 52, Bt(0.3, 0.9, 1.0), Bt(0.4, 0.9, 2.45), 46, 13, 2.0, 1.5),
    ...k(31, Sr(0.4, 1.2, -2.5), Sr(0.0, 0.95, -6.2), 50, Sr(0.25, 1.1, -3.4), Sr(0.0, 0.95, -6.2), 42, 12, 3.8, 2.8, 0.02, -0.01),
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
  if (shotNo(t) === 28) { p[0] += 0.014 * Math.sin(t * 3.1) + 0.008 * Math.sin(t * 9.7); p[1] += 0.012 * Math.sin(t * 2.3 + 1) + 0.006 * Math.sin(t * 11.3); l[0] += 0.02 * Math.sin(t * 2.7 + 2); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0), ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: 0.02 };
};
