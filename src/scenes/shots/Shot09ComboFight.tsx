import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../../theme/carbonyxTheme';
import { SEAM_30S, Pose } from '../../lore/continuity_lock';
import { StickmanCinemaRig } from '../../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../../components/CarbonyxCity3D';

const { colors, ease, spring: springCfg } = carbonyxTheme;

export const Shot09ComboFight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const hit1F = Math.round(0.9 * fps);
  const hit2F = Math.round(2.1 * fps);
  const hit3F = Math.round(4.0 * fps);

  const inHitstop = (frame >= hit1F && frame <= hit1F + 3) || (frame >= hit2F && frame <= hit2F + 3) || (frame >= hit3F && frame <= hit3F + 4);
  const animF = inHitstop ? (frame <= hit1F + 3 ? hit1F : frame <= hit2F + 3 ? hit2F : hit3F) : frame;

  const traumaX = inHitstop ? Math.sin(frame * 3.7) * 16 : 0;
  const traumaY = inHitstop ? Math.cos(frame * 4.3) * 12 : 0;
  const fightTilt = interpolate(animF, [0, hit1F, hit2F, hit3F, hit3F + 30], [0, -2.6, 2.8, -1.8, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = interpolate(animF, [0, hit2F + 10, hit3F, hit3F + 40], [1.18, 1.42, 1.32, 1.0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const punchPose: Pose = { torsoLean: 34, hipY: -80, lShoulder: -65, lElbow: -20, rShoulder: 95, rElbow: -4, lHip: -38, lKnee: 32, rHip: 42, rKnee: 24 };
  const kneePose: Pose = { torsoLean: 24, hipY: -96, lShoulder: -50, lElbow: -35, rShoulder: 58, rElbow: -25, lHip: -20, lKnee: 45, rHip: 95, rKnee: 85 };
  const headSnapPose: Pose = { torsoLean: -24, hipY: -86, lShoulder: -45, lElbow: -40, rShoulder: -25, rElbow: -35, lHip: -16, lKnee: 32, rHip: 26, rKnee: 36 };
  const airbornePose: Pose = { torsoLean: -46, hipY: -96, lShoulder: -75, lElbow: -30, rShoulder: -60, rElbow: -40, lHip: 30, lKnee: 55, rHip: 55, rKnee: 45 };

  const heroX = interpolate(animF, [0, hit1F, hit2F, hit3F], [SEAM_30S.heroX, 555, 610, 560], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroY = animF >= hit2F - 6 && animF <= hit2F + 16 ? SEAM_30S.floorY - 55 : SEAM_30S.floorY;
  const threatX = interpolate(animF, [0, hit1F, hit1F + 14, hit2F, hit2F + 16, hit3F, hit3F + 95], [SEAM_30S.threatX, SEAM_30S.threatX, 725, 725, 765, 765, 1360], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const threatY = animF >= hit2F && animF <= hit2F + 20 ? SEAM_30S.floorY - 65 : SEAM_30S.floorY;

  const heroPose = animF >= hit1F - 5 && animF <= hit1F + 12 ? punchPose : animF >= hit2F - 5 && animF <= hit2F + 14 ? kneePose : SEAM_30S.heroCrouchPose;
  const threatPose = animF >= hit2F ? airbornePose : animF >= hit1F ? headSnapPose : SEAM_30S.threatStaggerPose;

  const shockSpring = spring({ frame: animF - hit3F, fps, config: springCfg.snappy });
  const shockR = interpolate(shockSpring, [0, 1], [15, 860], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shockOp = interpolate(animF, [hit3F, hit3F + 75], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame} />
      <AbsoluteFill style={{ transform: `translate(${traumaX}px, ${traumaY}px) rotate(${fightTilt}deg) scale(${1.04 * zoom})`, transformOrigin: '54% 72%' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <LivingCarbonyxStreet floatX={0} floatY={0} frame={animF} width={width} height={height} />
          <StickmanCinemaRig x={threatX} y={threatY} scale={SEAM_30S.threatScale} squashX={inHitstop ? 0.85 : 1} squashY={inHitstop ? 1.15 : 1} color={colors.threatRed} isThreat={true} eyeColor="#FFFFFF" eyeDir="left" pose={threatPose} frame={animF} />
          <StickmanCinemaRig x={heroX} y={heroY} scale={SEAM_30S.heroScale} squashX={inHitstop ? 1.12 : 1} squashY={inHitstop ? 0.9 : 1} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="right" angryBrows={true} pose={heroPose} scarf={true} scarfWhip={0.75} scarfAngleDeg={180} frame={animF} />
          {inHitstop && <path d={`M ${(heroX + threatX) / 2 - 45} 1410 L ${(heroX + threatX) / 2 + 45} 1410 M ${(heroX + threatX) / 2} 1365 L ${(heroX + threatX) / 2} 1455`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" filter="url(#glowCyan)" />}
          {animF >= hit3F && (
            <>
              <ellipse cx={560} cy={1545} rx={shockR} ry={shockR * 0.24} fill="none" stroke={colors.heroCyan} strokeWidth={14} opacity={shockOp} filter="url(#glowCyan)" />
              <path d="M 560 1545 L 440 1575 M 560 1545 L 680 1580 M 560 1545 L 540 1605" stroke={colors.heroCyan} strokeWidth={4} opacity={shockOp} />
            </>
          )}
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame} rgbSplit={inHitstop} />
    </AbsoluteFill>
  );
};
