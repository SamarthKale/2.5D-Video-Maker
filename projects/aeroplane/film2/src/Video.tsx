import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Scene } from './Scene';
import { FPS } from './cues';

// No captions and no text: the song carries it. The preview render has the song baked in (public/song.wav);
// the upload render (--props='{"noAudio":true}') is silent, and the song is added in Instagram's music picker from 0:00.
export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const props = getInputProps() as { noAudio?: boolean };
  return (
    <AbsoluteFill style={{ backgroundColor: '#07050c' }}>
      <ThreeCanvas width={1080} height={1920} dpr={1} gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 2, 6] }} shadows>
        <Scene t={t} frame={frame} />
      </ThreeCanvas>
      {!props.noAudio && <Audio src={staticFile('song.wav')} />}
    </AbsoluteFill>
  );
};
