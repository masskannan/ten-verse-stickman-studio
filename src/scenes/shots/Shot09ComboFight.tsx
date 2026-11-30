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

  // 10s (300 frames) — 0 Dead Air!
  const hit1F = Math.round(0.8 * fps);  // 24: Light Scarf/Jab Hit
  const parryF = Math.round(1.6 * fps); // 48: Threat Counter Parry Spark
  const hit2F = Math.round(2.3 * fps);  // 69: Heavy Flying Knee (Airborne)
  const holdStart = Math.round(3.5 * fps); // 105: 10f Pre-Impact Still Hold
  const hit3F = Math.round(4.0 * fps);  // 120: Special Ground-Slam Shockwave

  const inHitstop =
    (frame >= hit1F && frame <= hit1F + 3) ||
    (frame >= hit2F && frame <= hit2F + 3) ||
    (frame >= hit3F && frame <= hit3F + 4);
  const inHold = frame >= holdStart && frame <= holdStart + 10;
  const inImpactFlash = frame === hit1F || frame === hit2F || frame === hit3F;

  const animF = inHitstop ? (frame <= hit1F + 3 ? hit1F : frame <= hit2F + 3 ? hit2F : hit3F) : frame;

  const traumaX = inHitstop ? Math.sin(frame * 3.7) * 16 : 0;
  const traumaY = inHitstop ? Math.cos(frame * 4.3) * 12 : 0;
  const fightTilt = inHold ? 0 : interpolate(animF, [0, hit1F, hit2F, hit3F, hit3F + 35], [0, -2.8, 3.0, -2.0, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = interpolate(animF, [0, hit2F + 10, hit3F, hit3F + 45, 9 * fps], [1.18, 1.42, 1.32, 1.0, 1.06], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const punchPose: Pose = { torsoLean: 34, hipY: -80, lShoulder: -65, lElbow: -20, rShoulder: 95, rElbow: -4, lHip: -38, lKnee: 32, rHip: 42, rKnee: 24 };
  const kneePose: Pose = { torsoLean: 24, hipY: -96, lShoulder: -50, lElbow: -35, rShoulder: 58, rElbow: -25, lHip: -20, lKnee: 45, rHip: 95, rKnee: 85 };
  const standPose: Pose = { torsoLean: 6, hipY: -88, lShoulder: 18, lElbow: -24, rShoulder: -14, rElbow: -22, lHip: -14, lKnee: 16, rHip: 14, rKnee: 16 };
  const headSnapPose: Pose = { torsoLean: -24, hipY: -86, lShoulder: -45, lElbow: -40, rShoulder: -25, rElbow: -35, lHip: -16, lKnee: 32, rHip: 26, rKnee: 36 };
  const airbornePose: Pose = { torsoLean: -46, hipY: -96, lShoulder: -75, lElbow: -30, rShoulder: -60, rElbow: -40, lHip: 30, lKnee: 55, rHip: 55, rKnee: 45 };

  // Hero stays active all 10s: strikes -> lands -> turns to spot Drone Core
  const heroX = interpolate(animF, [0, hit1F, hit2F, hit3F, hit3F + 40, 10 * fps], [SEAM_30S.heroX, 555, 610, 560, 520, 540], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroY = animF >= hit2F - 6 && animF <= hit2F + 18 ? SEAM_30S.floorY - 60 : SEAM_30S.floorY;

  // Threat tumbles & bounces off-screen cleanly after Hit 3
  const threatX = interpolate(animF, [0, hit1F, hit1F + 14, hit2F, hit2F + 16, hit3F, hit3F + 110], [SEAM_30S.threatX, SEAM_30S.threatX, 725, 725, 770, 770, 1420], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const threatBounce = animF >= hit3F ? Math.abs(Math.sin((animF - hit3F) * 0.16)) * 65 * Math.max(0, 1 - (animF - hit3F) / 90) : 0;
  const threatY = (animF >= hit2F && animF <= hit2F + 22 ? SEAM_30S.floorY - 68 : SEAM_30S.floorY) - threatBounce;
  const threatTumble = animF >= hit3F ? interpolate(animF, [hit3F, hit3F + 100], [0, 540], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

  const heroPose =
    animF >= hit1F - 5 && animF <= hit1F + 12 ? punchPose :
    animF >= hit2F - 5 && animF <= hit2F + 16 ? kneePose :
    animF >= hit3F + 65 ? standPose :
    SEAM_30S.heroCrouchPose;

  const threatPose = animF >= hit2F ? airbornePose : animF >= hit1F ? headSnapPose : SEAM_30S.threatStaggerPose;
  const shockSpring = spring({ frame: animF - hit3F, fps, config: springCfg.snappy });
  const shockR = interpolate(shockSpring, [0, 1], [15, 860], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shockOp = interpolate(animF, [hit3F, hit3F + 75], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame + 750} />
      <AbsoluteFill style={{ transform: `translate(${traumaX}px, ${traumaY}px) rotate(${fightTilt}deg) scale(${1.04 * zoom})`, transformOrigin: '54% 72%' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />
          <LivingCarbonyxStreet floatX={0} floatY={0} frame={animF + 750} width={width} height={height} />
          {/* Drone Core glowing on street for Hero to spot */}
          <circle cx={584} cy={1538} r={9} fill={colors.amber} opacity={0.85} />
          <g transform={`translate(${threatX}, ${threatY - 60}) rotate(${threatTumble}) translate(${-threatX}, ${-(threatY - 60)})`}>
            <StickmanCinemaRig x={threatX} y={threatY} scale={SEAM_30S.threatScale} squashX={inHitstop ? 0.85 : 1} squashY={inHitstop ? 1.15 : 1} color={colors.threatRed} isThreat={true} eyeColor="#FFFFFF" eyeDir="left" pose={threatPose} frame={animF + 750} />
          </g>
          <StickmanCinemaRig x={heroX} y={heroY} scale={SEAM_30S.heroScale} squashX={inHitstop ? 1.12 : 1} squashY={inHitstop ? 0.9 : 1} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="right" angryBrows={animF < hit3F + 65} pose={heroPose} scarf={true} scarfWhip={animF >= hit3F + 65 ? 0.2 : 0.75} scarfAngleDeg={animF >= hit3F + 65 ? 110 : 180} frame={animF + 750} />
          {/* Parry Spark */}
          {frame >= parryF && frame <= parryF + 6 && (
            <circle cx={640} cy={1420} r={24} fill={colors.amber} opacity={0.85} />
          )}
          {/* Impact Cross + 1-Frame Invert Flash */}
          {inHitstop && <path d={`M ${(heroX + threatX) / 2 - 45} 1410 L ${(heroX + threatX) / 2 + 45} 1410 M ${(heroX + threatX) / 2} 1365 L ${(heroX + threatX) / 2} 1455`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />}
          {animF >= hit3F && (
            <>
              <ellipse cx={560} cy={1545} rx={shockR} ry={shockR * 0.24} fill="none" stroke={colors.heroCyan} strokeWidth={14} opacity={shockOp} />
              <path d="M 560 1545 L 440 1575 M 560 1545 L 680 1580 M 560 1545 L 540 1605" stroke={colors.heroCyan} strokeWidth={4} opacity={shockOp} />
              {Array.from({ length: 14 }).map((_, idx) => {
                const p = interpolate(animF, [hit3F, hit3F + 48], [0, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                const ang = (idx * 25 * Math.PI) / 180;
                const dist = p * (140 + (idx % 4) * 85);
                const grav = p * p * 120;
                return <polygon key={idx} points="-7,-5 7,-3 4,7" transform={`translate(${560 + Math.cos(ang) * dist}, ${1520 - Math.abs(Math.sin(ang)) * dist * 0.65 + grav}) rotate(${p * 180})`} fill="#64748B" opacity={1 - p} />;
              })}
            </>
          )}
          {inImpactFlash && <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" opacity={0.22} />}
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame + 750} rgbSplit={inHitstop} />
    </AbsoluteFill>
  );
};
