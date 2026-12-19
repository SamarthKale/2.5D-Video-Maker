// Who stands where, with which face, at time t. Aarav sings every vocal (one male voice on the track): his jaw, mouth shape,
// brows and head lift come frame by frame from the vocal stem (track.json); Meera acts and reacts. Faces change on one frame
// on a downbeat and hold; the body follows; nothing idles between accents.
import { CharSpec, FEET, PX } from './draw';
import { AARAV, MEERA } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, perf, barAccent, A_SPOT, M_SPOT, M_LINE, NIGHT_A, NIGHT_M, MUMTY, FPS, TR } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; deck?: string; hidden?: boolean };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  sing: { eyes: 'half', brow: -0.1, headRot: 0.04, headDY: -2, look: 0.2 },
  singSky: { eyes: 'half', brow: -0.25, headRot: -0.1, headDY: -7, look: 0.2 },
  serenade: { eyes: 'dot', brow: -0.3, headRot: 0.1, headDY: 0, look: 0.6 },
  grin: { eyes: 'arc', mouth: 'grin', brow: -0.3, headRot: -0.14, headDY: -3, look: 0 },
  alarm: { eyes: 'ring', mouth: 'o', brow: -0.4, headRot: -0.1, headDY: -4, look: -0.6 },
  shock: { eyes: 'ring', mouth: 'open', brow: -0.7, headRot: 0.2, headDY: -6, look: -0.4 },
  worried: { eyes: 'dot', mouth: 'squiggle', brow: -0.55, headRot: 0.16, headDY: 4, look: -0.3 },
  tender: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: 0.2, headDY: 3, look: -0.4 },
  smirk: { eyes: 'half', mouth: 'smirk', brow: 0.15, headRot: -0.12, headDY: 0, look: -0.7 },
  shy: { eyes: 'dot', mouth: 'smirk', brow: -0.35, headRot: 0.22, headDY: 5, look: 0.75, blush: true },
  roll: { eyes: 'half', mouth: 'line', brow: 0.45, headRot: -0.18, headDY: -4, look: 0.9 },
  blushing: { eyes: 'arc', mouth: 'smile', brow: -0.35, headRot: 0.24, headDY: 4, look: -0.3, blush: true },
  reading: { eyes: 'dot', mouth: 'smile', brow: -0.15, headRot: 0.12, headDY: 9, look: 0.1 },
  laugh: { eyes: 'shut', mouth: 'grin', brow: -0.45, headRot: -0.16, headDY: -2, look: 0, blush: true },
  aim: { eyes: 'half', mouth: 'smirk', brow: 0.3, headRot: -0.08, headDY: -1, look: -0.8 },
  joy: { eyes: 'sparkle', brow: -0.5, headRot: -0.16, headDY: -6, look: 0 },
  wonder: { eyes: 'dot', mouth: 'o', brow: -0.6, headRot: -0.06, headDY: -9, look: 0 },
  dreamy: { eyes: 'line', mouth: 'smile', brow: -0.3, headRot: 0.26, headDY: 5, look: -0.3, blush: true },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const mix = (base: CharSpec, ...fs: F[]): CharSpec => Object.assign({}, base, ...fs) as CharSpec;
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
// slow wind-up (back 18%), a 3-7 frame move, then hold
const act = (t: number, at: number, wind = 0.3, hit = 0.16) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);

// eyes may close on a held note when the moment is tender: held for 6 of the last 8 frames, no flicker
const held = (t: number) => { const f = Math.round(t * FPS); let n = 0; for (let k = 0; k < 8; k++) n += TR.hold[clamp(f - k, 0, TR.hold.length - 1)] ?? 0; return n >= 6; };
// the singing face: mouth from the vocal stem; brows and head ride the melody; a nod on each downbeat
const sing = (t: number, base: F, o: { close?: boolean; smile?: number } = {}): F => {
  const p = perf(t), acc = barAccent(t);
  const out: F = { mouth: 'sing', jaw: p.jaw, vis: p.vis, smileK: o.smile ?? 0.35,
    brow: (base.brow ?? 0) + 0.38 * (p.pitch - 0.5) + 0.12 * p.hit * p.jaw,
    headDY: (base.headDY ?? 0) - 4 * (p.pitch - 0.5) + 1.5 * p.jaw,
    headRot: (base.headRot ?? 0) + 0.045 * acc };
  if (o.close && held(t)) out.eyes = 'line';
  return out;
};
// the arm angle that puts the hand at a world height while the card faces us (rough: the arm is 80 px long, shoulder at y 220)
export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};

const REST: F = { armL: 0.32, armR: 0.32, bendL: 22, bendR: 22 };
const FRONT: F = { armL: -0.62, armR: -0.62, bendL: 58, bendR: 58 };       // both hands in front of the chest (folding, holding paper)
const HEART: F = { armL: 0.3, armR: -0.85, bendR: 72 };                       // right mitten on the chest
const walk = (t: number, rate = 1.9, a = 0.28): F => ({ legL: a * Math.sin(t * Math.PI * 2 * rate), legR: -a * Math.sin(t * Math.PI * 2 * rate), armL: 0.32 - 0.18 * Math.sin(t * Math.PI * 2 * rate), armR: 0.32 + 0.18 * Math.sin(t * Math.PI * 2 * rate) });

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t), out: Actor[] = [];
  const add = (who: string, pos: V3, spec: CharSpec, extra: Partial<Actor> = {}) => out.push({ id: who, pos, facing: 1, spec, ...extra });
  const c0 = cutOf(n);
  const night = t >= T.night;

  // ---------------- Aarav ----------------
  let a: F;
  switch (n) {
    case 1: { const b = face('singSky'); a = { ...b, ...REST, armL: 0.5, armR: 0.5, ...sing(t, b, { close: true, smile: 0.25 }) }; break; }
    case 2: { const b = face('singSky', { headDY: -4 }); a = { ...b, ...REST, armL: 0.5, armR: 0.5, ...sing(t, b, { close: true, smile: 0.3 }) }; break; }
    case 3: case 4: { const b = face('serenade', { look: 0.7 }); a = { ...b, ...REST, ...sing(t, b, { smile: 0.45 }) }; break; }
    case 5: { const b = face('serenade', { look: 0.55, eyes: 'dot' }); const k = act(t, c0 + 0.35, 0.3, 0.2); a = { ...b, ...REST, armR: lerp(0.32, -0.85, clamp(k)), bendR: lerp(22, 72, clamp(k)), ...sing(t, b, { close: true, smile: 0.55 }) }; break; }
    case 6: { const b = face('serenade', { look: 0.7 }); a = { ...b, ...HEART, ...sing(t, b, { smile: 0.6 }) }; break; }
    case 7: { const b = face('sing', { look: 0.05, headDY: 6, brow: -0.2 }); a = { ...b, ...FRONT, ...sing(t, b, { smile: 0.5 }) }; break; }
    case 8: { // the throw: wind back, snap forward on the beat-and-a-half, hold the follow-through
      const b = face('aim'); const w = act(t, T.throw1 + 0.62, 0.42, 0.14);
      const armR = w < 0 ? lerp(0.9, 2.5, -w / 0.18) : lerp(2.5, 1.45, clamp(w));
      a = { ...b, armL: 0.35, armR, bendR: 25, lean: w > 0 ? -0.12 * clamp(w) : 0.06 * (-w / 0.18), ...sing(t, b, { smile: 0.5 }) }; break;
    }
    case 9: case 10: { const b = face('serenade', { look: 0.65 }); a = { ...b, ...REST, ...sing(t, b, { smile: 0.5 }) }; break; }
    case 11: { // nervous rap: hand behind his head, brows jumping on the syllables
      const b = face('worried', { look: 0.55, headRot: 0.1 }); a = { ...b, armL: 0.3, armR: 2.75, bendR: 85, ...sing(t, b, { smile: 0.1 }) }; break;
    }
    case 12: { const b = face('worried', { look: 0.6, eyes: 'ring' }); a = { ...b, ...REST, ...sing(t, b, { smile: 0.2 }) };
      if (t > T.throw2 + 0.6) Object.assign(a, face('alarm', { look: 0.7 }), sing(t, face('alarm'), { smile: 0 })); break; }
    case 13: { // the lunge: lean over the parapet toward her, left mitten up, then hold the catch
      const k = act(t, T.catch2 + 0.25, 0.35, 0.18);
      const b = t < T.catch2 + 0.45 ? face('alarm', { look: -0.6 }) : face('grin', { look: -0.4 });
      a = { ...b, armL: lerp(0.35, 2.35, clamp(k)), bendL: 18, armR: 0.5, lean: -0.32 * clamp(k), bodyX: -10 * clamp(k) };
      if (t >= T.catch2 + 0.45) Object.assign(a, sing(t, b, { smile: 0.7 })); break;
    }
    case 14: a = { ...face('reading'), ...FRONT }; break;
    case 15: { const b = face('joy'); const k = act(t, c0 + 0.5, 0.3, 0.2); a = { ...b, armL: lerp(0.4, 2.55, clamp(k)), armR: lerp(0.4, 2.55, clamp(k)), bendL: 20, bendR: 20, ...sing(t, b, { smile: 0.9 }) }; break; }
    case 16: { const b = face('serenade', { look: -0.8, headRot: -0.06 }); a = { ...b, ...REST, ...sing(t, b, { smile: 0.7 }) }; break; }
    case 17: { const b = face('serenade', { look: 0.75 }); a = { ...b, armL: 0.32, armR: 0.9, bendR: 30, ...sing(t, b, { close: true, smile: 0.7 }) }; break; }
    case 18: { const b = face('serenade', { look: 0.7 }); a = { ...b, ...REST, ...sing(t, b, { close: true, smile: 0.7 }) }; break; }
    case 19: { const b = face('wonder', { look: 0.1 }); a = { ...b, ...REST, ...sing(t, b, { smile: 0.5 }) }; break; }
    default: { const b = face('sing', { look: 0.6 }); a = { ...b, armL: 0.32, armR: 0.75, ...sing(t, b, { close: true, smile: 0.7 }) }; }
  }
  add('aarav', night ? NIGHT_A : A_SPOT, mix(AARAV, a), { hidden: n === 14 });

  // ---------------- Meera ----------------
  let m: F, mp: V3 = M_SPOT;
  switch (n) {
    case 1: case 2: m = { ...face('sing', { mouth: 'line', look: 0.4 }), armL: 0.3, armR: 2.6, bendR: 15 }; mp = M_LINE; break;
    case 3: { // pegging her dupatta, then the voice reaches her
      const pin = 2.55 + 0.08 * Math.sin(Math.min(t, T.turn) * 2.2);
      m = beats(t, [[0, 'sing', { mouth: 'line', look: 0.5, eyes: 'half', headDY: -4 }], [T.turn, 'alarm', { look: -0.7 }], [T.turn + 0.55, 'smirk']]);
      Object.assign(m, { armL: 0.3, armR: t < T.turn + 0.2 ? pin : lerp(pin, 0.35, ease((t - T.turn - 0.2) / 0.25)), bendR: 15 }); mp = M_LINE; break;
    }
    case 4: m = { ...beats(t, [[0, 'smirk'], [c0 + 1.05, 'shy']]), ...REST }; break;
    case 5: m = { ...face('shy'), ...REST }; break;
    case 6: m = { ...beats(t, [[0, 'roll'], [T.blush, 'blushing']]), armL: t > T.blush + 0.2 ? lerp(0.3, -0.95, ease((t - T.blush - 0.2) / 0.2)) : 0.3, bendL: 70, armR: 0.3 }; break;
    case 7: case 8: m = { ...beats(t, [[0, 'shy', { look: -0.6 }]]), ...REST }; break;
    case 9: { const k = act(t, T.catch1 + 0.28, 0.25, 0.15);
      m = { ...beats(t, [[0, 'alarm', { look: -0.7 }], [T.catch1 + 0.3, 'shock', { look: -0.5 }], [T.catch1 + 0.9, 'grin', { look: -0.3, blush: true }]]), armL: lerp(0.3, 2.3, clamp(k)), bendL: 18, armR: 0.3 }; break; }
    case 10: m = { ...beats(t, [[0, 'reading'], [T.rack - 0.15, 'laugh'], [T.rack + 0.9, 'blushing', { look: -0.6 }]]), ...FRONT }; break;
    case 11: m = { ...face('reading', { mouth: 'smirk' }), ...FRONT }; break;
    case 12: { const w = act(t, T.throw2 + 0.55, 0.42, 0.14);
      m = { ...beats(t, [[0, 'reading', { mouth: 'smirk' }], [c0 + 1.0, 'aim']]), armL: 0.3, armR: t < c0 + 1.0 ? -0.62 : w < 0 ? lerp(0.9, 2.5, -w / 0.18) : lerp(2.5, 1.35, clamp(w)), bendR: t < c0 + 1.0 ? 58 : 25 };
      if (t > T.throw2 + 0.9) Object.assign(m, face('smirk', { look: -0.8 })); break; }
    case 13: case 14: case 15: m = { ...face('smirk', { look: -0.8 }), ...REST }; break;
    case 16: { // out of the stair door and across his terrace
      const k = clamp((t - (T.night + 0.55)) / 2.1);
      mp = [lerp(MUMTY.x + 0.55, NIGHT_M[0], ease(k)), 0, lerp(MUMTY.z, NIGHT_M[2], ease(k))];
      m = { ...face('shy', { look: 0.6 }), ...(k > 0 && k < 1 ? walk(t) : REST) }; break;
    }
    case 17: m = { ...beats(t, [[0, 'shy', { look: -0.6 }], [c0 + 1.9, 'blushing', { look: -0.6, eyes: 'dot' }]]), ...REST }; mp = NIGHT_M; break;
    case 18: m = { ...beats(t, [[0, 'blushing', { look: -0.5 }], [c0 + 0.95, 'dreamy']]), ...REST }; mp = NIGHT_M; break;
    case 19: m = { ...beats(t, [[0, 'wonder', { look: 0 }], [T.crane - 1.3, 'tender', { look: -0.4, blush: true }]]), ...REST }; mp = NIGHT_M; break;
    default: m = { ...face('dreamy', { look: -0.4 }), armL: 0.75, armR: 0.32 }; mp = NIGHT_M;
  }
  if (!night && n >= 16) mp = M_SPOT;
  add('meera', mp, mix(MEERA, m), { hidden: n === 14 || (n === 16 && t < T.night + 0.55) });
  return out.filter((x) => !x.hidden);
}
void cutOf;
