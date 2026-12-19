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
  const horde = (z0: number, speed: number, count: number) => {
    const X = [-1.55, 0.9, -0.45, 0.35, 1.0, -1.7, 0.1, -1.1], Z = [0, -0.7, -1.9, -2.6, -3.4, -4.1, -5.2, -6];
    for (let i = 0; i < count; i++) add('inf' + i, [SX + X[i], 0, z0 + Z[i] + (t - c0) * speed], mix(INFECTED[i % 5], walk(t, i * 1.7),
      { armL: i % 2 ? 1.5 : 0.4, armR: i % 2 ? 0.5 : 1.55, bendL: 8, bendR: 8, headRot: [0.28, -0.24, 0.18, -0.3, 0.2, -0.15, 0.25, -0.2][i], lean: i % 2 ? 0.1 : -0.1 }));
  };
  switch (n) {
    case 1:
      add('aarav', [0.42, 0, 2.3], mix(AARAV, SIT, beats(t, [[0, 'worried', { look: -0.2 }], [T.worst, 'crying', { look: -0.2 }]])));
      break;
    case 2: {
      horde(-8.6, 0.75, 8);
      add('meera', [SX - 0.5, 0, -1.55], mix(MEERA, beats(t, [[0, 'grin', { look: 0.6 }], [T.saw, 'alarm'], [T.coming, 'brave', { look: -0.5 }]])));
      add('aarav', [SX + 0.55, 0, -1.15], mix(AARAV, beats(t, [[0, 'grin', { look: -0.6, headRot: 0.16 }], [T.coming + 0.5, 'shock', { look: -0.4 }]])));
      break;
    }
    case 3: {
      horde(-5.6, 0.45, 6);
      const p = act(t, T.pushed, 0.32, 0.22), g = act(t, T.caught, 0.28, 0.14);
      add('grabber', [SX - 1.45 + 0.42 * Math.max(0, g), 0, -2.0], mix(INFECTED[2], { armR: lerp(0.9, 1.62, g), armL: 0.5, bendR: 6, lean: 0.14 * g, headRot: -0.2 }));
      add('meera', [SX - 0.3 + 0.28 * p, 0, -1.75], mix(MEERA, beats(t, [[0, 'brave'], [T.caught, 'shock', { look: -0.8 }]]),
        { armR: lerp(0.4, 1.6, p), bendR: 6, armL: lerp(0.3, 1.45, Math.max(0, g)), bendL: 8, lean: 0.12 * p }, t >= T.caught + 0.07 ? { bite: false } : {}));
      add('aarav', [SX + 0.42 + 0.38 * p, 0, -1.45], mix(AARAV, beats(t, [[0, 'worried', { look: -0.7 }], [T.pushed + 0.05, 'shock']]),
        { armL: lerp(0.3, 2.2, p), armR: lerp(0.3, 2.3, p), lean: 0.3 * Math.max(0, p) }), { roll: -0.2 * Math.max(0, p) });
      break;
    }
    case 4: {
      horde(-9.5, 0.25, 5);
      const up = act(t, T.bite - 0.2, 0.3, 0.22);
      add('meera', [SX - 0.1, 0, -1.8], mix(MEERA, { bite: true, armR: lerp(0.3, 2.25, up), bendR: lerp(20, 58, up), armL: 0.3 },
        beats(t, [[0, 'worried', { look: 0.4 }], [T.looked, 'lookWrist'], [T.laughed, 'brokenLaugh'], [T.told, 'brokenLaugh', { headRot: -0.16, headDY: -2 }], [T.toldEnd + 0.05, 'crying', { headRot: 0.18 }]]),
        talk(t, T.told, T.toldEnd)));
      break;
    }
    case 5: {
      const up = act(t, T.bullet, 0.35, 0.22), down = ease((t - T.couldnt) / 0.55), a = up * (1 - down);
      add('zombie', [-0.82, 0, -1.9], mix(ZOMBIE, SIT, beats(t, [[0, 'snarl'], [T.hour, 'blank'], [T.couldnt + 0.35, 'blank', { headRot: -0.22 }]])));
      add('aarav', [0.4, 0, -0.95], mix(AARAV, beats(t, [[0, 'worried'], [T.bullet, 'crying', { look: -0.6 }], [T.hour + 0.3, 'sob'], [T.couldnt, 'defeated', { tearDrops: 1 }]]),
        { armL: lerp(0.3, 1.62, a), bendL: lerp(20, 6, a), armR: 0.25 }));
      break;
    }
    case 6:
      add('zombie', [-0.98, 0, -1.72], mix(ZOMBIE, SIT, face('blank', { look: 0.7 })));
      add('aarav', [0.38, 0, 2.3], mix(AARAV, SIT, beats(t, [[0, 'defeated'], [T.sat, 'worried', { look: -0.4 }], [T.told2, 'tender'], [T.night, 'sleepy']])));
      break;
    case 7:
      add('aarav', [0.36, 0, 2.28], mix(AARAV, SIT, beats(t, [[0, 'sleepy'], [T.closed, 'sleepy', { eyes: 'half', headRot: 0.12, headDY: 9 }], [T.eyes, 'asleep']])));
      break;
    case 8:
      break;
    case 9:
      if (t > T.opened - 0.15) add('aarav', [0.35, 0, 3.1], mix(AARAV, beats(t, [[0, 'shock', { headRot: -0.14, look: 0 }], [T.standing, 'pleading'], [T.crying, 'sob']]),
        { armL: 0.2, armR: 0.2 }));
      break;
    case 10: {
      add('zombie', [-0.58, 0, -1.35], mix(ZOMBIE, SIT, beats(t, [[0, 'blank', { look: 0.7 }], [T.inside, 'shock', { headRot: -0.24, look: 0.7 }]])));
      add('aarav', [0.36, 0, 2.12], mix(AARAV, beats(t, [[0, 'sob'], [T.loved, 'crying'], [T.inside, 'pleading']]), { armL: 0.2, armR: 0.2 }));
      break;
    }
    case 11: {
      const k = act(t, c0 + 0.32, 0.25, 0.3), K = Math.max(0, k);
      add('aarav', [0.0, 0, -0.5], mix(AARAV, { bodyY: 66 * K, legBend: lerp(7, 36, K), armL: lerp(0.25, 0.75, K), armR: lerp(0.25, 0.75, K), bendL: 30, bendR: 30 },
        beats(t, [[0, 'crying'], [T.name, 'pleading'], [T.its, 'crying', { headRot: 0.2, look: 0, brow: -0.8 }], [T.end + 0.08, 'tender', { tearDrops: 1, look: 0, headRot: 0.18 }]]),
        talk(t, T.name, T.name + 0.55), talk(t, T.baby, T.baby + 0.45), talk(t, T.its, T.end)));
      break;
    }
  }
  return out;
}
