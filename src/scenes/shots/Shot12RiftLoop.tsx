import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../../theme/carbonyxTheme';
import { Pose } from '../../lore/continuity_lock';
import { StickmanCinemaRig } from '../../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, CinemaOverlays } from '../../components/CarbonyxCity3D';

const { colors, ease, spring: springCfg } = carbonyxTheme;

export const Shot12RiftLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const total = 8 * fps;

  const idleFloatPose: Pose = { torsoLean: 4, hipY: -88, lShoulder: 12, lElbow: -20, rShoulder: -14, rElbow: -24, lHip: -10, lKnee: 16, rHip: 12, rKnee: 14 };
  const riftSpring = spring({ frame, fps, config: springCfg.smooth });
  const riftPushScale = interpolate(frame, [0, total], [1.0, 1.08], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const riftPulse = 0.85 + 0.15 * Math.sin(frame * 0.12);
  const sparkLaunchF = Math.round(4.6 * fps);
  const loopSparkY = interpolate(frame, [sparkLaunchF, total], [1220, -40], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endFade = interpolate(frame, [total - 15, total], [1, 0.25], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame + 1560} />
      <AbsoluteFill style={{ transform: `translate(0px, 0px) scale(${riftPushScale})`, transformOrigin: '50% 45%', opacity: endFade }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <g opacity={riftSpring}>
            <polygon points="540,360 690,560 630,860 540,970 450,860 390,560" fill="#05070D" stroke={colors.threatRed} strokeWidth={6} opacity={0.94} />
            <ellipse cx={540} cy={665} rx={295 * riftPulse} ry={345 * riftPulse} fill="none" stroke={colors.heroCyan} strokeWidth={5} opacity={0.35} strokeDasharray="28 14" />
            <ellipse cx={485} cy={645} rx={36 * riftPulse} ry={13} fill={colors.threatRed} opacity={0.95} />
            <ellipse cx={595} cy={645} rx={36 * riftPulse} ry={13} fill={colors.threatRed} opacity={0.95} />
            {frame > sparkLaunchF && <circle cx={540} cy={loopSparkY} r={12} fill={colors.heroCyan} />}
            <StickmanCinemaRig x={540} y={1420} scale={1.4} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="up" pose={idleFloatPose} scarf={true} scarfWhip={0.25} scarfAngleDeg={105} holdingEmber={frame <= sparkLaunchF} frame={frame + 1560} />
            <text x={540} y={1540} textAnchor="middle" fill={colors.civilian} fontSize={26} letterSpacing={5} fontFamily="monospace">@tech_with_kanna • THE 10-VERSE</text>
          </g>
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame + 1560} />
    </AbsoluteFill>
  );
};
