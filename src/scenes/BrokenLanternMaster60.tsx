import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import timelineData from '../lore/ep_timeline.json';
import { computeShotOffsets } from '../lib/timelineUtils';
import { BrokenLanternPart1_30s } from './BrokenLanternPart1_30s';
import { Shot09ComboFight } from './shots/Shot09ComboFight';
import { Shot10Pickup } from './shots/Shot10Pickup';
import { Shot11SonicFlight } from './shots/Shot11SonicFlight';
import { Shot12RiftLoop } from './shots/Shot12RiftLoop';

export const BrokenLanternMaster60: React.FC = () => {
  const { fps } = useVideoConfig();
  const computed = computeShotOffsets(timelineData.shots, fps);
  const byId = Object.fromEntries(computed.map((s) => [s.id, s]));

  const part1Dur = byId['shot_09_fight'].fromFrame;
  const s9 = byId['shot_09_fight'];
  const s10 = byId['shot_10_pickup'];
  const s11 = byId['shot_11_flight'];
  const s12 = byId['shot_12_rift'];

  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/broken_lantern_sfx.wav')} />
      <Sequence from={0} durationInFrames={part1Dur}>
        <BrokenLanternPart1_30s />
      </Sequence>
      <Sequence from={s9.fromFrame} durationInFrames={s9.durationInFrames}>
        <Shot09ComboFight />
      </Sequence>
      <Sequence from={s10.fromFrame} durationInFrames={s10.durationInFrames}>
        <Shot10Pickup />
      </Sequence>
      <Sequence from={s11.fromFrame} durationInFrames={s11.durationInFrames}>
        <Shot11SonicFlight />
      </Sequence>
      <Sequence from={s12.fromFrame} durationInFrames={s12.durationInFrames}>
        <Shot12RiftLoop />
      </Sequence>
    </AbsoluteFill>
  );
};
