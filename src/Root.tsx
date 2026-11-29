import { DevInsideComputer } from './scenes/DevInsideComputer';
import { ArunStackOverflowLoop60 } from './scenes/ArunStackOverflowLoop60';
import { Episode01MaxLoop } from './scenes/Episode01MaxLoop';
import { Episode01Loop45 } from './scenes/Episode01Loop45';
import React from 'react';
import { Composition } from 'remotion';
import { Episode01Carbonyx } from './scenes/Episode01Carbonyx';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ArunStackOverflowLoop60"
        component={ArunStackOverflowLoop60}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DevInsideComputer"
        component={DevInsideComputer}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TenVerseEp01MaxLoop"
        component={Episode01MaxLoop}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TenVerseEp01Loop45"
        component={Episode01Loop45}
        durationInFrames={1350}
        fps={30}
        width={1080}
        height={1920}
      />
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
