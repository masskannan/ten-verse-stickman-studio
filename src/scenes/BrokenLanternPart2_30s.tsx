import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';
import { SEAM_30S, Pose } from '../lore/continuity_lock';
import { StickmanCinemaRig } from '../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';

const { colors, ease, spring: springCfg } = carbonyxTheme;

export const BrokenLanternPart2_30s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const fComboEnd = 8 * fps;   // 240 (38s)
  const fFlight = 12 * fps;    // 360 (42s)
  const fRift = 22 * fps;      // 660 (52s)
  const fEnd = 30 * fps;       // 900 (60s)

  // All fight timings derived from fps (zero magic numbers!)
  const hit1F = Math.round(0.9 * fps);  // 27: Light Scarf Snap
  const hit2F = Math.round(2.1 * fps);  // 63: Heavy Flying Knee
  const hit3F = Math.round(4.0 * fps);  // 120: Special Ground-Slam Shockwave

  const inHitstop = (frame >= hit1F && frame <= hit1F + 3) || (frame >= hit2F && frame <= hit2F + 3) || (frame >= hit3F && frame <= hit3F + 4);
  const inSeamStart = frame < 8;
  const animF = inHitstop ? (frame <= hit1F + 3 ? hit1F : frame <= hit2F + 3 ? hit2F : hit3F) : frame;

  const traumaX = inHitstop ? Math.sin(frame * 3.7) * 16 : 0;
  const traumaY = inHitstop ? Math.cos(frame * 4.3) * 12 : 0;
  const fMult = inSeamStart || inHitstop ? 0 : 1;
  const fightTilt = frame < fComboEnd
    ? interpolate(animF, [0, hit1F, hit2F, hit3F, hit3F + 30], [0, -2.6, 2.8, -1.8, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const floatX = (Math.sin(frame * 0.043) * 4.5 + Math.cos(frame * 0.027) * 2.5) * fMult;
  const floatY = (Math.cos(frame * 0.039) * 4.0 + Math.sin(frame * 0.021) * 2.0) * fMult;
  const floatRot = Math.sin(frame * 0.031) * 0.35 * fMult + fightTilt;

  const punchPose: Pose = { torsoLean: 34, hipY: -80, lShoulder: -65, lElbow: -20, rShoulder: 95, rElbow: -4, lHip: -38, lKnee: 32, rHip: 42, rKnee: 24 };
  const kneePose: Pose = { torsoLean: 24, hipY: -96, lShoulder: -50, lElbow: -35, rShoulder: 58, rElbow: -25, lHip: -20, lKnee: 45, rHip: 95, rKnee: 85 };
  const headSnapPose: Pose = { torsoLean: -24, hipY: -86, lShoulder: -45, lElbow: -40, rShoulder: -25, rElbow: -35, lHip: -16, lKnee: 32, rHip: 26, rKnee: 36 };
  const airbornePose: Pose = { torsoLean: -46, hipY: -96, lShoulder: -75, lElbow: -30, rShoulder: -60, rElbow: -40, lHip: 30, lKnee: 55, rHip: 55, rKnee: 45 };
  const flightPose: Pose = { torsoLean: 12, hipY: -88, lShoulder: -35, lElbow: -15, rShoulder: 155, rElbow: -8, lHip: -12, lKnee: 18, rHip: 14, rKnee: 12 };
  const idleFloatPose: Pose = { torsoLean: 4, hipY: -88, lShoulder: 12, lElbow: -20, rShoulder: -14, rElbow: -24, lHip: -10, lKnee: 16, rHip: 12, rKnee: 14 };

  const fightCamZoom = frame < fComboEnd
    ? interpolate(animF, [0, hit2F + 10, hit3F, hit3F + 40], [1.18, 1.42, 1.32, 1.0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 1.0;

  const heroX = interpolate(animF, [0, hit1F, hit2F, hit3F], [SEAM_30S.heroX, 555, 610, 560], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroY = animF >= hit2F - 6 && animF <= hit2F + 16 ? SEAM_30S.floorY - 55 : SEAM_30S.floorY;
  const threatX = interpolate(animF, [0, hit1F, hit1F + 14, hit2F, hit2F + 16, hit3F, hit3F + 95], [SEAM_30S.threatX, SEAM_30S.threatX, 725, 725, 765, 765, 1360], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const threatY = animF >= hit2F && animF <= hit2F + 20 ? SEAM_30S.floorY - 65 : SEAM_30S.floorY;

  const heroPose =
    animF >= hit1F - 5 && animF <= hit1F + 12 ? punchPose :
    animF >= hit2F - 5 && animF <= hit2F + 14 ? kneePose :
    SEAM_30S.heroCrouchPose;
  const threatPose =
    animF >= hit2F ? airbornePose :
    animF >= hit1F ? headSnapPose :
    SEAM_30S.threatStaggerPose;

  const shockSpring = spring({ frame: animF - hit3F, fps, config: springCfg.snappy });
  const shockR = interpolate(shockSpring, [0, 1], [15, 860], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shockOp = interpolate(animF, [hit3F, hit3F + 75], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Shot 10: Bend & Pick Up Core (38s..42s)
  const coreX = interpolate(frame, [fComboEnd, fComboEnd + 50], [540, 540], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pickedUp = frame >= fComboEnd + 35;

  // Shot 11: Sonic Flight — Hero centered, Buildings scroll DOWNWARD rapidly!
  const flightScrollY = interpolate(frame, [fFlight, fRift], [0, 3600], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroFlightY = interpolate(frame, [fFlight, fFlight + 30], [1480, 960], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Shot 12: Rift + 9:16 Safe Zone + Seamless Loop
  const riftSpring = spring({ frame: frame - fRift, fps, config: springCfg.smooth });
  const riftPushScale = interpolate(frame, [fRift, fEnd], [1.0, 1.08], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const riftPulse = 0.85 + 0.15 * Math.sin((frame - fRift) * 0.12);
  const loopSparkY = interpolate(frame, [fRift + 140, fEnd], [1220, -40], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const endFade = interpolate(frame, [fEnd - 15, fEnd], [1, 0.25], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame + 900} />
      <AbsoluteFill
        style={{
          transform: `translate(${floatX + traumaX}px, ${floatY + traumaY}px) rotate(${floatRot}deg) scale(${1.04 * fightCamZoom})`,
          transformOrigin: '54% 72%',
          opacity: endFade,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />

          {/* SHOT 9: 3-Hit Gatling Combo + Hitstop + Ground Cracks */}
          {frame < fComboEnd && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={animF + 900} width={width} height={height} />
              <StickmanCinemaRig x={threatX} y={threatY} scale={SEAM_30S.threatScale} squashX={inHitstop ? 0.85 : 1} squashY={inHitstop ? 1.15 : 1} color={colors.threatRed} isThreat={true} eyeColor="#FFFFFF" eyeDir="left" pose={threatPose} frame={animF + 900} />
              <StickmanCinemaRig x={heroX} y={heroY} scale={SEAM_30S.heroScale} squashX={inHitstop ? 1.12 : 1} squashY={inHitstop ? 0.9 : 1} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="right" angryBrows={true} pose={heroPose} scarf={true} scarfWhip={0.75} scarfAngleDeg={180} frame={animF + 900} />
              {inHitstop && (
                <path d={`M ${(heroX + threatX) / 2 - 45} 1410 L ${(heroX + threatX) / 2 + 45} 1410 M ${(heroX + threatX) / 2} 1365 L ${(heroX + threatX) / 2} 1455`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" filter="url(#glowCyan)" />
              )}
              {animF >= hit3F && (
                <>
                  <ellipse cx={560} cy={1545} rx={shockR} ry={shockR * 0.24} fill="none" stroke={colors.heroCyan} strokeWidth={14} opacity={shockOp} filter="url(#glowCyan)" />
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
            </>
          )}

          {/* SHOT 10: Bend & Pick Up Surviving Drone Core */}
          {frame >= fComboEnd && frame < fFlight && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame + 900} width={width} height={height} />
              {!pickedUp && <circle cx={coreX + 44} cy={1538} r={9} fill={colors.amber} filter="url(#glowAmber)" />}
              <StickmanCinemaRig x={540} y={SEAM_30S.floorY} scale={1.55} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="center" pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={0.2} scarfAngleDeg={110} holdingEmber={pickedUp} frame={frame + 900} />
            </>
          )}

          {/* SHOT 11: Sonic Flight — Hero Centered, City Scrolls DOWNWARD */}
          {frame >= fFlight && frame < fRift && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame + 900} width={width} height={height} scrollY={flightScrollY} />
              {Array.from({ length: 18 }).map((_, idx) => {
                const lx = (idx * 67 + 25) % 1080;
                const ly = ((idx * 180 + frame * 55) % 2100) - 200;
                return <line key={idx} x1={lx} y1={ly} x2={lx} y2={ly + 190} stroke={colors.heroCyan} strokeWidth={3} opacity={0.32} />;
              })}
              {[5, 4, 3, 2, 1].map((g) => (
                <StickmanCinemaRig key={g} x={540} y={heroFlightY + g * 72} scale={1.26} squashX={0.86} squashY={1.18} color={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="up" pose={flightPose} scarf={true} scarfWhip={0.85} scarfAngleDeg={90} opacity={0.22 / g} frame={frame + 900 - g * 2} />
              ))}
              <StickmanCinemaRig x={540} y={heroFlightY} scale={1.32} squashX={0.86} squashY={1.18} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="up" pose={flightPose} scarf={true} scarfWhip={0.95} scarfAngleDeg={90} holdingEmber={true} frame={frame + 900} />
            </>
          )}

          {/* SHOT 12: Restrained VOID-00 Rift + 9:16 Safe Zone + Seamless Loop */}
          {frame >= fRift && (
            <g transform={`translate(540, 760) scale(${riftPushScale}) translate(-540, -760)`} opacity={riftSpring}>
              <polygon points="540,360 690,560 630,860 540,970 450,860 390,560" fill="#05070D" stroke={colors.threatRed} strokeWidth={6} opacity={0.94} />
              <ellipse cx={540} cy={665} rx={295 * riftPulse} ry={345 * riftPulse} fill="none" stroke={colors.heroCyan} strokeWidth={5} opacity={0.35} strokeDasharray="28 14" />
              <ellipse cx={485} cy={645} rx={36 * riftPulse} ry={13} fill={colors.threatRed} opacity={0.95} />
              <ellipse cx={595} cy={645} rx={36 * riftPulse} ry={13} fill={colors.threatRed} opacity={0.95} />
              <circle cx={540} cy={loopSparkY} r={12} fill={colors.heroCyan} filter="url(#glowCyan)" opacity={frame > fRift + 140 ? 0.95 : 0} />
              <StickmanCinemaRig x={540} y={1420} scale={1.4} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="up" pose={idleFloatPose} scarf={true} scarfWhip={0.25} scarfAngleDeg={105} holdingEmber={frame <= fRift + 140} frame={frame + 900} />
              <text x={540} y={1540} textAnchor="middle" fill={colors.civilian} fontSize={26} letterSpacing={5} fontFamily="monospace">@tech_with_kanna • THE 10-VERSE</text>
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame} rgbSplit={inHitstop} />
    </AbsoluteFill>
  );
};
