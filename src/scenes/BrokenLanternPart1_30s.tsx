import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';
import { SEAM_30S, Pose } from '../lore/continuity_lock';
import { StickmanCinemaRig } from '../components/StickmanCinemaRig';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';

const { colors, ease, spring: springCfg } = carbonyxTheme;

export const BrokenLanternPart1_30s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const s2 = Math.round(2.5 * fps); // 75: Wet Street Puddle Splash
  const s3 = 4 * fps;               // 120: Street Walk + Spin-Disc Drone
  const s4 = 10 * fps;              // 300: Threat Lunge -> Contact -> Civilian Falls
  const s5 = 12 * fps;              // 360: Drone Shatter ON Wet Street
  const s6 = 15 * fps;              // 450: Tight 2.5s Eye Ignite ECU
  const s7 = Math.round(17.5 * fps);// 525: Real Scarf-Wrap Rescue
  const s8 = 25 * fps;              // 750: Threat Charges -> SEAM_30S Crouch
  const sEnd = 30 * fps;            // 900

  const inHold = (frame >= s2 + 8 && frame <= s2 + 23) || (frame >= s5 + 28 && frame <= s5 + 42) || frame >= sEnd - 20;
  const fMult = inHold ? 0 : 1;
  const floatX = (Math.sin(frame * 0.043) * 4.5 + Math.cos(frame * 0.027) * 2.5) * fMult;
  const floatY = (Math.cos(frame * 0.039) * 4.0 + Math.sin(frame * 0.021) * 2.0) * fMult;
  const floatRot = Math.sin(frame * 0.031) * 0.35 * fMult;

  const walkCycle = (f: number, speed = 0.2): Pose => ({
    torsoLean: 6,
    hipY: -86 + Math.abs(Math.sin(f * speed)) * 5,
    lShoulder: Math.sin(f * speed) * 26,
    lElbow: -20,
    rShoulder: -Math.sin(f * speed) * 22 + 22,
    rElbow: -40,
    lHip: -Math.sin(f * speed) * 24,
    lKnee: Math.max(0, Math.cos(f * speed) * 26),
    rHip: Math.sin(f * speed) * 24,
    rKnee: Math.max(0, -Math.cos(f * speed) * 26),
  });

  const fallPose: Pose = { torsoLean: -68, hipY: -22, lShoulder: -95, lElbow: -20, rShoulder: -70, rElbow: -30, lHip: 60, lKnee: 35, rHip: 78, rKnee: 15 };
  const snatchPose: Pose = { torsoLean: 24, hipY: -82, lShoulder: -40, lElbow: -20, rShoulder: 82, rElbow: -10, lHip: -25, lKnee: 30, rHip: 30, rKnee: 20 };

  // Shot 1: Orbital Stars + Blurred Clouds -> Street
  const orbitFade = interpolate(frame, [20, 48], [1, 0], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const streetReveal = interpolate(frame, [28, 56], [0, 1], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const streetScale = interpolate(frame, [28, s2], [1.4, 1.0], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cloudScale = interpolate(frame, [10, 62], [1.0, 2.8], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cloudOp = interpolate(frame, [10, 45, 65], [0.95, 0.75, 0], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const titleSpring = spring({ frame: frame - 4, fps, config: springCfg.snappy });
  const titleExit = interpolate(frame, [s2 + 12, s3], [1, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sparkY = interpolate(frame, [0, s2], [-60, 1605], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const puddleR = interpolate(frame, [s2, s2 + 24], [12, 260], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const civX = interpolate(frame, [s3, s4], [220, 480], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const threatLungeX = interpolate(frame, [s4, s4 + 18, s5], [840, 565, 580], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const civFallX = interpolate(frame, [s4 + 18, s4 + 45], [480, 345], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const droneSnatchY = interpolate(frame, [s4 + 18, s5 - 4], [1395, 1525], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const eyeSpring = spring({ frame: frame - (s6 + 8), fps, config: springCfg.snappy });
  const eyeZoom = interpolate(frame, [s6, s7], [2.6, 3.4], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Shot 7: Scarf Rescue (17.5s..25s) — wraps right around civilian, pulls left cleanly
  const rescueP = interpolate(frame, [s7 + 25, s7 + 90], [0, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rescueCivX = interpolate(rescueP, [0, 1], [345, 130], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroRescueX = interpolate(frame, [s7, s7 + 25, s8], [260, 440, SEAM_30S.heroX], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const whipBlur = frame >= s7 + 25 && frame <= s7 + 37 ? 6 : 0;
  const seamZoom = frame >= s8 ? interpolate(frame, [s8, sEnd], [1.0, 1.18], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden' }}>
      <BgMesh frame={frame} />
      <AbsoluteFill
        style={{
          transform: `translate(${floatX}px, ${floatY}px) rotate(${floatRot}deg) scale(${1.04 * seamZoom})`,
          transformOrigin: '52% 72%',
          filter: whipBlur > 0 ? `blur(${whipBlur}px)` : undefined,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <SvgCinemaDefs />

          {/* SHOT 1: Full-Bleed Orbital Dive */}
          {frame < s2 && (
            <>
              <g transform={`translate(540, 1100) scale(${streetScale}) translate(-540, -1100)`} opacity={streetReveal}>
                <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              </g>
              <g opacity={orbitFade}>
                <rect x={0} y={0} width={width} height={height} fill="#040711" />
                {Array.from({ length: 28 }).map((_, i) => (
                  <circle key={i} cx={(i * 97 + 43) % 1080} cy={(i * 61 + 29) % 780} r={i % 3 === 0 ? 2.2 : 1.3} fill="#E2E8F0" opacity={0.55} />
                ))}
                <circle cx={540} cy={2250} r={1480} fill={colors.slateTeal} stroke={colors.heroCyan} strokeWidth={5} opacity={0.88} filter="url(#glowCyan)" />
                {Array.from({ length: 22 }).map((_, i) => (
                  <circle key={i} cx={140 + ((i * 137) % 800)} cy={840 + ((i * 89) % 260)} r={2.8} fill={colors.amber} opacity={0.65} />
                ))}
              </g>
              <g transform={`translate(540, 960) scale(${cloudScale}) translate(-540, -960)`} opacity={cloudOp} filter="url(#cloudBlur)">
                <ellipse cx={200} cy={620} rx={420} ry={150} fill="#64748B" />
                <ellipse cx={860} cy={660} rx={440} ry={160} fill="#94A3B8" />
                <ellipse cx={540} cy={980} rx={520} ry={180} fill="#475569" />
              </g>
              {/* Comet Tail Spark */}
              <line x1={540} y1={sparkY - 95} x2={540} y2={sparkY} stroke={colors.heroCyan} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
              <circle cx={540} cy={sparkY} r={13} fill={colors.heroCyan} filter="url(#glowCyan)" />
              <text x={540} y={420 + interpolate(titleSpring, [0, 1], [35, 0], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} textAnchor="middle" fill="#F4F4F5" fontSize={44} fontWeight="800" letterSpacing={8} fontFamily="sans-serif" opacity={titleSpring * titleExit}>
                DIM-01 · CARBONYX
              </text>
            </>
          )}

          {/* SHOT 2: Puddle Splash ON Wet Street */}
          {frame >= s2 && frame < s3 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <ellipse cx={540} cy={1615} rx={puddleR * 1.2} ry={puddleR * 0.25} fill="none" stroke={colors.heroCyan} strokeWidth={6} opacity={0.88} filter="url(#glowCyan)" />
              <ellipse cx={540} cy={1615} rx={puddleR * 0.65} ry={puddleR * 0.14} fill="none" stroke={colors.heroCyan} strokeWidth={3} opacity={0.55} />
            </>
          )}

          {/* SHOT 3: Street Walk + Spin-Disc Mini Drone */}
          {frame >= s3 && frame < s4 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={civX} y={SEAM_30S.floorY} scale={1.15} color={colors.civilian} isCivilian={true} eyeDir="right" pose={walkCycle(frame)} frame={frame} />
              <g transform={`translate(${civX + 68}, ${1390 + Math.sin(frame * 0.18) * 8})`}>
                <polygon points="0,12 -75,155 95,155" fill="url(#lampSoftCone)" />
                <ellipse cx={-18} cy={-16} rx={16} ry={4} fill="#94A3B8" opacity={0.45} />
                <ellipse cx={18} cy={-16} rx={16} ry={4} fill="#94A3B8" opacity={0.45} />
                <ellipse cx={0} cy={0} rx={22} ry={13} fill="#1E293B" stroke={colors.amber} strokeWidth={2.5} />
                <circle cx={6} cy={0} r={6} fill={colors.amber} filter="url(#glowAmber)" />
              </g>
            </>
          )}

          {/* SHOT 4: Threat Contact -> Civilian Falls with Dust + Drone Swat */}
          {frame >= s4 && frame < s5 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={civFallX} y={SEAM_30S.floorY} scale={1.12} color={colors.civilian} isCivilian={true} pose={frame > s4 + 18 ? fallPose : SEAM_30S.heroCrouchPose} tremble={2.5} frame={frame} />
              {frame > s4 + 26 && <ellipse cx={civFallX} cy={1548} rx={48} ry={12} fill="#64748B" opacity={0.35} />}
              <StickmanCinemaRig x={threatLungeX} y={SEAM_30S.floorY} scale={SEAM_30S.threatScale} color={colors.threatRed} isThreat={true} eyeColor="#FFFFFF" eyeDir="left" pose={snatchPose} frame={frame} />
              <g transform={`translate(520, ${droneSnatchY})`}>
                <ellipse cx={0} cy={0} rx={18} ry={11} fill="#1E293B" stroke={frame % 6 < 3 ? colors.threatRed : colors.amber} strokeWidth={2.5} />
                <circle cx={5} cy={0} r={5} fill={frame % 6 < 3 ? colors.threatRed : colors.amber} />
              </g>
            </>
          )}

          {/* SHOT 5: Drone Shatters ON Wet Street (Fallen Civilian Visible) */}
          {frame >= s5 && frame < s6 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={345} y={SEAM_30S.floorY} scale={1.12} color={colors.civilian} isCivilian={true} pose={fallPose} frame={frame} />
              <g transform="translate(540, 1535)">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const spread = interpolate(frame, [s5, s5 + 24], [0, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                  const ang = (idx * 36 * Math.PI) / 180;
                  const dist = (30 + (idx % 3) * 35) * spread;
                  return <polygon key={idx} points="-10,0 0,-10 12,4" transform={`translate(${Math.cos(ang) * dist}, ${Math.sin(ang) * dist * 0.28}) rotate(${idx * 40})`} fill={idx % 2 === 0 ? colors.amber : '#64748B'} opacity={0.85} />;
                })}
                <circle cx={0} cy={-4} r={11} fill={colors.amber} filter="url(#glowAmber)" />
              </g>
            </>
          )}

          {/* SHOT 6: Tight 2.5s Eye-Ignite ECU */}
          {frame >= s6 && frame < s7 && (
            <>
              <rect x={0} y={0} width={width} height={height} fill="#05070D" />
              <g transform={`translate(540, 920) scale(${eyeZoom})`} opacity={eyeSpring}>
                <circle cx={0} cy={0} r={26} fill={colors.ink} stroke={colors.heroCyan} strokeWidth={1.5} />
                <ellipse cx={-8} cy={-2} rx={5.5} ry={3} transform="rotate(14 -8 -2)" fill={colors.heroCyan} filter="url(#glowCyan)" />
                <ellipse cx={8} cy={-2} rx={5.5} ry={3} transform="rotate(-14 8 -2)" fill={colors.heroCyan} filter="url(#glowCyan)" />
                <path d={`M -16 32 Q -68 ${20 + Math.sin(frame * 0.22) * 8} -125 40`} fill="none" stroke={colors.heroCyan} strokeWidth={6} strokeLinecap="round" filter="url(#glowCyan)" />
              </g>
            </>
          )}

          {/* SHOT 7: Real Scarf-Wrap Rescue */}
          {frame >= s7 && frame < s8 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={rescueCivX} y={SEAM_30S.floorY} scale={1.12} color={colors.civilian} isCivilian={true} pose={walkCycle(frame, 0.3)} frame={frame} />
              {/* Cyan Scarf Wrapping Civilian & Pulling */}
              {frame >= s7 + 18 && frame < s7 + 95 && (
                <path d={`M ${heroRescueX} 1455 Q ${(heroRescueX + rescueCivX) / 2} 1430 ${rescueCivX} 1465`} fill="none" stroke={colors.heroCyan} strokeWidth={9} strokeLinecap="round" filter="url(#glowCyan)" />
              )}
              <StickmanCinemaRig x={SEAM_30S.threatX} y={SEAM_30S.floorY} scale={SEAM_30S.threatScale} color={colors.threatRed} isThreat={true} eyeColor="#FFFFFF" eyeDir="left" pose={SEAM_30S.threatStaggerPose} frame={frame} />
              <StickmanCinemaRig x={heroRescueX} y={SEAM_30S.floorY} scale={SEAM_30S.heroScale} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="right" angryBrows={true} pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={0.7} scarfAngleDeg={180} frame={frame} />
            </>
          )}

          {/* SHOT 8: Exact Continuity Lock into SEAM_30S */}
          {frame >= s8 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={SEAM_30S.threatX} y={SEAM_30S.floorY} scale={SEAM_30S.threatScale} color={colors.threatRed} isThreat={true} eyeColor="#FFFFFF" eyeDir="left" pose={SEAM_30S.threatStaggerPose} frame={frame} />
              <StickmanCinemaRig x={SEAM_30S.heroX} y={SEAM_30S.floorY} scale={SEAM_30S.heroScale} color={colors.ink} rimColor={colors.heroCyan} eyeColor={colors.heroCyan} eyeDir="right" angryBrows={true} pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={0.15} scarfAngleDeg={115} frame={frame} />
            </>
          )}
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame} />
    </AbsoluteFill>
  );
};
