import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';
import { SEAM_30S, Pose } from '../lore/continuity_lock';
import { StickmanCinemaRig } from '../components/StickmanCinemaRig';
import { BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';

const { colors, ease, spring: springCfg } = carbonyxTheme;

export const BrokenLanternPart2_30s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Part 2 spans 30s..60s (900 frames). Frame 0 matches SEAM_30S identically!
  const fComboEnd = 8 * fps;  // 240 (38s)
  const fFlight = 12 * fps;   // 360 (42s)
  const fRift = 22 * fps;     // 660 (52s)
  const fEnd = 30 * fps;      // 900 (60s)

  const hit1F = 44;  // 31.47s
  const hit2F = 78;  // 32.60s
  const hit3F = 116; // 33.87s
  const inHitstop = (frame >= hit1F && frame <= hit1F + 3) || (frame >= hit2F && frame <= hit2F + 3) || (frame >= hit3F && frame <= hit3F + 4);
  const inSeamStart = frame < 10;

  const traumaX = inHitstop ? Math.sin(frame * 3.7) * 14 : 0;
  const traumaY = inHitstop ? Math.cos(frame * 4.3) * 10 : 0;
  const fMult = inSeamStart || inHitstop ? 0 : 1;
  const floatX = (Math.sin(frame * 0.043) * 4.5 + Math.cos(frame * 0.027) * 2.5) * fMult;
  const floatY = (Math.cos(frame * 0.039) * 4.0 + Math.sin(frame * 0.021) * 2.0) * fMult;
  const fightTilt = frame < fComboEnd ? interpolate(animF, [0, hit1F, hit2F, hit3F, hit3F + 30], [0, -2.6, 2.8, -1.8, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const floatRot = Math.sin(frame * 0.031) * 0.35 * fMult + fightTilt;

  const animF = inHitstop ? (frame <= hit1F + 3 ? hit1F : frame <= hit2F + 3 ? hit2F : hit3F) : frame;

  const strikePose: Pose = { torsoLean: 36, hipY: -78, lShoulder: -70, lElbow: -20, rShoulder: 92, rElbow: -5, lHip: -40, lKnee: 35, rHip: 45, rKnee: 25 };
  const recoilPose: Pose = { torsoLean: -28, hipY: -84, lShoulder: -60, lElbow: -45, rShoulder: -40, rElbow: -50, lHip: -15, lKnee: 35, rHip: 28, rKnee: 45 };
  const flightPose: Pose = { torsoLean: 38, hipY: -88, lShoulder: -55, lElbow: -15, rShoulder: 135, rElbow: -10, lHip: -18, lKnee: 22, rHip: 16, rKnee: 12 };
  const idleFloatPose: Pose = { torsoLean: 4, hipY: -88, lShoulder: 12, lElbow: -20, rShoulder: -14, rElbow: -24, lHip: -10, lKnee: 16, rHip: 12, rKnee: 14 };

  const fightCamZoom = frame < fComboEnd
    ? interpolate(animF, [0, hit2F + 10, hit3F, hit3F + 40], [1.18, 1.38, 1.32, 1.0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 1.0;

  const heroX = interpolate(animF, [0, hit1F, hit2F, hit3F], [SEAM_30S.heroX, 500, 535, 540], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const threatX = interpolate(animF, [0, hit1F, hit1F + 18, hit2F, hit2F + 18, hit3F, hit3F + 95], [SEAM_30S.threatX, SEAM_30S.threatX, 740, 740, 770, 770, 1340], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const heroPose = (animF >= hit1F - 6 && animF <= hit1F + 12) || (animF >= hit2F - 6 && animF <= hit2F + 12) ? strikePose : SEAM_30S.heroCrouchPose;
  const threatPose = animF >= hit1F ? recoilPose : SEAM_30S.threatStaggerPose;
  const showSmear = (animF >= hit1F - 4 && animF <= hit1F + 5) || (animF >= hit2F - 4 && animF <= hit2F + 5);

  const shockSpring = spring({ frame: animF - hit3F, fps, config: springCfg.snappy });
  const shockR = interpolate(shockSpring, [0, 1], [15, 840], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shockOp = interpolate(animF, [hit3F, hit3F + 75], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const flightP = interpolate(frame, [fFlight, fRift - 10], [0, 1], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const flightY = interpolate(flightP, [0, 1], [1460, 340], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const flightX = interpolate(flightP, [0, 1], [320, 780], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const riftSpring = spring({ frame: frame - fRift, fps, config: springCfg.smooth });
  const riftPulse = 0.84 + 0.16 * Math.sin((frame - fRift) * 0.12);
  const endFade = interpolate(frame, [fEnd - 25, fEnd], [1, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden', perspective: '1000px' }}>
      <BgMesh frame={frame + 900} />
      <AbsoluteFill
        style={{
          transform: `translate3d(${floatX + traumaX}px, ${floatY + traumaY}px, 0px) rotate(${floatRot}deg) scale(${1.04 * fightCamZoom})`,
          transformOrigin: '52% 72%',
          opacity: endFade,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {frame < fComboEnd && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={animF + 900} width={width} height={height} />
              <StickmanCinemaRig x={threatX} y={SEAM_30S.floorY} scale={SEAM_30S.threatScale} squashX={inHitstop ? 0.86 : 1} squashY={inHitstop ? 1.14 : 1} color={colors.threatRed} eyeColor="#FFFFFF" pose={threatPose} frame={animF + 900} />
              <StickmanCinemaRig x={heroX} y={SEAM_30S.floorY} scale={SEAM_30S.heroScale} squashX={inHitstop ? 1.12 : 1} squashY={inHitstop ? 0.9 : 1} color={colors.ink} eyeColor={colors.heroCyan} auraGlow={true} pose={heroPose} scarf={true} scarfWhip={0.8} smearArc={showSmear} frame={animF + 900} />
              {inHitstop && <circle cx={(heroX + threatX) / 2} cy={1400} r={44} fill="#FFFFFF" opacity={0.88} />}
              {animF >= hit3F && (
                <>
                  <circle cx={560} cy={1420} r={shockR} fill="none" stroke={colors.heroCyan} strokeWidth={16} opacity={shockOp} />
                  <circle cx={560} cy={1420} r={shockR * 0.72} fill="none" stroke={colors.heroCyan} strokeWidth={8} opacity={shockOp * 0.7} />
                  {Array.from({ length: 16 }).map((_, idx) => {
                    const p = interpolate(animF, [hit3F, hit3F + 50], [0, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                    const ang = (idx * 22.5 * Math.PI) / 180;
                    const dist = p * (140 + (idx % 4) * 90);
                    return <rect key={idx} x={560 + Math.cos(ang) * dist} y={1420 + Math.sin(ang) * dist * 0.55} width={10} height={10} fill="#475569" opacity={1 - p} />;
                  })}
                </>
              )}
            </>
          )}

          {frame >= fComboEnd && frame < fFlight && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame + 900} width={width} height={height} />
              <StickmanCinemaRig x={540} y={1510} scale={1.8} color={colors.ink} eyeColor={colors.heroCyan} auraGlow={true} pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={0.3} holdingEmber={true} frame={frame + 900} />
            </>
          )}

          {frame >= fFlight && frame < fRift && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY + 380} frame={frame + 900} width={width} height={height} />
              {Array.from({ length: 18 }).map((_, idx) => {
                const lx = (idx * 68 + (frame * 26) % 1080) % 1080;
                return <line key={idx} x1={lx} y1={0} x2={lx - 140} y2={height} stroke={colors.heroCyan} strokeWidth={3} opacity={0.3} />;
              })}
              {[5, 4, 3, 2, 1].map((g) => (
                <StickmanCinemaRig key={g} x={flightX - g * 38} y={flightY + g * 74} scale={1.25} squashX={0.86} squashY={1.18} color={colors.heroCyan} eyeColor={colors.heroCyan} pose={flightPose} scarf={true} scarfWhip={0.95} opacity={0.22 / g} frame={frame + 900 - g * 2} />
              ))}
              <StickmanCinemaRig x={flightX} y={flightY} scale={1.32} squashX={0.86} squashY={1.18} color={colors.ink} eyeColor={colors.heroCyan} auraGlow={true} pose={flightPose} scarf={true} scarfWhip={1} holdingEmber={true} frame={frame + 900} />
            </>
          )}

          {frame >= fRift && (
            <g opacity={riftSpring}>
              <polygon points="540,420 680,620 620,960 540,1080 460,960 400,620" fill="#05070D" stroke={colors.threatRed} strokeWidth={6} opacity={0.92} />
              <ellipse cx={540} cy={740} rx={290 * riftPulse} ry={340 * riftPulse} fill="none" stroke={colors.heroCyan} strokeWidth={5} opacity={0.35} strokeDasharray="28 14" />
              <ellipse cx={485} cy={715} rx={34 * riftPulse} ry={14} fill={colors.threatRed} opacity={0.95} />
              <ellipse cx={595} cy={715} rx={34 * riftPulse} ry={14} fill={colors.threatRed} opacity={0.95} />
              <circle cx={540} cy={interpolate(frame, [fRift + 140, fEnd], [1220, -40], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} r={11} fill={colors.heroCyan} opacity={frame > fRift + 140 ? 0.9 : 0} />
              <StickmanCinemaRig x={540} y={1340} scale={1.45} color={colors.ink} eyeColor={colors.heroCyan} auraGlow={true} pose={idleFloatPose} scarf={true} scarfWhip={0.35} holdingEmber={frame <= fRift + 140} frame={frame + 900} />
              <text x={540} y={1790} textAnchor="middle" fill={colors.civilian} fontSize={26} letterSpacing={5} fontFamily="monospace">@tech_with_kanna • THE 10-VERSE</text>
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame} />
    </AbsoluteFill>
  );
};
