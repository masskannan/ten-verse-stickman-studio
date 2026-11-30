import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import episodeData from '../lore/universal_episode.json';
import { BoneStickman, BonePose, EyeMode, ScarfMood, ActorVariant } from '../components/BoneStickman';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { ease } = carbonyxTheme;

interface ActorSpec {
  variant?: ActorVariant;
  fromX?: number;
  fromY?: number;
  x: number;
  y: number;
  pose: BonePose;
  eye: EyeMode;
  scarf?: ScarfMood;
  flipX?: boolean;
  ball?: boolean;
}

const ShotRenderer: React.FC<{ durFrames: number; camZoom: number; hero: ActorSpec; other: ActorSpec }> = ({ durFrames, camZoom, hero, other }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const zoom = interpolate(frame, [0, durFrames], [camZoom * 0.94, camZoom], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hx = interpolate(frame, [0, durFrames], [hero.fromX ?? hero.x, hero.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hy = interpolate(frame, [0, durFrames], [hero.fromY ?? hero.y, hero.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ox = interpolate(frame, [0, durFrames], [other.fromX ?? other.x, other.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const oy = interpolate(frame, [0, durFrames], [other.fromY ?? other.y, other.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scrollY = hy < 1100 ? interpolate(frame, [0, durFrames], [0, 2600], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <BgMesh frame={frame} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 72%' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <LivingCarbonyxStreet floatX={0} floatY={0} frame={frame} width={width} height={height} scrollY={scrollY} />
          <BoneStickman
            x={ox}
            y={oy}
            scale={1.35}
            variant={other.variant || 'void00'}
            pose={other.pose}
            eyeMode={other.eye}
            warriorSuit={false}
            flipX={Boolean(other.flipX)}
            holdingBall={Boolean(other.ball)}
          />
          <BoneStickman
            x={hx}
            y={hy}
            scale={1.35}
            variant="hero05"
            pose={hero.pose}
            eyeMode={hero.eye}
            warriorSuit={false}
            scarfMood={hero.scarf || 'flow'}
            flipX={Boolean(hero.flipX)}
            holdingBall={Boolean(hero.ball)}
          />
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame} />
    </AbsoluteFill>
  );
};

export const UniversalEpisode60: React.FC = () => {
  const { fps } = useVideoConfig();
  let cursor = 0;

  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/broken_lantern_sfx.wav')} />
      {episodeData.shots.map((shot) => {
        const dur = Math.max(15, Math.round(shot.durSec * fps));
        const from = cursor;
        cursor += dur;
        return (
          <Sequence key={shot.id} from={from} durationInFrames={dur}>
            <ShotRenderer
              durFrames={dur}
              camZoom={shot.camZoom}
              hero={shot.hero as ActorSpec}
              other={shot.other as ActorSpec}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
