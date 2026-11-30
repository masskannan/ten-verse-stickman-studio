import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../../theme/carbonyxTheme';
import { SEAM_30S } from '../../lore/continuity_lock';
import { StickmanCinemaRig } from '../../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../../components/CarbonyxCity3D';

const { colors, ease } = carbonyxTheme;

export const Shot10Pickup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const pickedUp = frame >= Math.round(1.2 * fps);
  const scalePush = interpolate(frame, [0, 3 * fps], [1.0, 1.08], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame + 1140} />
      <AbsoluteFill style={{ transform: `scale(${scalePush})`, transformOrigin: '50% 75%' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <LivingCarbonyxStreet floatX={0} floatY={0} frame={frame + 1140} width={width} height={height} />
          {!pickedUp && (
            <g>
              <circle cx={584} cy={1538} r={18} fill={colors.amber} opacity={0.35} />
              <circle cx={584} cy={1538} r={8} fill="#FEF3C7" />
            </g>
          )}
          <StickmanCinemaRig x={540} y={SEAM_30S.floorY} scale={1.55} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="center" pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={0.2} scarfAngleDeg={110} holdingEmber={pickedUp} frame={frame + 1140} />
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame + 1140} />
    </AbsoluteFill>
  );
};
