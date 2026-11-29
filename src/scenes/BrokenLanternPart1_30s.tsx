import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';
import { SEAM_30S, Pose } from '../lore/continuity_lock';
import { StickmanCinemaRig } from '../components/StickmanCinemaRig';
import { BgMesh, PartingClouds, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';

const { colors, ease, spring: springCfg } = carbonyxTheme;

export const BrokenLanternPart1_30s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const s2 = Math.round(2.3 * fps); // 69: Puddle Splash ECU
  const s3 = 4 * fps;               // 120: Living Street Walk + Mini Drone
  const s4 = 10 * fps;              // 300: Crimson Grab & Shove -> Civilian Falls + Drone Snatch
  const s5 = 12 * fps;              // 360: ECU Drone Shatter
  const s6 = 15 * fps;              // 450: Eye Ignite ECU
  const s7 = 20 * fps;              // 600: Whip-Pan Scarf Rescue
  const s8 = 26 * fps;              // 780: Seam Lock Crouch (ends at 900 on SEAM_30S)
  const sEnd = 30 * fps;

  const inHold = (frame >= s2 + 8 && frame <= s2 + 23) || (frame >= s5 + 25 && frame <= s5 + 40) || frame >= sEnd - 20;
  const fMult = inHold ? 0 : 1;
  const floatX = (Math.sin(frame * 0.043) * 4.5 + Math.cos(frame * 0.027) * 2.5) * fMult;
  const floatY = (Math.cos(frame * 0.039) * 4.0 + Math.sin(frame * 0.021) * 2.0) * fMult;
  const floatRot = Math.sin(frame * 0.031) * 0.35 * fMult;

  const walkCycle = (f: number, speed = 0.2): Pose => ({
    torsoLean: 6,
    hipY: -88 + Math.abs(Math.sin(f * speed)) * 6,
    lShoulder: Math.sin(f * speed) * 28,
    lElbow: -22,
    rShoulder: -Math.sin(f * speed) * 24 + 22,
    rElbow: -42,
    lHip: -Math.sin(f * speed) * 26,
    lKnee: Math.max(0, Math.cos(f * speed) * 28),
    rHip: Math.sin(f * speed) * 26,
    rKnee: Math.max(0, -Math.cos(f * speed) * 28),
  });

  const fallPose: Pose = { torsoLean: -68, hipY: -22, lShoulder: -95, lElbow: -20, rShoulder: -70, rElbow: -30, lHip: 60, lKnee: 35, rHip: 78, rKnee: 15 };
  const snatchPose: Pose = { torsoLean: 24, hipY: -82, lShoulder: -40, lElbow: -20, rShoulder: 82, rElbow: -10, lHip: -25, lKnee: 30, rHip: 30, rKnee: 20 };

  const titleSpring = spring({ frame: frame - 4, fps, config: springCfg.snappy });
  const titleExit = interpolate(frame, [s2 + 20, s3], [1, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const diveP = interpolate(frame, [0, s2], [0, 1], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const diveZ = interpolate(diveP, [0, 1], [-1700, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sparkY = interpolate(frame, [0, s2], [-60, 1520], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const puddleR = interpolate(frame, [s2, s2 + 22], [12, 360], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const civX = interpolate(frame, [s3, s4], [220, 480], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const threatLungeX = interpolate(frame, [s4, s4 + 25, s5], [820, 585, 560], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const civFallX = interpolate(frame, [s4 + 18, s4 + 45], [480, 355], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const droneSnatchY = interpolate(frame, [s4 + 24, s5 - 5], [1395, 1535], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const eyeSpring = spring({ frame: frame - (s6 + 18), fps, config: springCfg.snappy });
  const whipX = frame >= s7 + 120 && frame <= s7 + 134 ? interpolate(frame, [s7 + 120, s7 + 127, s7 + 134], [0, -165, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const whipBlur = frame >= s7 + 121 && frame <= s7 + 133 ? 7 : 0;
  const scarfWhip = interpolate(frame, [s7 + 120, s7 + 145, s7 + 175], [0, 1, 0.25], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rescueCivX = interpolate(frame, [s7 + 125, s7 + 165], [355, 100], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const seamZoom = frame >= s8 ? interpolate(frame, [s8, sEnd], [1.0, 1.18], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden', perspective: '1000px' }}>
      <BgMesh frame={frame} />
      <AbsoluteFill
        style={{
          transform: `translate3d(${floatX + whipX}px, ${floatY}px, ${frame < s2 ? diveZ : 0}px) rotate(${floatRot}deg) scale(${1.04 * seamZoom})`,
          transformOrigin: '52% 72%',
          filter: whipBlur > 0 ? `blur(${whipBlur}px)` : undefined,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {frame < s2 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <PartingClouds progress={diveP} />
              <circle cx={540} cy={sparkY} r={14} fill={colors.heroCyan} />
              <text x={540} y={420 + interpolate(titleSpring, [0, 1], [35, 0], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} textAnchor="middle" fill="#F4F4F5" fontSize={44} fontWeight="800" letterSpacing={8} fontFamily="sans-serif" opacity={titleSpring * titleExit}>
                DIM-01 · CARBONYX
              </text>
            </>
          )}

          {frame >= s2 && frame < s3 && (
            <>
              <rect x={0} y={0} width={width} height={height} fill="#070B14" />
              <ellipse cx={540} cy={1040} rx={puddleR * 1.4} ry={puddleR * 0.42} fill="none" stroke={colors.heroCyan} strokeWidth={7} opacity={0.85} />
              <ellipse cx={540} cy={1040} rx={puddleR * 0.75} ry={puddleR * 0.22} fill="none" stroke={colors.heroCyan} strokeWidth={4} opacity={0.5} />
            </>
          )}

          {frame >= s3 && frame < s4 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={civX} y={SEAM_30S.floorY} scale={1.15} color={colors.civilian} pose={walkCycle(frame)} frame={frame} />
              <g transform={`translate(${civX + 68}, ${1390 + Math.sin(frame * 0.18) * 8})`}>
                <polygon points="0,14 -88,155 88,155" fill={colors.amber} opacity={0.15} />
                <line x1={-32} y1={-16} x2={-8} y2={-16} stroke="#94A3B8" strokeWidth={3} strokeDasharray={frame % 2 === 0 ? '6 3' : '3 6'} />
                <line x1={8} y1={-16} x2={32} y2={-16} stroke="#94A3B8" strokeWidth={3} strokeDasharray={frame % 2 === 0 ? '3 6' : '6 3'} />
                <ellipse cx={0} cy={0} rx={22} ry={13} fill="#1E293B" stroke={colors.amber} strokeWidth={2.5} />
                <circle cx={6} cy={0} r={6} fill={colors.amber} />
                <circle cx={6} cy={0} r={14} fill={colors.amber} opacity={0.25} />
              </g>
            </>
          )}

          {/* SHOT 4: Crimson Threat Grabs/Shoves Civilian -> Civilian Falls + Drone Snatched */}
          {frame >= s4 && frame < s5 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={civFallX} y={SEAM_30S.floorY} scale={1.12} color={colors.civilian} pose={frame > s4 + 18 ? fallPose : SEAM_30S.heroCrouchPose} tremble={2.5} frame={frame} />
              <StickmanCinemaRig x={threatLungeX} y={SEAM_30S.floorY} scale={1.45} color={colors.threatRed} eyeColor="#FFFFFF" pose={snatchPose} frame={frame} />
              <g transform={`translate(520, ${droneSnatchY})`}>
                <ellipse cx={0} cy={0} rx={18} ry={11} fill="#1E293B" stroke={frame % 6 < 3 ? colors.threatRed : colors.amber} strokeWidth={2.5} />
                <circle cx={5} cy={0} r={5} fill={frame % 6 < 3 ? colors.threatRed : colors.amber} />
              </g>
            </>
          )}

          {frame >= s5 && frame < s6 && (
            <>
              <rect x={0} y={0} width={width} height={height} fill="#060911" />
              <rect x={0} y={1180} width={width} height={740} fill={colors.asphalt} />
              <g transform="translate(540, 1180)">
                {Array.from({ length: 12 }).map((_, idx) => {
                  const spread = interpolate(frame, [s5, s5 + 24], [0, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                  const angle = (idx * 30 * Math.PI) / 180;
                  const dist = (35 + (idx % 3) * 40) * spread;
                  return <polygon key={idx} points="-12,0 0,-12 14,4" transform={`translate(${Math.cos(angle) * dist}, ${Math.sin(angle) * dist * 0.45}) rotate(${idx * 45})`} fill={idx % 2 === 0 ? colors.amber : '#64748B'} opacity={frame < s5 + 25 ? 0.85 : 0.22} />;
                })}
                <circle cx={0} cy={-4} r={16} fill={colors.amber} opacity={0.9} />
              </g>
            </>
          )}

          {frame >= s6 && frame < s7 && (
            <>
              <rect x={0} y={0} width={width} height={height} fill="#05070D" />
              <g transform="translate(540, 920) scale(3.2)" opacity={eyeSpring}>
                <circle cx={0} cy={0} r={28} fill={colors.ink} stroke="#1E293B" strokeWidth={2} />
                <ellipse cx={-9} cy={-2} rx={6} ry={3.4} fill={colors.heroCyan} />
                <ellipse cx={9} cy={-2} rx={6} ry={3.4} fill={colors.heroCyan} />
                <path d={`M -16 32 Q -68 ${20 + Math.sin(frame * 0.22) * 8} -125 40`} fill="none" stroke={colors.heroCyan} strokeWidth={5} strokeLinecap="round" strokeDasharray="12 4" />
              </g>
            </>
          )}

          {frame >= s7 && frame < s8 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={rescueCivX} y={SEAM_30S.floorY} scale={1.12} color={colors.civilian} pose={walkCycle(frame, 0.3)} frame={frame} />
              <StickmanCinemaRig x={SEAM_30S.threatX} y={SEAM_30S.floorY} scale={SEAM_30S.threatScale} color={colors.threatRed} eyeColor="#FFFFFF" pose={SEAM_30S.threatStaggerPose} frame={frame} />
              <StickmanCinemaRig x={430} y={SEAM_30S.floorY} scale={SEAM_30S.heroScale} color={colors.ink} eyeColor={colors.heroCyan} auraGlow={true} pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={scarfWhip} smearArc={frame >= s7 + 120 && frame <= s7 + 145} frame={frame} />
            </>
          )}

          {frame >= s8 && (
            <>
              <LivingCarbonyxStreet floatX={floatX} floatY={floatY} frame={frame} width={width} height={height} />
              <StickmanCinemaRig x={SEAM_30S.threatX} y={SEAM_30S.floorY} scale={SEAM_30S.threatScale} color={colors.threatRed} eyeColor="#FFFFFF" pose={SEAM_30S.threatStaggerPose} frame={frame} />
              <StickmanCinemaRig x={SEAM_30S.heroX} y={SEAM_30S.floorY} scale={SEAM_30S.heroScale} color={colors.ink} eyeColor={colors.heroCyan} auraGlow={true} pose={SEAM_30S.heroCrouchPose} scarf={true} scarfWhip={0.4} frame={frame} />
            </>
          )}
        </svg>
      </AbsoluteFill>
      <CinemaOverlays frame={frame} />
    </AbsoluteFill>
  );
};
