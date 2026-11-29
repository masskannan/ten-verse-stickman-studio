import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { ValveLoopMime } from './ValveLoopMime';

export const Episode01Carbonyx: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#121720' }}>
      <ValveLoopMime />
      <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
    </AbsoluteFill>
  );
};
