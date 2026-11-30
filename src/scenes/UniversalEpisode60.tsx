import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import episodeData from '../lore/universal_episode.json';
import { BoneStickman, BonePose, EyeMode, ScarfMood, ActorVariant } from '../components/BoneStickman';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { ease } = carbonyxTheme;

interface ActorSpec {
  variant?: ActorVariant;
  x: number;
  y: number;
  pose: BonePose;
  eye: EyeMode;
  scarf?: ScarfMood;
  flipX?: boolean;
  ball?: boolean;
}

const ShotRenderer: React.FC<{ camZoom: number; hero: ActorSpec; other: ActorSpec }> = ({ camZoom, hero, other }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const zoom = interpolate(frame, [0, 30], [camZoom * 0.96, camZoom], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <BgMesh frame={frame} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 72%' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <LivingCarbonyxStreet floatX={0} floatY={0} frame={frame} width={width} height={height} />
          <BoneStickman
            x={other.x}
            y={other.y}
            scale={1.35}
            variant={other.variant || 'void00'}
            pose={other.pose}
            eyeMode={other.eye}
            warriorSuit={false}
            flipX={Boolean(other.flipX)}
            holdingBall={Boolean(other.ball)}
          />
          <BoneStickman
            x={hero.x}
            y={hero.y}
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
