import { ReelAssembler } from './scenes/ReelAssembler';
import reelManifest from './lore/reel_manifest.json';
import { DevInsideComputer } from './scenes/DevInsideComputer';
import { ArunStackOverflowLoop60 } from './scenes/ArunStackOverflowLoop60';
import { Episode01MaxLoop } from './scenes/Episode01MaxLoop';
import { Episode01Loop45 } from './scenes/Episode01Loop45';
import React from 'react';
import { Composition } from 'remotion';
import { Episode01Carbonyx } from './scenes/Episode01Carbonyx';
import { NewtonAppleLoop } from './scenes/NewtonAppleLoop';
import { CoffeeLoop15 } from './scenes/CoffeeLoop15';
import { CarbonyxShortfilm60 } from './scenes/CarbonyxShortfilm60';
import { BrokenLantern60 } from './scenes/BrokenLantern60';
import { BrokenLanternPart1_30s } from './scenes/BrokenLanternPart1_30s';
import { BrokenLanternPart2_30s } from './scenes/BrokenLanternPart2_30s';
import { SingleShotPreview } from './scenes/SingleShotPreview';
import { BrokenLanternMaster60 } from './scenes/BrokenLanternMaster60';
import { UniversalEpisode60 } from './scenes/UniversalEpisode60';

const reelFrames = Math.max(30, Math.round(reelManifest.clips.reduce((a, c) => a + c.durationSec, 0) * reelManifest.fps));

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ReelAssembler"
        component={ReelAssembler}
        durationInFrames={reelFrames}
        fps={reelManifest.fps}
        width={reelManifest.width}
        height={reelManifest.height}
      />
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
          <Composition
        id="NewtonAppleLoop"
        component={NewtonAppleLoop}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CoffeeLoop15"
        component={CoffeeLoop15}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition id="CarbonyxShortfilm60" component={CarbonyxShortfilm60} durationInFrames={1800} fps={30} width={1080} height={1920} />
          <Composition id="BrokenLantern60" component={BrokenLantern60} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="BrokenLanternPart1" component={BrokenLanternPart1_30s} durationInFrames={900} fps={30} width={1080} height={1920} />
      <Composition id="BrokenLanternPart2" component={BrokenLanternPart2_30s} durationInFrames={900} fps={30} width={1080} height={1920} />
          <Composition id="SingleShotPreview" component={SingleShotPreview} durationInFrames={240} fps={30} width={1080} height={1920} defaultProps={{ shotId: "shot_09_fight" }} />
          <Composition id="BrokenLanternMaster60" component={BrokenLanternMaster60} durationInFrames={1800} fps={30} width={1080} height={1920} />
          <Composition id="UniversalEpisode60" component={UniversalEpisode60} durationInFrames={1800} fps={30} width={1080} height={1920} />
    </>
  );
};
