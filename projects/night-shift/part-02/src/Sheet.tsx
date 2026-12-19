// cast check: npx remotion still src/Sheet.tsx Cast out/cast.png
import React, { useEffect, useRef } from 'react';
import { Composition, registerRoot } from 'remotion';
import { drawChar, setLook, CharSpec, OX, OY, CW, CH } from './draw';
import { AARAV, MEERA, ZOMBIE, INFECTED } from './chars';
const L: CharSpec[] = [
  { ...AARAV, eyes: 'dot', mouth: 'squiggle', brow: -0.5 },
  { ...MEERA, eyes: 'arc', mouth: 'open', brow: -0.3, tearDrops: 1, bite: true, armR: 2.3, bendR: 40 },
  { ...ZOMBIE, eyes: 'ring', mouth: 'teeth', brow: 0.5 },
  { ...AARAV, eyes: 'shut', mouth: 'squiggle', brow: -0.6, tearDrops: 1 },
  { ...ZOMBIE, eyes: 'ring', mouth: 'o', brow: -0.6, bodyY: 60 },
  INFECTED[0],
];
const S: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current!.getContext('2d')!; g.fillStyle = '#8FA3B5'; g.fillRect(0, 0, CW * 3, CH * 2);
    setLook('locked'); L.forEach((s, i) => { g.save(); g.translate((i % 3) * CW + OX, Math.floor(i / 3) * CH + OY); drawChar(g, s); g.restore(); }); }, []);
  return <canvas ref={ref} width={CW * 3} height={CH * 2} />;
};
registerRoot(() => <Composition id="Cast" component={S} durationInFrames={1} fps={30} width={CW * 3} height={CH * 2} />);
