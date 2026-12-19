// Who stands where, with which face, at time t. No lip sync: every face is a held expression that changes on one frame,
// on a downbeat or on a story beat, and the body follows. Nothing idles between accents.
// Story: Meera storms off from Aarav, he follows, she pushes him away; alone in the lane she runs into four goons;
// Aarav runs in, stands between them, and on the song's drop he roars and they flee. Then the hug, then home.
import { CharSpec, FEET, PX } from './draw';
import { AARAV, MEERA, GOONS } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, vlerp, db, M_PUSH, A_PUSH, M_STOP, M_WALL, A_SKID, GOON_LINE, GOON_NEAR, rnd } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; deck?: string; hidden?: boolean };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  // Meera
  fury: { eyes: 'dot', mouth: 'line', brow: 0.75, headRot: -0.06, headDY: -2 },
  shout: { eyes: 'dot', mouth: 'sing', jaw: 0.62, vis: 2, smileK: 0, brow: 0.9, headRot: -0.1, headDY: -5, steam: true },
  hurtMad: { eyes: 'dot', mouth: 'squiggle', brow: 0.35, headRot: 0.06, headDY: 2, blush: true },
  rage: { eyes: 'dot', mouth: 'teeth', brow: 0.95, headRot: -0.12, headDY: -3, steam: true },
  sad: { eyes: 'half', mouth: 'line', brow: -0.55, headRot: 0.1, headDY: 7 },
  wipe: { eyes: 'line', mouth: 'squiggle', brow: -0.6, headRot: 0.14, headDY: 8 },
  unease: { eyes: 'dot', mouth: 'line', brow: -0.35, headRot: 0.02, headDY: -1 },
  fear: { eyes: 'ring', mouth: 'o', brow: -0.75, headRot: 0.08, headDY: 4, sweat: true },
  terrorM: { eyes: 'dot', mouth: 'squiggle', brow: -0.9, headRot: 0.12, headDY: 8, sweat: true },
  shaken: { eyes: 'dot', mouth: 'squiggle', brow: -0.6, headRot: 0.1, headDY: 3 },
  melt: { eyes: 'dot', mouth: 'smile', brow: -0.5, headRot: 0.16, headDY: 4, blush: true },
  love: { eyes: 'line', mouth: 'smile', brow: -0.3, headRot: 0.26, headDY: 6, blush: true },
  // Aarav
  plead: { eyes: 'dot', mouth: 'o', brow: -0.6, headRot: 0.12, headDY: 2 },
  sorry: { eyes: 'dot', mouth: 'squiggle', brow: -0.65, headRot: 0.1, headDY: 5 },
  stunned: { eyes: 'ring', mouth: 'open', brow: -0.7, headRot: 0.16, headDY: -6 },
  hurt: { eyes: 'dot', mouth: 'line', brow: -0.72, headRot: 0.08, headDY: 7 },
  guilt: { eyes: 'half', mouth: 'squiggle', brow: -0.5, headRot: 0.14, headDY: 11 },
  alarm: { eyes: 'ring', mouth: 'o', brow: -0.45, headRot: -0.06, headDY: -5 },
  resolve: { eyes: 'dot', mouth: 'line', brow: 0.55, headRot: -0.04, headDY: -2 },
  fierce: { eyes: 'dot', mouth: 'line', brow: 0.72, headRot: 0.0, headDY: -1 },
  grit: { eyes: 'dot', mouth: 'teeth', brow: 0.88, headRot: -0.05, headDY: -2 },
  roar: { eyes: 'dot', mouth: 'sing', jaw: 1, vis: 2, smileK: 0, brow: 1.0, headRot: -0.08, headDY: -7, steam: true },
  pant: { eyes: 'dot', mouth: 'open', brow: 0.4, headRot: 0.02, headDY: 1 },
  soften: { eyes: 'dot', mouth: 'smile', brow: -0.35, headRot: 0.1, headDY: 2 },
  tender: { eyes: 'arc', mouth: 'smile', brow: -0.25, headRot: 0.16, headDY: 3, blush: true },
  // goons
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.35, headRot: -0.06, headDY: 0 },
  leer: { eyes: 'half', mouth: 'grin', brow: 0.45, headRot: -0.1, headDY: -1 },
  mock: { eyes: 'shut', mouth: 'grin', brow: 0.2, headRot: 0.16, headDY: 2 },
  taken: { eyes: 'dot', mouth: 'o', brow: -0.4, headRot: 0.04, headDY: -3 },
  terror: { eyes: 'ring', mouth: 'open', brow: -0.9, headRot: 0.18, headDY: -5, sweat: true },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const mix = (base: CharSpec, ...fs: F[]): CharSpec => Object.assign({}, base, ...fs) as CharSpec;
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
// slow wind-up (back 18%), a 3-7 frame move, then hold
const act = (t: number, at: number, wind = 0.3, hit = 0.16) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);
const go = (t: number, a: number, b: number) => ease((t - a) / (b - a));

// screen side of a target as seen from the lens: -1 left .. +1 right (cards always face the lens)
const side = (self: V3, target: V3, cam: V3) => {
  const fx = self[0] - cam[0], fz = self[2] - cam[2], n = Math.hypot(fx, fz) || 1;
  const rx = -fz / n, rz = fx / n, d = Math.hypot(target[0] - self[0], target[2] - self[2]) || 1;
  return clamp(((target[0] - self[0]) * rx + (target[2] - self[2]) * rz) / d, -1, 1);
};
const lookTo = (self: V3, target: V3, cam: V3, k = 0.85) => clamp(side(self, target, cam) * 1.4, -1, 1) * k;

// the arm angle that puts the hand at a world height while the card faces us (rough: the arm is 80 px long, shoulder at y 220)
export const handWorld = (a: Actor, cam: V3, sd: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = sd === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};

const REST: F = { armL: 0.3, armR: 0.3, bendL: 22, bendR: 22, legL: 0.05, legR: -0.05 };
const FISTS: F = { armL: 0.16, armR: 0.16, bendL: 8, bendR: 8 };                 // stiff arms, fists at the sides
const GUARD: F = { armL: -0.7, armR: -0.7, bendL: 80, bendR: 80 };               // both hands up in front of the chest
const walk = (t: number, rate = 1.9, a = 0.28, arms = 0.18): F => ({ legL: a * Math.sin(t * Math.PI * 2 * rate), legR: -a * Math.sin(t * Math.PI * 2 * rate), armL: 0.3 - arms * Math.sin(t * Math.PI * 2 * rate), armR: 0.3 + arms * Math.sin(t * Math.PI * 2 * rate) });
const run = (t: number, ph = 0): F => ({ ...walk(t + ph, 3.4, 0.5, 0.55), bendL: 70, bendR: 70 });
// one arm reaching toward the screen side s (-1 left, +1 right): a = how far (0..1)
const reach = (s: number, a: number, bend = 12): F => s < 0 ? { armL: lerp(0.3, 1.45, a), bendL: bend } : { armR: lerp(0.3, 1.45, a), bendR: bend };

// ---------- paths ----------
const M_START: V3 = [0.18, 0, 3.7], A_START: V3 = [-0.8, 0, 6.6];
const mPath = (t: number): V3 => {
  if (t < cutOf(3) + 0.15) return vlerp(M_START, M_PUSH, clamp(t / (cutOf(3) + 0.15)));           // storming down the lane
  if (t < T.push + 1.0) return M_PUSH;
  const AWAY: V3 = [0.2, 0, -5.4];
  if (t < T.stop) return vlerp(M_PUSH, AWAY, clamp((t - (T.push + 1.0)) / (T.stop - 0.4 - (T.push + 1.0))));   // walking off alone
  if (t < T.close) return vlerp(AWAY, M_STOP, go(t, T.stop - 0.4, T.stop));
  if (t < db(26)) return vlerp(M_STOP, M_WALL, go(t, T.close + 0.2, T.close + 2.2));            // backing up to the shutter
  const NEAR_A: V3 = [1.2, 0, -5.55];
  if (t < cutOf(19)) return vlerp(M_WALL, NEAR_A, go(t, T.turn + 0.9, T.turn + 1.9));
  const HUG: V3 = [1.32, 0, -5.8];
  if (t < cutOf(20)) return vlerp(NEAR_A, HUG, go(t, T.hug - 0.35, T.hug + 0.15));
  return vlerp([1.45, 0, -5.75], [1.45, 0, -4.3], clamp((t - cutOf(20) - 0.3) / 2.6));
};
const aPath = (t: number): V3 => {
  if (t < T.touch - 0.1) return vlerp(A_START, A_PUSH, go(t, 0, T.touch - 0.1) * 0.15 + clamp(t / (T.touch - 0.1)) * 0.85);
  if (t < T.push) return A_PUSH;
  const BACK: V3 = [0.02, 0, 0.5];
  if (t < T.run) return vlerp(A_PUSH, BACK, 1 - (1 - clamp((t - T.push) / 0.2)) ** 3);          // knocked back, stops dead
  const RUN_END: V3 = [0.45, 0, -3.05];
  if (t < cutOf(12)) return vlerp(BACK, RUN_END, clamp((t - T.run) / (cutOf(12) - T.run)));
  if (t < T.step) return vlerp([1.05, 0, -3.6], A_SKID, 1 - (1 - clamp((t - cutOf(12)) / (T.skid - cutOf(12)))) ** 2);
  const STEP: V3 = [0.95, 0, -6.6];
  if (t < db(28)) return vlerp(A_SKID, STEP, act(t, T.step, 0.35, 0.18) < 0 ? 0 : clamp(act(t, T.step, 0.35, 0.18)));
  const TURN: V3 = [0.72, 0, -6.1];
  if (t < cutOf(20)) return vlerp(STEP, TURN, go(t, T.turn + 0.3, T.turn + 1.2));
  return vlerp([0.92, 0, -5.8], [0.92, 0, -4.35], clamp((t - cutOf(20) - 0.3) / 2.6));
};
// the goons: out of the dark, into a line, closing in, the boss steps up, then they run
const G_DARK: V3[] = [[-2.55, 0, -10.6], [-2.4, 0, -11.6], [2.6, 0, -11.2], [2.45, 0, -12.1]];
const G_STAND: V3[] = [[-0.95, 0, -8.05], [-0.1, 0, -8.45], [0.6, 0, -8.2], [2.3, 0, -8.35]];   // the stand-off, a gap left for the lens
const gPath = (i: number, t: number): V3 => {
  const t0 = T.goons + i * 0.18;
  if (t < t0) return G_DARK[i];
  if (t < T.close) return vlerp(G_DARK[i], GOON_LINE[i], go(t, t0, t0 + 1.5));
  if (t < cutOf(12)) return vlerp(GOON_LINE[i], GOON_NEAR[i], go(t, T.close + i * 0.12, T.close + 2.1 + i * 0.12));
  let p = G_STAND[i];
  if (i === 1 && t >= T.sneer) p = vlerp(G_STAND[1], [0.42, 0, -7.55], 1 - (1 - clamp((t - T.sneer) / 0.25)) ** 3);   // the boss steps up
  if (t < T.flee) return p;
  // they run, each at his own pace, down the lane and away
  const u = t - T.flee - i * 0.09, v = 2.5 + i * 0.25;
  return [lerp(p[0], [-1.4, -0.4, 0.6, 1.5][i], clamp(u / 1.2)), 0, p[2] - Math.max(0, u) * v];
};

export function castAt(t: number, cam: V3): Actor[] {
  const n = shotNo(t), out: Actor[] = [];
  const add = (who: string, pos: V3, spec: CharSpec, extra: Partial<Actor> = {}) => out.push({ id: who, pos, facing: 1, spec, ...extra });
  const c0 = cutOf(n);
  const ap = aPath(t), mp = mPath(t), gp = [0, 1, 2, 3].map((i) => gPath(i, t));
  const boss = gp[1];

  // ---------------- Meera ----------------
  let m: F;
  const toA = lookTo(mp, ap, cam), toG = lookTo(mp, boss, cam);
  if (t < cutOf(3) + 0.15) { // storming down the lane, fists, the anger turning wet on the bar
    m = { ...beats(t, [[0, 'fury'], [db(3), 'hurtMad'], [db(4), 'fury']]), ...walk(t, 2.1, 0.32, 0.1), armL: 0.16, armR: 0.16, bendL: 8, bendR: 8, look: 0 };
  } else if (t < T.push + 1.0) {
    m = beats(t, [[0, 'fury', { look: 0.1 }], [T.touch + 0.1, 'alarm', { look: toA * 0.6 }], [T.whirl, 'shout', { look: toA }], [T.whirl + 1.1, 'rage', { look: toA }], [T.push - 0.05, 'shout', { look: toA, jaw: 0.85 }], [T.push + 0.55, 'rage', { look: toA }]]);
    Object.assign(m, FISTS);
    const k = act(t, T.push, 0.32, 0.14), s = side(mp, ap, cam) < 0 ? -1 : 1;
    if (t > T.push - 0.45) Object.assign(m, s < 0 ? { armL: lerp(0.3, 1.5, clamp(k)), bendL: 10, armR: lerp(0.16, -1.05, clamp(k)), bendR: 30 } : { armR: lerp(0.3, 1.5, clamp(k)), bendR: 10, armL: lerp(0.16, -1.05, clamp(k)), bendL: 30 }, { lean: s * 0.14 * clamp(k) - s * 0.05 * (k < 0 ? -k / 0.18 : 0) });
    if (t > T.push + 0.6) Object.assign(m, FISTS, { lean: 0 });
    if (t > T.whirl && t < T.whirl + 0.12) m.headRot = (m.headRot ?? 0) - 0.15;
  } else if (t < T.stop) { // walking off alone; the tear on the bar
    const wipe = t > db(10) - 0.1 && t < db(10) + 1.3;
    m = { ...beats(t, [[0, 'rage'], [db(9), 'sad'], [db(10) - 0.1, 'wipe'], [db(10) + 1.3, 'sad']]), ...walk(t, 1.7, 0.24, 0.1) };
    if (t > db(9) + 0.5) m.tear = clamp((t - db(9) - 0.5) / 1.6);
    if (wipe) Object.assign(m, { armR: -1.75, bendR: 105 });
  } else if (t < T.close) { // she stops; four men step out of the dark
    m = { ...beats(t, [[0, 'sad'], [T.stop, 'unease', { look: toG * 0.4 }], [T.goons + 0.5, 'alarm', { look: toG }], [db(13), 'fear', { look: toG }], [db(14), 'terrorM', { look: toG * 0.6 }]]), ...REST };
    if (t < T.stop) Object.assign(m, walk(t, 1.7, 0.24, 0.1));
  } else if (t < cutOf(12)) { // they close in; she backs up to the shutter
    const back = t > T.close + 0.2 && t < T.close + 2.2;
    m = { ...beats(t, [[0, 'fear', { look: toG }], [db(16), 'terrorM', { look: toG }]]), ...GUARD, ...(back ? { legL: 0.2 * Math.sin(t * 9), legR: -0.2 * Math.sin(t * 9) } : {}) };
    if (t > db(16)) m.lean = -side(mp, boss, cam) * 0.08;
  } else if (t < T.drop) { // he is there: between her and them
    m = { ...beats(t, [[0, 'terrorM', { look: toG }], [T.skid + 0.15, 'fear', { look: toA }], [db(20), 'shaken', { look: toA }], [db(22), 'shaken', { look: toG }], [T.step, 'fear', { look: toA }]]), ...GUARD };
  } else if (t < cutOf(18)) { // the roar: she jumps too, then watches them run
    m = { ...beats(t, [[0, 'fear', { look: toA }], [T.flee + 0.4, 'shaken', { look: toG }], [cutOf(17) + 1.2, 'shaken', { look: toA }]]), ...GUARD };
    if (t > T.drop + 0.1 && t < T.drop + 0.6) Object.assign(m, { armL: -1.4, armR: -1.4, bendL: 95, bendR: 95 });   // hands to her mouth
  } else if (t < cutOf(19)) { // he turns to her; the anger is gone
    m = { ...beats(t, [[0, 'shaken', { look: toA }], [T.turn + 0.25, 'melt', { look: toA }], [db(29) + 0.6, 'melt', { look: toA, eyes: 'arc' }]]), ...REST };
    m.tear = 0.6;
    if (t > T.turn + 0.9 && t < T.turn + 1.9) Object.assign(m, walk(t, 1.6, 0.2, 0.08));
  } else if (t < cutOf(20)) { // she holds him
    m = { ...beats(t, [[0, 'melt', { look: toA }], [T.hug, 'love']]), armL: 0.3, armR: 0.3, bendL: 22, bendR: 22 };
    const k = act(t, T.hug, 0.3, 0.2);
    if (t > T.hug - 0.3) { const s = side(mp, ap, cam) < 0 ? -1 : 1; Object.assign(m, s < 0 ? { armL: lerp(0.3, 1.25, clamp(k)), bendL: 75 } : { armR: lerp(0.3, 1.25, clamp(k)), bendR: 75 }); m.lean = s * 0.12 * clamp(k); m.headRot = 0.3 * s; }
  } else { // walking home, hand in hand
    m = { ...face('love', { eyes: 'arc', look: toA }), ...walk(t, 1.5, 0.22, 0.0) };
    const s = side(mp, ap, cam) < 0 ? -1 : 1; Object.assign(m, s < 0 ? { armL: 0.75, bendL: 10 } : { armR: 0.75, bendR: 10 });
  }
  add('meera', mp, mix(MEERA, m));

  // ---------------- Aarav ----------------
  let a: F;
  const aToM = lookTo(ap, mp, cam), aToG = lookTo(ap, boss, cam);
  if (t < T.touch - 0.1) { // following her, a hand out, pleading
    const s = side(ap, mp, cam) < 0 ? -1 : 1;
    a = { ...beats(t, [[0, 'plead', { look: aToM }], [db(3), 'sorry', { look: aToM }], [db(4), 'plead', { look: aToM }]]), ...walk(t, 2.3, 0.34, 0.14) };
    if (n === 1) Object.assign(a, reach(s, 0.55, 30));
  } else if (t < T.run) {
    const s = side(ap, mp, cam) < 0 ? -1 : 1, kb = 1 - (1 - clamp((t - T.push) / 0.2)) ** 3;
    a = beats(t, [[0, 'sorry', { look: aToM }], [T.whirl + 0.05, 'stunned', { look: aToM }], [T.whirl + 0.6, 'sorry', { look: aToM }], [T.push, 'stunned', { look: aToM }], [T.push + 0.9, 'hurt', { look: aToM * 0.5 }], [db(8), 'guilt'], [T.sees, 'alarm', { look: 0 }]]);
    Object.assign(a, REST);
    if (t < T.whirl + 0.3) Object.assign(a, reach(s, clamp((t - (T.touch - 0.1)) / 0.25), 40));   // hand on her shoulder
    if (t >= T.push && t < T.push + 0.9) Object.assign(a, { armL: lerp(0.3, 1.0, kb), armR: lerp(0.3, 1.0, kb), bendL: 40, bendR: 40, lean: -s * 0.22 * kb });
    if (t >= T.push + 0.9 && t < T.push + 1.4) a.lean = -s * 0.22 * (1 - ease((t - T.push - 0.9) / 0.5));
    if (t > db(8) + 0.2 && t < T.sees) Object.assign(a, { armR: -0.85, bendR: 72 });   // a hand on his chest where she pushed
  } else if (t < cutOf(12)) { // he runs
    a = { ...face('resolve', { look: 0, brow: 0.7 }), ...run(t) };
  } else if (t < T.drop) {
    const skidK = clamp((t - (T.skid - 0.1)) / 0.15);
    if (t < T.skid - 0.1) a = { ...face('resolve', { look: aToG }), ...run(t) };
    else {
      const s = side(ap, boss, cam) < 0 ? -1 : 1;
      a = { ...beats(t, [[0, 'resolve', { look: aToG }], [db(20), 'fierce', { look: aToG }], [db(22), 'fierce', { look: aToG }], [T.sneer + 0.4, 'grit', { look: aToG }], [db(23), 'fierce', { look: aToG }], [db(24), 'grit', { look: aToG }]]),
        armL: lerp(0.5, 1.35, skidK), armR: lerp(0.5, 1.35, skidK), bendL: 14, bendR: 14, legL: 0.28, legR: -0.28, lean: -s * 0.18 * (1 - ease((t - T.skid) / 0.5)) };
      if (t > T.step - 0.35) { const k = act(t, T.step, 0.35, 0.18); a.lean = s * 0.1 * clamp(k) - s * 0.04 * (k < 0 ? -k / 0.18 : 0); a.headDY = (a.headDY ?? 0) - 3 * clamp(k); }
    }
  } else if (t < cutOf(18)) { // THE ROAR on the drop, held, then the panting stand
    const s = side(ap, boss, cam) < 0 ? -1 : 1, k = act(t, T.drop, 0.12, 0.1);
    a = beats(t, [[0, 'roar', { look: aToG }], [T.drop + 1.15, 'grit', { look: aToG }], [cutOf(17), 'pant', { look: aToG }]]);
    Object.assign(a, { armL: lerp(1.35, 2.05, clamp(k)), armR: lerp(1.35, 2.05, clamp(k)), bendL: 30, bendR: 30, legL: 0.3, legR: -0.3, lean: s * 0.16 * clamp(k) });
    if (t > T.drop + 1.15) Object.assign(a, { armL: 0.35, armR: 0.35, bendL: 10, bendR: 10, lean: s * 0.05 });
    if (t > cutOf(17)) { a.bodyY = 2.5 * Math.sin((t - cutOf(17)) * Math.PI * 2 * 1.3); a.headDY = (a.headDY ?? 0) + a.bodyY; }
  } else if (t < cutOf(19)) { // he turns to her; the rage leaves his face
    a = { ...beats(t, [[0, 'pant', { look: aToG }], [T.turn, 'soften', { look: aToM }], [db(29) + 0.3, 'tender', { look: aToM }]]), ...REST };
    if (t > T.turn + 0.3 && t < T.turn + 1.2) Object.assign(a, walk(t, 1.6, 0.2, 0.08));
  } else if (t < cutOf(20)) { // the hug, then both look up at the plane coming over
    a = { ...beats(t, [[0, 'tender', { look: aToM }], [T.hug + 0.4, 'tender', { eyes: 'line' }], [db(31) - 0.2, 'soften', { look: 0, headDY: -6, eyes: 'dot' }]]), ...REST };
    const s = side(ap, mp, cam) < 0 ? -1 : 1, k = act(t, T.hug + 0.1, 0.3, 0.2);
    if (t > T.hug - 0.2) Object.assign(a, s < 0 ? { armL: lerp(0.3, 1.2, clamp(k)), bendL: 80 } : { armR: lerp(0.3, 1.2, clamp(k)), bendR: 80 });
  } else {
    a = { ...face('tender', { eyes: 'arc', look: aToM }), ...walk(t, 1.5, 0.22, 0.0) };
    const s = side(ap, mp, cam) < 0 ? -1 : 1; Object.assign(a, s < 0 ? { armL: 0.75, bendL: 10 } : { armR: 0.75, bendR: 10 });
  }
  add('aarav', ap, mix(AARAV, a));

  // ---------------- the four goons ----------------
  if (t >= T.goons) for (let i = 0; i < 4; i++) {
    const p = gp[i], toM = lookTo(p, mp, cam), toA2 = lookTo(p, ap, cam);
    const walking = (t < T.goons + i * 0.18 + 1.5) || (t > T.close + i * 0.12 && t < T.close + 2.1 + i * 0.12);
    let g: F;
    if (t < cutOf(12)) {
      g = beats(t, [[0, i === 1 ? 'leer' : 'smug', { look: toM }], [db(16) + i * 0.1, i % 2 ? 'mock' : 'leer', { look: toM }]]);
      Object.assign(g, walking ? walk(t + i * 0.3, 1.6, 0.24, 0.12) : REST);
      if (i === 1 && t > T.crack - 0.35 && t < cutOf(10)) { const k = act(t, T.crack, 0.35, 0.12); Object.assign(g, { armL: -0.62, armR: -0.62, bendL: 62, bendR: 62, headRot: -0.12 + 0.06 * clamp(k), sq: -0.02 * clamp(k) }); }
      if (i === 2 && !walking) Object.assign(g, { armL: -0.55, armR: -0.55, bendL: 92, bendR: 92 });     // arms folded
      if (i === 1 && t > db(16) && !walking) Object.assign(g, reach(side(p, mp, cam) < 0 ? -1 : 1, clamp((t - db(16)) / 0.2), 18));   // the boss reaches for her
    } else if (t < T.drop) {
      g = beats(t, [[0, 'taken', { look: toA2 }], [T.skid + 0.6 + i * 0.12, i === 1 ? 'leer' : 'smug', { look: toA2 }], [T.sneer, i === 1 ? 'leer' : 'mock', { look: toA2 }], [T.step + 0.05, 'taken', { look: toA2 }]]);
      Object.assign(g, REST);
      if (i === 2) Object.assign(g, { armL: -0.55, armR: -0.55, bendL: 92, bendR: 92 });
      if (i === 1 && t > T.sneer) Object.assign(g, reach(side(p, ap, cam) < 0 ? -1 : 1, clamp((t - T.sneer) / 0.2), 8), { lean: side(p, ap, cam) * 0.06 });   // jabs a finger
      if (t > T.step + 0.05) { const s = side(p, ap, cam) < 0 ? -1 : 1; g.lean = -s * 0.06; }
    } else { // the roar: flinch, then turn and run for it
      const s = side(p, ap, cam) < 0 ? -1 : 1, fk = clamp((t - T.drop - 0.06) / 0.12);
      g = face('terror', { look: toA2 });
      Object.assign(g, { armL: lerp(0.3, -1.1, fk), armR: lerp(0.3, -1.1, fk), bendL: 90, bendR: 90, lean: -s * 0.2 * fk, legL: 0.2, legR: -0.2 });
      if (t > T.flee + i * 0.09) Object.assign(g, run(t, i * 0.21), { lean: 0, eyes: 'ring', look: -toA2 * 0.6 });
    }
    let roll = 0, pos = p;
    if (i === 3 && t > T.trip) { // the one in the cap trips, goes down, scrambles up and keeps going
      const u = t - T.trip; roll = (u < 0.9 ? Math.min(1, u / 0.18) : Math.max(0, 1 - (u - 0.9) / 0.25)) * 1.35;
      const stopZ = gPath(3, T.trip)[2]; if (u < 1.0) pos = [p[0], 0, stopZ - Math.min(u, 0.2) * 1.5]; else pos = [p[0], 0, stopZ - 0.3 - (u - 1.0) * 4.8];
      if (u < 1.0) Object.assign(g, { armL: 1.6, armR: 1.6, bendL: 20, bendR: 20, legL: 0.4, legR: 0.3, eyes: 'ring', mouth: 'open' });
    }
    const hide = n < 7 || (t > T.flee + 4 && n !== 17);
    add('goon' + i, pos, mix(GOONS[i], g), { s: i === 1 ? 1.1 : 1.05, roll, hidden: hide });
  }
  void rnd;
  return out.filter((x) => !x.hidden);
}
