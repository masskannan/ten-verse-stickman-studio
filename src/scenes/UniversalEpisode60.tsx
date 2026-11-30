import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import episodeData from '../lore/universal_episode.json';
import { BoneStickman, BonePose, EyeMode, ScarfMood, ActorVariant } from '../components/BoneStickman';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { colors, ease } = carbonyxTheme;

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

const ShotRenderer: React.FC<{
  globalOffset: number; durFrames: number; camZoom: number; hero: ActorSpec; other: ActorSpec;
}> = ({ globalOffset, durFrames, camZoom, hero, other }) => {
  const localFrame = useCurrentFrame();
  const globalFrame = globalOffset + localFrame; // FIX #44, #59: Rain & lights never reset per shot!
  const { width, height } = useVideoConfig();

  const zoom = interpolate(localFrame, [0, durFrames], [camZoom * 0.94, camZoom], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hx = interpolate(localFrame, [0, durFrames], [hero.fromX ?? hero.x, hero.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hy = interpolate(localFrame, [0, durFrames], [hero.fromY ?? hero.y, hero.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ox = interpolate(localFrame, [0, durFrames], [other.fromX ?? other.x, other.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const oy = interpolate(localFrame, [0, durFrames], [other.fromY ?? other.y, other.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // FIX #131: Dynamic midpoint camera focus
  const focusX = Math.max(20, Math.min(80, ((hx + ox) / 2 / width) * 100));
  // FIX #137: Continuous modulo-free downward scroll during flight
  const isFlying = hy < 1150;
  const scrollY = isFlying ? (localFrame * 32) % 1460 : 0;

  // FIX #46: Subtle breath-like camera float
  const floatX = Math.sin(globalFrame * 0.043) * 4;
  const floatY = Math.cos(globalFrame * 0.039) * 3.5;

  return (
    <AbsoluteFill style={{ transform: `translate(${floatX}px, ${floatY}px) scale(${zoom})`, transformOrigin: `${focusX}% 72%` }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <SvgCinemaDefs />
        <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={globalFrame} width={width} height={height} scrollY={scrollY} />
        {/* FIX #53: Vertical Speed Lines during Sonic Flight */}
        {isFlying && Array.from({ length: 16 }).map((_, idx) => {
          const lx = (idx * 69 + 25) % 1080;
          const ly = ((idx * 180 + globalFrame * 56) % 2100) - 200;
          return <line key={idx} x1={lx} y1={ly} x2={lx} y2={ly + 180} stroke={colors.heroCyan} strokeWidth={3} opacity={0.32} />;
        })}
        <BoneStickman
          x={ox} y={oy} scale={1.35}
          variant={other.variant || 'void00'} pose={other.pose} eyeMode={other.eye}
          warriorSuit={false} flipX={Boolean(other.flipX)} holdingBall={Boolean(other.ball)}
        />
        <BoneStickman
          x={hx} y={hy} scale={1.35}
          variant="hero05" pose={hero.pose} eyeMode={hero.eye}
          warriorSuit={false} scarfMood={hero.scarf || 'flow'} flipX={Boolean(hero.flipX)} holdingBall={Boolean(hero.ball)}
        />
      </svg>
    </AbsoluteFill>
  );
};

export const UniversalEpisode60: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const rawTotal = episodeData.shots.reduce((acc, s) => acc + Math.max(0.5, s.durSec), 0) || 1;
  let cursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <Audio src={staticFile('audio/broken_lantern_sfx.wav')} />
      {/* FIX #102: Mount BgMesh ONCE at Root level */}
      <BgMesh frame={globalFrame} />

      {episodeData.shots.map((shot, idx) => {
        const isLast = idx === episodeData.shots.length - 1;
        const dur = isLast
          ? Math.max(15, durationInFrames - cursor)
          : Math.max(15, Math.round((shot.durSec / rawTotal) * durationInFrames));
        const from = cursor;
        cursor += dur;
        return (
          <Sequence key={shot.id} from={from} durationInFrames={dur}>
            <ShotRenderer
              globalOffset={from} durFrames={dur}
              camZoom={shot.camZoom} hero={shot.hero as ActorSpec} other={shot.other as ActorSpec}
            />
          </Sequence>
        );
      })}

      {/* FIX #91, #142, #143: 9:16 Safe-Zone Hook (0..2.5s) & Outro Handle (55..60s) */}
      {globalFrame < 75 && (
        <div style={{ position: 'absolute', top: 340, width, textAlign: 'center', color: '#F4F4F5', fontSize: 42, fontWeight: 800, letterSpacing: 6, fontFamily: 'sans-serif' }}>
          DIM-01 · CARBONYX
        </div>
      )}
      {globalFrame > durationInFrames - 150 && (
        <div style={{ position: 'absolute', top: 1520, width, textAlign: 'center', color: colors.amber, fontSize: 28, fontWeight: 800, letterSpacing: 4, fontFamily: 'monospace' }}>
          EP.02? · @tech_with_kanna
        </div>
      )}

      {/* FIX #102: Mount CinemaOverlays ONCE at Root level */}
      <CinemaOverlays frame={globalFrame} />
    </AbsoluteFill>
  );
};
