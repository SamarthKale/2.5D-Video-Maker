// Who stands where, with which face, at time t. One strong face per phrase, changed on its word; mouths move only on a heard line.
import { CharSpec, FEET, PX } from './draw';
import { AARAV, ZOMBIE } from './chars';
import { T, V3, SETX, STAIR, stairY, shotNo, clamp, lerp, cutOf, FPS } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; deck?: string };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  grin: { eyes: 'arc', mouth: 'grin', brow: -0.3, headRot: -0.14, headDY: -3, look: 0 },
  alarm: { eyes: 'ring', mouth: 'o', brow: -0.4, headRot: -0.1, headDY: -4, look: -0.6 },
  brave: { eyes: 'half', mouth: 'teeth', brow: 0.55, headRot: -0.18, headDY: 2, look: 0.6 },
  shock: { eyes: 'ring', mouth: 'open', brow: -0.7, headRot: 0.28, headDY: -6, look: -0.6 },
  worried: { eyes: 'dot', mouth: 'squiggle', brow: -0.5, headRot: 0.16, headDY: 4, look: -0.5 },
  defeated: { eyes: 'half', mouth: 'line', brow: -0.55, headRot: 0.26, headDY: 9, look: 0 },
  sob: { eyes: 'shut', mouth: 'squiggle', brow: -0.65, headRot: -0.2, headDY: 7, tearDrops: 1 },
  tender: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: 0.2, headDY: 3, look: -0.4 },
  sleepy: { eyes: 'half', mouth: 'line', brow: -0.3, headRot: -0.2, headDY: 6, look: 0 },
  asleep: { eyes: 'line', mouth: 'line', brow: -0.15, headRot: 0.3, headDY: 11, look: 0 },
  brokenLaugh: { eyes: 'arc', mouth: 'grin', brow: -0.55, headRot: 0.22, headDY: -5, tearDrops: 1 },
  lookWrist: { eyes: 'dot', mouth: 'line', brow: -0.5, headRot: 0.24, headDY: 6, look: 0.85 },
  crying: { eyes: 'dot', mouth: 'squiggle', brow: -0.7, headRot: -0.14, headDY: 2, look: 0, tearDrops: 1 },
  pleading: { eyes: 'dot', mouth: 'o', brow: -0.75, headRot: 0.2, headDY: 3, look: 0, tearDrops: 1 },
  snarl: { eyes: 'ring', mouth: 'teeth', brow: 0.6, headRot: -0.16, headDY: 4, look: 0.6 },
  blank: { eyes: 'ring', mouth: 'o', brow: -0.2, headRot: 0.24, headDY: 7, look: 0.4 },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const mix = (base: CharSpec, ...fs: F[]): CharSpec => Object.assign({}, base, ...fs) as CharSpec;
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);
// a talking mouth: a new shape every 2 frames, a closed one about every 5th
const talk = (t: number, a: number, b: number): F => {
  if (t < a || t > b) return {};
  const k = Math.floor(t * FPS / 2) % 5; return { mouth: (['o', 'open', 'o', 'line', 'open'] as const)[k] };
};

export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};

const SIT: F = { bodyY: 62, legBend: 34, armL: 0.55, armR: 0.55, bendL: 34, bendR: 34 };

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t), out: Actor[] = [];
  const add = (who: string, pos: V3, spec: CharSpec, extra: Partial<Actor> = {}) => out.push({ id: who + '_' + n, pos, facing: 1, spec, ...extra });
  const c0 = cutOf(n), c1 = cutOf(n + 1), u = clamp((t - c0) / (c1 - c0));
  const Z: V3 = [-0.82, 0, -1.9], DOORSPOT: V3 = [0.36, 0, 2.28];
  const KX = SETX.kitchen, BX = SETX.balcony, SR = SETX.street, SS = SETX.stairs;
  const run = (k = 14, a = 0.6): F => ({ legL: a * Math.sin(t * k), legR: -a * Math.sin(t * k), armL: 0.7 + 0.5 * Math.sin(t * k + 1), armR: 0.7 - 0.5 * Math.sin(t * k + 1) });
  switch (n) {
    case 1:
    case 2:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'tender', { headRot: 0.12, look: 0.5 }], [T.weird, 'grin', { headRot: 0.1 }]])));
      add('aarav', [-0.28, 0, -1.62], mix(AARAV, SIT, beats(t, [[0, 'grin', { look: -0.4 }], [T.weird, 'tender', { look: -0.5 }]])));
      break;
    case 3:
    case 4: {
      const burn = t > T.burned - 0.1;
      add('aarav', [KX + 0.05, 0, -1.2], mix(AARAV, beats(t, [[0, 'grin', { look: 0.5 }], [T.burned - 0.1, 'alarm', { look: 0.6 }]]),
        burn ? { armL: 2.6, armR: 2.6 } : { armR: 1.0 + 0.25 * Math.sin(t * 6), armL: 0.3 }));
      break;
    }
    case 8:
      add('aarav', DOORSPOT, mix(AARAV, SIT, beats(t, [[0, 'tender', { look: -0.3 }], [T.terrible - 0.3, 'grin']])));
      break;
    case 9:
      add('aarav', DOORSPOT, mix(AARAV, SIT, beats(t, [[0, 'brokenLaugh']])));
      break;
    case 10:
      add('aarav', [BX - 0.6, 0, 0.15], mix(AARAV, beats(t, [[0, 'tender', { look: 0.5 }], [T.left - 0.2, 'grin']]), { armR: 1.15 + 0.06 * Math.sin(t * 3), armL: 0.3 }));
      break;
    case 11:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'blank', { headRot: 0.1, look: -0.4 }], [T.left + 0.4, 'tender', { headRot: 0.16 }]])));
      add('aarav', [0.12, 0, -1.15], mix(AARAV, SIT, beats(t, [[0, 'tender', { look: -0.6 }]])));
      break;
    case 12:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'tender', { headRot: 0.3, headDY: 9, look: 0.3 }]])));
      break;
    case 13: {
      const pull = (k: number) => Math.max(0, Math.sin((t - c0) * 4.2 + k)) ** 3;
      add('zombie', [Z[0] + 0.12 * pull(0), 0, Z[2] + 0.16 * pull(0)], mix(ZOMBIE, SIT, beats(t, [[0, 'snarl', { headRot: -0.22 }], [T.hunger, 'snarl', { headRot: -0.3, headDY: 8 }]])));
      break;
    }
    case 14:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'blank', { headRot: 0.1 }], [T.recited, 'tender', { eyes: 'line', headRot: 0.14 }]])));
      break;
    case 15:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'sleepy', { headRot: 0.12 }], [T.until + 0.5, 'asleep', { headRot: 0.2 }]])));
      break;
    case 18:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'blank', { headRot: 0.1 }], [T.c41, 'shock', { headRot: 0.05 }], [T.c42, 'alarm', { headRot: -0.08 }]])));
      break;
    case 19: {
      const up = ease((t - (c0 + 0.45)) / 0.65);
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'sleepy', { headRot: 0.12 }]])));
      add('aarav', [-0.55, 0, 0.3], mix(AARAV, up < 0.5 ? { bodyY: 0, armL: 0.4, armR: 0.4 } : SIT,
        beats(t, [[0, 'asleep'], [c0 + 0.35, 'shock', { headRot: 0.1, look: -0.6 }]])), { roll: -1.5 * (1 - up), pivot: 0.12 + 0.88 * up });
      break;
    }
    case 20:
      add('aarav', [-0.55, 0, 0.3], mix(AARAV, SIT, beats(t, [[0, 'shock', { look: 0.5 }]])));
      break;
    case 21:
      add('aarav', [-0.55, 0, 0.3], mix(AARAV, SIT, beats(t, [[0, 'shock', { look: 0.6 }]]), { armR: 1.3 }));
      break;
    case 24: {
      const z = lerp(STAIR.ztop + 0.2, -1.4, u);
      add('aarav', [SS, stairY(z), z], mix(AARAV, beats(t, [[0, 'brave', { look: 0.3 }]]), run(13, 0.55)));
      break;
    }
    case 25:
      add('aarav', [SR + 0.1, 0, lerp(-1, -9.2, u)], mix(AARAV, beats(t, [[0, 'brave', { look: 0.4 }]]), run(14, 0.6)));
      break;
    case 26:
      add('aarav', [SR + 0.0, 0, lerp(-9.0, -15.0, u)], mix(AARAV, beats(t, [[0, 'brave', { look: 0.9 }]]), run(14, 0.6)));
      break;
    case 27:
      add('aarav', [SR + 0.0, 0, -18], mix(AARAV, beats(t, [[0, 'lookWrist']])));
      break;
    case 28:
      add('aarav', [SR - 0.1, 0, -4.6], mix(AARAV, beats(t, [[0, 'alarm', { look: -0.3 }], [T.others - 0.4, 'tender', { eyes: 'dot', look: 0 }]]), talk(t, T.sorry - 0.1, T.others + 0.9)));
      break;
    case 29:
      add('aarav', [SR, 0, -6], mix(AARAV, beats(t, [[0, 'brave', { look: 0.2 }]])));
      break;
    case 30:
      add('aarav', DOORSPOT, mix(AARAV, SIT, beats(t, [[0, 'worried', { look: 0.4 }], [T.opt2 + 1.2, 'defeated']])));
      break;
    case 31:
      add('aarav', [SR, 0, -6], mix(AARAV, beats(t, [[0, 'worried', { look: 0.3 }]])));
      break;
  }
  void act;
  return out;
}
