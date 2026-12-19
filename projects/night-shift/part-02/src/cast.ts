// Who stands where, with which face, at time t. One strong face per phrase, changed on its word; mouths move only on a heard line.
import { CharSpec, FEET, PX } from './draw';
import { AARAV, MEERA, ZOMBIE, INFECTED } from './chars';
import { T, V3, SX, shotNo, clamp, lerp, cutOf, FPS } from './cues';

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
const walk = (t: number, ph: number): F => ({ legL: 0.3 * Math.sin(t * 5.2 + ph), legR: -0.3 * Math.sin(t * 5.2 + ph) });

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t), out: Actor[] = [];
  const add = (who: string, pos: V3, spec: CharSpec, extra: Partial<Actor> = {}) => out.push({ id: who + '_' + n, pos, facing: 1, spec, ...extra });
  const c0 = cutOf(n);
  const Z: V3 = [-0.82, 0, -1.9], DOORSPOT: V3 = [0.36, 0, 2.28];
  switch (n) {
    case 1:
    case 2: {
      const up = ease((t - (T.sunrise - 0.25)) / 0.55);               // he sits up as the sun comes in
      const lyingRoll = n === 1 ? -1.5 : -1.5 * (1 - up);
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'snarl'], [T.girl, 'snarl', { headRot: -0.26 }]])));
      add('aarav', [-0.55, 0, 0.3], mix(AARAV, n === 1 || up < 0.5 ? { bodyY: 0, armL: 0.4, armR: 0.4 } : SIT,
        beats(t, [[0, 'asleep'], [T.days - 0.15, 'shock', { headRot: 0.1, look: -0.6 }], [T.sunrise + 0.3, 'alarm', { look: -0.5 }]])),
        { roll: lyingRoll, pivot: 0.12 + 0.88 * (n === 2 ? up : 0) });
      break;
    }
    case 3: {
      const tug = act(t, T.snarled, 0.3, 0.18);
      add('zombie', [Z[0] + 0.07 * Math.max(0, tug), 0, Z[2] + 0.12 * Math.max(0, tug)], mix(ZOMBIE, SIT, beats(t, [[0, 'snarl', { headRot: -0.2 }], [T.snarled, 'snarl', { headRot: -0.3, headDY: 8 }]])));
      break;
    }
    case 4:
    case 5:
    case 11:
    case 12:
      break;
    case 6:
      add('aarav', DOORSPOT, mix(AARAV, SIT, beats(t, [[0, 'worried', { look: -0.4 }], [T.memo + 0.3, 'tender', { look: -0.3 }], [T.dream, 'worried', { look: 0 }], [T.ends, 'defeated']])));
      break;
    case 7:
      add('aarav', DOORSPOT, mix(AARAV, SIT, beats(t, [[0, 'sleepy'], [T.napped - 0.1, 'asleep']])));
      break;
    case 8: {
      const pull = (k: number) => Math.max(0, Math.sin((t - c0) * 4.2 + k)) ** 3;
      add('zombie', [Z[0] + 0.14 * pull(0), 0, Z[2] + 0.18 * pull(0)], mix(ZOMBIE, SIT, beats(t, [[0, 'snarl', { headRot: -0.22 }], [T.stay - 0.3, 'blank', { headRot: 0.2 }]])));
      break;
    }
    case 9:
      break;
    case 10:
      add('zombie', Z, mix(ZOMBIE, SIT, beats(t, [[0, 'crying', { look: -0.2, headRot: 0.12 }], [T.rotting, 'sob', { tearDrops: 1, headRot: 0.2 }], [T.please, 'pleading', { tearDrops: 1, headRot: 0.16 }]])));
      break;
  }
  return out;
}
