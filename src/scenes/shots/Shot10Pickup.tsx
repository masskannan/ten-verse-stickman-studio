import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../../theme/carbonyxTheme';
import { SEAM_30S, Pose } from '../../lore/continuity_lock';
import { StickmanCinemaRig } from '../../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../../components/CarbonyxCity3D';

const { colors, ease } = carbonyxTheme;

export const Shot10Pickup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const total = 3 * fps; // 90 frames
  const pickF = Math.round(1.1 * fps); // 33
  const coilF = Math.round(2.3 * fps); // 69: Flight Anticipation Squat

  const pickedUp = frame >= pickF;
  const standPose: Pose = { torsoLean: 6, hipY: -88, lShoulder: 18, lElbow: -24, rShoulder: 135, rElbow: -12, lHip: -14, lKnee: 16, rHip: 14, rKnee: 16 };
  const crouchDrop = interpolate(frame, [0, pickF, coilF, total], [0, 1, 0, 0.9], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const squashX = frame >= coilF ? interpolate(frame, [coilF, total], [1, 1.16], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  const squashY = frame >= coilF ? interpolate(frame, [coilF, total], [1, 0.84], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  const scalePush = interpolate(frame, [0, total], [1.06, 1.25], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame + 1050} />
      <AbsoluteFill style={{ transform: `scale(${scalePush})`, transformOrigin: '50% 75%' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <LivingCarbonyxStreet floatX={0} floatY={0} frame={frame + 1050} width={width} height={height} />
          {!pickedUp && (
            <g>
              <circle cx={584} cy={1538} r={18} fill={colors.amber} opacity={0.35} />
              <circle cx={584} cy={1538} r={8} fill="#FEF3C7" />
            </g>
          )}
          <StickmanCinemaRig
            x={540}
            y={SEAM_30S.floorY}
            scale={1.48}
            squashX={squashX}
            squashY={squashY}
            color={colors.ink}
            rimColor={colors.heroCyan}
            eyeColor={colors.heroCyan}
            eyeDir={frame >= coilF ? 'up' : 'center'}
            pose={crouchDrop > 0.45 ? SEAM_30S.heroCrouchPose : standPose}
            scarf={true}
            scarfWhip={0.25}
            scarfAngleDeg={110}
            holdingEmber={pickedUp}
            frame={frame + 1050}
          />
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame + 1050} />
    </AbsoluteFill>
  );
};
