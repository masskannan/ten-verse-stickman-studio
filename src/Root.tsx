import React from 'react';
import { Composition } from 'remotion';
import { Episode01Carbonyx } from './scenes/Episode01Carbonyx';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TenVerseEp01Reels"
        component={Episode01Carbonyx}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TenVerseEp01YouTube"
        component={Episode01Carbonyx}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
