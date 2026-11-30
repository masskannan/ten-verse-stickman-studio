import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../../theme/carbonyxTheme';
import { Pose } from '../../lore/continuity_lock';
import { StickmanCinemaRig } from '../../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../../components/CarbonyxCity3D';

const { colors, ease } = carbonyxTheme;

export const Shot11SonicFlight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const total = 10 * fps;

  const flightPose: Pose = { torsoLean: 12, hipY: -88, lShoulder: -35, lElbow: -15, rShoulder: 155, rElbow: -8, lHip: -12, lKnee: 18, rHip: 14, rKnee: 12 };
  const scrollY = interpolate(frame, [0, total], [0, 3600], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroY = interpolate(frame, [0, fps], [1480, 960], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <SvgCinemaDefs />
        <LivingCarbonyxStreet floatX={0} floatY={0} frame={frame} width={width} height={height} scrollY={scrollY} />
        {Array.from({ length: 18 }).map((_, idx) => {
          const lx = (idx * 67 + 25) % 1080;
          const ly = ((idx * 180 + frame * 55) % 2100) - 200;
          return <line key={idx} x1={lx} y1={ly} x2={lx} y2={ly + 190} stroke={colors.heroCyan} strokeWidth={3} opacity={0.32} />;
        })}
        {[5, 4, 3, 2, 1].map((g) => (
          <StickmanCinemaRig key={g} x={540} y={heroY + g * 72} scale={1.26} squashX={0.86} squashY={1.18} color={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="up" pose={flightPose} scarf={true} scarfWhip={0.85} scarfAngleDeg={90} opacity={0.22 / g} frame={frame - g * 2} />
        ))}
        <StickmanCinemaRig x={540} y={heroY} scale={1.32} squashX={0.86} squashY={1.18} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="up" pose={flightPose} scarf={true} scarfWhip={0.95} scarfAngleDeg={90} holdingEmber={true} frame={frame} />
      </svg>
      <CinemaOverlays frame={frame} />
    </AbsoluteFill>
  );
};
