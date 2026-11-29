import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const COLORS = {
  bgDeep: '#121720',
  bgMid: '#18202C',
  bgPanel: '#1E2836',
  floor: '#10151D',
  floorLine: '#2B3748',
  pipeDark: '#263140',
  pipeMid: '#344256',
  pipeLight: '#465872',
  cyan: '#00F0FF',
  coral: '#FF5A5F',
  coralDark: '#C93B42',
  coralLight: '#FF8589',
  yellow: '#FFD166',
  yellowDark: '#D9A434',
  yellowLight: '#FFE6A3',
  hoodie: '#1F2633',
  hoodieDark: '#151B24',
  cap: '#181E29',
  skin: '#F3D5C1',
  glasses: '#E6F1FF',
  shoe: '#2B3445',
};

const smooth = (v: number, i0: number, i1: number, o0: number, o1: number) =>
  interpolate(v, [i0, i1], [o0, o1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });

const degToRad = (d: number) => (d * Math.PI) / 180;

function solve2BoneIK(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  bendDir: 1 | -1
): [number, number] {
  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy);
  const dist = Math.max(10, Math.min(rawDist, l1 + l2 - 0.5));
  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const offset = Math.acos(cosA) * bendDir;
  const elbowAngle = baseAngle + offset;
  return [sx + Math.cos(elbowAngle) * l1, sy + Math.sin(elbowAngle) * l1];
}

export const ValveLoopMime: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  // Exact seamless infinite loop parameter t in [0, 1)
  const t = (frame % Math.max(1, durationInFrames)) / Math.max(1, durationInFrames);

  // ------------------------------------------------------------------
  // 1. MASTER KINEMATIC STATE (Zero-Lag Continuous Physics, t=0 === t=1)
  // ------------------------------------------------------------------
  const valveAngle =
    t < 0.25
      ? smooth(t, 0.02, 0.24, 0, 180)
      : t < 0.76
        ? 180
        : smooth(t, 0.76, 0.97, 180, 0);

  const cableTension = valveAngle / 180;

  const plankAngle =
    t < 0.25
      ? smooth(t, 0.04, 0.24, -18, 12)
      : t < 0.64
        ? 12
        : t < 0.78
          ? smooth(t, 0.64, 0.78, 12, -10)
          : smooth(t, 0.78, 0.96, -10, -18);

  const sphereProgress =
    t < 0.24
      ? 0
      : t < 0.37
        ? interpolate(t, [0.24, 0.37], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) })
        : t < 0.61
          ? 1
          : t < 0.74
            ? interpolate(t, [0.61, 0.74], [1, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) })
            : 0;

  const switchPress =
    t < 0.35
      ? 0
      : t < 0.38
        ? smooth(t, 0.35, 0.38, 0, 1)
        : t < 0.60
          ? 1
          : t < 0.64
            ? smooth(t, 0.60, 0.64, 1, 0)
            : 0;

  const barSlide =
    t < 0.37
      ? 0
      : t < 0.42
        ? smooth(t, 0.37, 0.42, 0, 1)
        : t < 0.59
          ? 1
          : t < 0.66
            ? smooth(t, 0.59, 0.66, 1, 0)
            : 0;

  const bendProgress =
    t < 0.46
      ? 0
      : t < 0.58
        ? smooth(t, 0.46, 0.58, 0, 1)
        : t < 0.63
          ? 1
          : t < 0.76
            ? smooth(t, 0.63, 0.76, 1, 0)
            : 0;

  const wrenchOnFloorOrAir = t >= 0.415 && t < 0.585;

  // ------------------------------------------------------------------
  // 2. FIXED SCENE GEOMETRY (1080 x 1920 Locked Static Camera)
  // ------------------------------------------------------------------
  const W = 1080;
  const H = 1920;
  const floorY = 1480;

  const pipeX = 520;
  const valveCx = 520;
  const valveCy = 960;
  const valveR = 96;

  const pulleyX = 760;
  const pulleyY = 640;
  const plankPivotX = 835;
  const plankPivotY = 720;
  const plankLen = 290;

  const plankRad = degToRad(plankAngle);
  const plankLeftX = plankPivotX - Math.cos(plankRad) * (plankLen * 0.52);
  const plankLeftY = plankPivotY - Math.sin(plankRad) * (plankLen * 0.52);
  const plankRightX = plankPivotX + Math.cos(plankRad) * (plankLen * 0.48);
  const plankRightY = plankPivotY + Math.sin(plankRad) * (plankLen * 0.48);

  const trackStartX = plankLeftX + 18;
  const trackStartY = plankLeftY - 12;
  const trackMidX = 250;
  const trackMidY = 1140;
  const switchX = 240;
  const switchBaseY = floorY;

  let sphereX = trackStartX;
  let sphereY = trackStartY - 22;
  if (sphereProgress <= 0.65) {
    const u = sphereProgress / 0.65;
    sphereX = interpolate(u, [0, 1], [trackStartX, trackMidX], CLAMP);
    sphereY = interpolate(u, [0, 1], [trackStartY - 22, trackMidY - 22], CLAMP);
  } else {
    const u = (sphereProgress - 0.65) / 0.35;
    sphereX = interpolate(u, [0, 1], [trackMidX, switchX], CLAMP);
    sphereY = interpolate(u, [0, 1], [trackMidY - 22, switchBaseY - 38 + switchPress * 18], CLAMP);
  }
  const sphereSpin = sphereProgress * 540;

  // Mechanical Elbow-Tap Lever mounted from side track to exact character elbow zone
  const tapPulse =
    t >= 0.585 && t < 0.64
      ? Math.sin(interpolate(t, [0.585, 0.64], [0, Math.PI], CLAMP))
      : 0;
  const leverPadX = 582 - tapPulse * 14;
  const leverPadY = 1218 + tapPulse * 8;

  // Sliding Cyan Bar with Upright Striker Arm reaching exact wrench height (y = 1258)
  const barX = interpolate(barSlide, [0, 1], [285, 522], CLAMP);
  const barY = floorY - 38;
  const strikerTipX = barX + 110; // At barSlide=1, strikerTipX = 632 (exact hit on wrench at x=640)
  const strikerTipY = 1258;

  // Impact spark when striker hits wrench (t: 0.412..0.445)
  const hitSpark =
    t >= 0.412 && t < 0.445
      ? Math.sin(interpolate(t, [0.412, 0.445], [0, Math.PI], CLAMP))
      : 0;

  // Dripping water drop from pipe nozzle
  const nozzleX = pipeX - 78;
  const nozzleY = valveCy + 140;
  const dripPhase = t < 0.18 ? t / 0.18 : t > 0.95 ? (t - 0.95) / 0.18 : -1;
  const showDrip = dripPhase >= 0 && valveAngle < 140;
  const dripY = showDrip
    ? interpolate(Math.min(1, dripPhase), [0, 0.35, 1], [nozzleY + 8, nozzleY + 26, floorY - 6], {
        ...CLAMP,
        easing: Easing.in(Easing.quad),
      })
    : nozzleY;
  const dripScale = showDrip ? interpolate(Math.min(1, dripPhase), [0, 0.3, 1], [0.4, 1, 0.85], CLAMP) : 0;

  // ------------------------------------------------------------------
  // 3. CHARACTER POSE & EXACT IK CONTACT
  // ------------------------------------------------------------------
  const charCenterX = 540;
  const footY = floorY;
  const hipX = charCenterX + bendProgress * 18;
  const hipY = floorY - 195 + bendProgress * 42;

  const torsoLeanDeg = bendProgress * 58;
  const torsoRad = degToRad(torsoLeanDeg);
  const torsoLen = 155;
  const shoulderX = hipX + Math.sin(torsoRad) * torsoLen;
  const shoulderY = hipY - Math.cos(torsoRad) * torsoLen;

  const headX = shoulderX + Math.sin(torsoRad) * 62;
  const headY = shoulderY - Math.cos(torsoRad) * 62;

  const wheelGripRad = degToRad(valveAngle - 35);
  const wheelHandX = valveCx + Math.cos(wheelGripRad) * (valveR - 6);
  const wheelHandY = valveCy + Math.sin(wheelGripRad) * (valveR - 6);

  const lRestX = shoulderX - 58;
  const lRestY = shoulderY + 112;

  let lHandX = lRestX;
  let lHandY = lRestY;
  if (t < 0.04) {
    const u = smooth(t, 0.0, 0.04, 0, 1);
    lHandX = interpolate(u, [0, 1], [lRestX, wheelHandX], CLAMP);
    lHandY = interpolate(u, [0, 1], [lRestY, wheelHandY], CLAMP);
  } else if (t < 0.26) {
    lHandX = wheelHandX;
    lHandY = wheelHandY;
  } else if (t < 0.34) {
    const u = smooth(t, 0.26, 0.34, 0, 1);
    lHandX = interpolate(u, [0, 1], [wheelHandX, lRestX], CLAMP);
    lHandY = interpolate(u, [0, 1], [wheelHandY, lRestY], CLAMP);
  } else if (t >= 0.48 && t < 0.72) {
    // Left arm swings back so left elbow makes direct physical contact with leverPad (582, 1218)
    const tapU = t < 0.60 ? smooth(t, 0.48, 0.60, 0, 1) : smooth(t, 0.60, 0.72, 1, 0);
    lHandX = interpolate(tapU, [0, 1], [lRestX, 505], CLAMP);
    lHandY = interpolate(tapU, [0, 1], [lRestY, 1250], CLAMP);
  }

  const rRestX = shoulderX + 86;
  const rRestY = shoulderY + 122;
  const wrenchFloorX = 740;
  const wrenchFloorY = floorY - 22;

  let rHandX = rRestX;
  let rHandY = rRestY;
  if (t >= 0.44 && t < 0.58) {
    const u = smooth(t, 0.44, 0.58, 0, 1);
    rHandX = interpolate(u, [0, 1], [rRestX, wrenchFloorX], CLAMP);
    rHandY = interpolate(u, [0, 1], [rRestY, wrenchFloorY - 12], CLAMP);
  } else if (t >= 0.58 && t < 0.63) {
    rHandX = wrenchFloorX;
    rHandY = wrenchFloorY - 12;
  } else if (t >= 0.63 && t < 0.77) {
    const u = smooth(t, 0.63, 0.77, 0, 1);
    rHandX = interpolate(u, [0, 1], [wrenchFloorX, shoulderX + 95], CLAMP);
    rHandY = interpolate(u, [0, 1], [wrenchFloorY - 12, shoulderY + 84], CLAMP);
  } else if (t >= 0.77 && t < 0.94) {
    const u = smooth(t, 0.77, 0.94, 0, 1);
    rHandX = interpolate(u, [0, 1], [shoulderX + 95, rRestX], CLAMP);
    rHandY = interpolate(u, [0, 1], [shoulderY + 84, rRestY], CLAMP);
  }

  const [lElbowX, lElbowY] = solve2BoneIK(shoulderX - 24, shoulderY + 12, lHandX, lHandY, 82, 82, 1);
  const [rElbowX, rElbowY] = solve2BoneIK(shoulderX + 24, shoulderY + 12, rHandX, rHandY, 82, 82, -1);

  let wrenchX = rHandX + 14;
  let wrenchY = rHandY + 6;
  let wrenchRot = 24;
  if (wrenchOnFloorOrAir) {
    const airU = interpolate(t, [0.415, 0.48], [0, 1], CLAMP);
    const bounce = t >= 0.48 && t < 0.52 ? Math.abs(Math.sin(((t - 0.48) / 0.04) * Math.PI)) * 18 : 0;
    wrenchX = interpolate(airU, [0, 1], [rRestX + 14, wrenchFloorX], CLAMP);
    const arcY = interpolate(airU, [0, 1], [rRestY + 6, wrenchFloorY], CLAMP) - Math.sin(airU * Math.PI) * 95;
    wrenchY = arcY - bounce;
    wrenchRot = interpolate(airU, [0, 1], [24, 178], CLAMP);
  } else if (t >= 0.585 && t < 0.77) {
    wrenchRot = smooth(t, 0.585, 0.77, 178, 12);
  } else if (t >= 0.77 && t < 0.94) {
    wrenchRot = smooth(t, 0.77, 0.94, 12, 24);
  }

  const eyeOffsetX =
    t < 0.25
      ? -4
      : t < 0.37
        ? interpolate(t, [0.25, 0.37], [6, -7], CLAMP)
        : t < 0.62
          ? 7
          : smooth(t, 0.62, 0.85, 4, 0);
  const eyeOffsetY =
    t < 0.25
      ? -3
      : t < 0.40
        ? 4
        : t < 0.64
          ? 7
          : smooth(t, 0.64, 0.85, 4, 0);
  const isBlinking = (t > 0.29 && t < 0.305) || (t > 0.86 && t < 0.875);
  const surprisedEyes = t >= 0.415 && t < 0.49;

  const cableStartX = valveCx + 42;
  const cableStartY = valveCy - 72;
  const sag = (1 - cableTension) * 68;
  const cableMid1X = (cableStartX + pulleyX) * 0.5;
  const cableMid1Y = (cableStartY + pulleyY) * 0.5 + sag;
  const cableMid2X = (pulleyX + plankRightX) * 0.5;
  const cableMid2Y = (pulleyY + plankRightY) * 0.5 + sag * 0.45;

  const dustT = t >= 0.475 && t < 0.525 ? (t - 0.475) / 0.05 : -1;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          <linearGradient id="bgSlate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.bgMid} />
            <stop offset="76%" stopColor={COLORS.bgDeep} />
            <stop offset="100%" stopColor={COLORS.floor} />
          </linearGradient>
          <filter id="neonCyan" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Locked Static Dark Slate Background */}
        <rect x="0" y="0" width={W} height={H} fill="url(#bgSlate)" />
        <rect x="76" y="180" width="928" height="1300" rx="28" fill={COLORS.bgPanel} opacity="0.45" />
        <line x1="76" y1="540" x2="1004" y2="540" stroke={COLORS.floorLine} strokeWidth="2" opacity="0.45" />
        <line x1="76" y1="1060" x2="1004" y2="1060" stroke={COLORS.floorLine} strokeWidth="2" opacity="0.45" />

        {/* Floor Plane */}
        <rect x="0" y={floorY} width={W} height={H - floorY} fill={COLORS.floor} />
        <line x1="0" y1={floorY} x2={W} y2={floorY} stroke={COLORS.floorLine} strokeWidth="6" />

        {/* Central Pipe + Drip Nozzle */}
        <g>
          <rect x={pipeX - 44} y="180" width="88" height={floorY - 180} fill={COLORS.pipeMid} />
          <rect x={pipeX - 44} y="180" width="24" height={floorY - 180} fill={COLORS.pipeLight} opacity="0.55" />
          <rect x={pipeX + 20} y="180" width="24" height={floorY - 180} fill={COLORS.pipeDark} opacity="0.7" />
          {[360, 740, 1220].map((fy) => (
            <rect key={fy} x={pipeX - 58} y={fy} width="116" height="24" rx="8" fill={COLORS.pipeLight} stroke={COLORS.pipeDark} strokeWidth="4" />
          ))}
          <path d={`M ${pipeX - 44} ${nozzleY - 18} L ${nozzleX} ${nozzleY - 18} L ${nozzleX} ${nozzleY + 8} L ${pipeX - 44} ${nozzleY + 8} Z`} fill={COLORS.pipeMid} />
          <rect x={nozzleX - 8} y={nozzleY - 4} width="26" height="14" rx="4" fill={COLORS.pipeLight} />
          {showDrip && (
            <g transform={`translate(${nozzleX + 5}, ${dripY}) scale(${dripScale})`} filter="url(#neonCyan)">
              <path d="M 0 -16 C 10 -2 12 6 12 10 A 12 12 0 1 1 -12 10 C -12 6 -10 -2 0 -16 Z" fill={COLORS.cyan} />
            </g>
          )}
        </g>

        {/* Side Track + Spring-Loaded Elbow-Tap Return Lever */}
        <g>
          <path
            d={`M ${trackStartX + 35} ${trackStartY + 14} L ${trackMidX} ${trackMidY + 14} L ${switchX} ${switchBaseY - 22}`}
            fill="none"
            stroke={COLORS.pipeDark}
            strokeWidth="26"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${trackStartX + 35} ${trackStartY + 14} L ${trackMidX} ${trackMidY + 14} L ${switchX} ${switchBaseY - 22}`}
            fill="none"
            stroke={tapPulse > 0.05 ? COLORS.cyan : COLORS.pipeLight}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Mechanical Return Lever Arm extending from Side Track to Character's Elbow Zone */}
          <line
            x1={trackMidX + 8}
            y1={trackMidY + 35}
            x2={leverPadX}
            y2={leverPadY}
            stroke={tapPulse > 0.05 ? COLORS.cyan : COLORS.pipeLight}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx={trackMidX + 8} cy={trackMidY + 35} r="12" fill={COLORS.pipeDark} stroke={COLORS.cyan} strokeWidth="3" />
          <circle
            cx={leverPadX}
            cy={leverPadY}
            r="16"
            fill={COLORS.pipeMid}
            stroke={COLORS.cyan}
            strokeWidth="4"
            filter={tapPulse > 0.05 ? 'url(#neonCyan)' : undefined}
          />
          {tapPulse > 0.05 && (
            <circle cx={leverPadX} cy={leverPadY} r={18 + tapPulse * 18} fill="none" stroke={COLORS.cyan} strokeWidth="4" opacity={tapPulse} filter="url(#neonCyan)" />
          )}
        </g>

        {/* Cyan Cable & Guide Pulley */}
        <g>
          <path
            d={`M ${cableStartX} ${cableStartY} Q ${cableMid1X} ${cableMid1Y} ${pulleyX} ${pulleyY} Q ${cableMid2X} ${cableMid2Y} ${plankRightX} ${plankRightY}`}
            fill="none"
            stroke={COLORS.cyan}
            strokeWidth="6"
            strokeLinecap="round"
            filter="url(#neonCyan)"
          />
          <circle cx={pulleyX} cy={pulleyY} r="22" fill={COLORS.pipeMid} stroke={COLORS.cyan} strokeWidth="5" />
          <circle cx={pulleyX} cy={pulleyY} r="7" fill={COLORS.bgDeep} />
        </g>

        {/* Upper-Right Tilted Yellow Plank */}
        <g transform={`translate(${plankPivotX}, ${plankPivotY}) rotate(${plankAngle})`}>
          <rect x={-plankLen * 0.52} y="-18" width={plankLen} height="36" rx="12" fill={COLORS.yellow} />
          <rect x={-plankLen * 0.52} y="2" width={plankLen} height="16" rx="8" fill={COLORS.yellowDark} />
          <circle cx="0" cy="0" r="14" fill={COLORS.pipeDark} stroke={COLORS.yellowLight} strokeWidth="4" />
        </g>

        {/* Rolling Small Yellow Sphere */}
        <g transform={`translate(${sphereX}, ${sphereY}) rotate(${sphereSpin})`}>
          <circle cx="0" cy="0" r="24" fill={COLORS.yellow} />
          <path d="M -18 10 A 24 24 0 0 0 18 10 A 20 20 0 0 1 -18 10 Z" fill={COLORS.yellowDark} />
          <circle cx="-7" cy="-8" r="6" fill={COLORS.yellowLight} />
        </g>

        {/* Lower-Left Cyan Floor Switch + Sliding Cyan Bar + Upright Striker Arm */}
        <g>
          <rect x="260" y={floorY - 24} width="410" height="16" rx="8" fill={COLORS.pipeDark} />
          {/* Sliding Cyan Bar + Upright L-Shaped Striker Arm that physically nudges the Wrench */}
          <g>
            <rect x={barX} y={barY} width="110" height="24" rx="10" fill={COLORS.cyan} filter="url(#neonCyan)" />
            <path
              d={`M ${barX + 94} ${barY + 6} L ${barX + 94} ${strikerTipY} L ${strikerTipX} ${strikerTipY}`}
              fill="none"
              stroke={COLORS.cyan}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#neonCyan)"
            />
            <circle cx={strikerTipX} cy={strikerTipY} r="9" fill="#FFFFFF" />
          </g>
          {/* Switch Housing & Pressure Pad */}
          <rect x={switchX - 58} y={switchBaseY - 26} width="116" height="26" rx="8" fill={COLORS.pipeMid} />
          <rect
            x={switchX - 46}
            y={switchBaseY - 44 + switchPress * 18}
            width="92"
            height="20"
            rx="7"
            fill={COLORS.cyan}
            filter="url(#neonCyan)"
          />
        </g>

        {/* Coral-Red Valve Wheel */}
        <g transform={`translate(${valveCx}, ${valveCy}) rotate(${valveAngle})`}>
          <line x1={-valveR} y1="0" x2={valveR} y2="0" stroke={COLORS.coralDark} strokeWidth="20" strokeLinecap="round" />
          <line x1="0" y1={-valveR} x2="0" y2={valveR} stroke={COLORS.coralDark} strokeWidth="20" strokeLinecap="round" />
          <line x1={-valveR} y1="0" x2={valveR} y2="0" stroke={COLORS.coral} strokeWidth="14" strokeLinecap="round" />
          <line x1="0" y1={-valveR} x2="0" y2={valveR} stroke={COLORS.coral} strokeWidth="14" strokeLinecap="round" />
          <circle cx="0" cy="0" r={valveR} fill="none" stroke={COLORS.coralDark} strokeWidth="24" />
          <circle cx="0" cy="0" r={valveR} fill="none" stroke={COLORS.coral} strokeWidth="16" />
          <path d={`M ${-valveR * 0.7} ${-valveR * 0.7} A ${valveR} ${valveR} 0 0 1 ${valveR * 0.7} ${-valveR * 0.7}`} fill="none" stroke={COLORS.coralLight} strokeWidth="5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="24" fill={COLORS.pipeDark} stroke={COLORS.coralLight} strokeWidth="5" />
          <circle cx="0" cy="0" r="8" fill={COLORS.coral} />
        </g>

        {/* Floor Contact Shadow */}
        <ellipse cx={charCenterX + bendProgress * 22} cy={floorY + 2} rx={96 + bendProgress * 18} ry="14" fill="#070A0F" opacity="0.65" />

        {/* Minimalist Cartoon Character */}
        <g>
          <path
            d={`M ${shoulderX - 24} ${shoulderY + 12} L ${lElbowX} ${lElbowY} L ${lHandX} ${lHandY}`}
            fill="none"
            stroke={COLORS.hoodieDark}
            strokeWidth="34"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={lHandX} cy={lHandY} r="17" fill={COLORS.skin} />

          <path
            d={`M ${hipX - 24} ${hipY} Q ${hipX - 42} ${hipY + 95} ${charCenterX - 38} ${footY - 14}`}
            fill="none"
            stroke={COLORS.hoodieDark}
            strokeWidth="36"
            strokeLinecap="round"
          />
          <path
            d={`M ${hipX + 24} ${hipY} Q ${hipX + 44} ${hipY + 95} ${charCenterX + 38} ${footY - 14}`}
            fill="none"
            stroke={COLORS.hoodie}
            strokeWidth="36"
            strokeLinecap="round"
          />
          <rect x={charCenterX - 64} y={footY - 26} width="54" height="26" rx="12" fill={COLORS.shoe} />
          <rect x={charCenterX + 12} y={footY - 26} width="54" height="26" rx="12" fill={COLORS.shoe} />

          <g transform={`translate(${hipX}, ${hipY}) rotate(${torsoLeanDeg})`}>
            <rect x="-54" y="-168" width="108" height="176" rx="46" fill={COLORS.hoodie} />
            <path d="M 4 -168 L 8 -168 A 46 46 0 0 1 54 -122 L 54 -38 A 46 46 0 0 1 8 8 L 4 8 Z" fill={COLORS.hoodieDark} opacity="0.55" />
            <path d="M -30 -44 Q 0 -32 30 -44 L 34 -16 Q 0 -6 -34 -16 Z" fill={COLORS.hoodieDark} />
            <line x1="-14" y1="-152" x2="-16" y2="-104" stroke={COLORS.cyan} strokeWidth="4" strokeLinecap="round" opacity="0.85" />
            <line x1="14" y1="-152" x2="16" y2="-104" stroke={COLORS.cyan} strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          </g>

          <g transform={`translate(${headX}, ${headY}) rotate(${torsoLeanDeg * 0.45})`}>
            <circle cx="0" cy="0" r="56" fill={COLORS.skin} />
            <path d="M -58 -6 A 58 58 0 0 1 58 -6 Z" fill={COLORS.cap} />
            <rect x="-64" y="-12" width="128" height="15" rx="7" fill={COLORS.hoodie} />
            <path d="M -38 -42 A 46 46 0 0 1 20 -46" fill="none" stroke={COLORS.pipeLight} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
            <g transform="translate(0, 12)">
              <circle cx="-20" cy="0" r="18" fill={COLORS.bgDeep} fillOpacity="0.18" stroke={COLORS.glasses} strokeWidth="5" />
              <circle cx="20" cy="0" r="18" fill={COLORS.bgDeep} fillOpacity="0.18" stroke={COLORS.glasses} strokeWidth="5" />
              <line x1="-2" y1="0" x2="2" y2="0" stroke={COLORS.glasses} strokeWidth="5" />
              {isBlinking ? (
                <>
                  <line x1="-26" y1="0" x2="-14" y2="0" stroke={COLORS.bgDeep} strokeWidth="4" strokeLinecap="round" />
                  <line x1="14" y1="0" x2="26" y2="0" stroke={COLORS.bgDeep} strokeWidth="4" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx={-20 + eyeOffsetX} cy={eyeOffsetY} r={surprisedEyes ? 7.5 : 5.5} fill={COLORS.bgDeep} />
                  <circle cx={20 + eyeOffsetX} cy={eyeOffsetY} r={surprisedEyes ? 7.5 : 5.5} fill={COLORS.bgDeep} />
                  <circle cx={-22 + eyeOffsetX} cy={eyeOffsetY - 2} r="2" fill="#FFFFFF" />
                  <circle cx={18 + eyeOffsetX} cy={eyeOffsetY - 2} r="2" fill="#FFFFFF" />
                </>
              )}
            </g>
          </g>

          {/* Yellow Wrench */}
          <g transform={`translate(${wrenchX}, ${wrenchY}) rotate(${wrenchRot})`}>
            <rect x="-46" y="-9" width="92" height="18" rx="8" fill={COLORS.yellow} />
            <rect x="-46" y="0" width="92" height="9" rx="4" fill={COLORS.yellowDark} />
            <path d="M 38 -18 A 20 20 0 1 1 38 18 L 46 8 L 36 0 L 46 -8 Z" fill={COLORS.yellow} />
            <circle cx="-44" cy="0" r="13" fill={COLORS.yellow} />
            <circle cx="-44" cy="0" r="5" fill={COLORS.bgDeep} />
          </g>

          {/* Front Arm (Right Arm) */}
          <path
            d={`M ${shoulderX + 24} ${shoulderY + 12} L ${rElbowX} ${rElbowY} L ${rHandX} ${rHandY}`}
            fill="none"
            stroke={COLORS.hoodie}
            strokeWidth="34"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={rHandX} cy={rHandY} r="17" fill={COLORS.skin} />
        </g>

        {/* Exact Contact Spark when Striker Arm nudges Wrench */}
        {hitSpark > 0.05 && (
          <circle cx={strikerTipX + 4} cy={strikerTipY} r={10 + hitSpark * 20} fill="none" stroke={COLORS.cyan} strokeWidth="5" opacity={hitSpark} filter="url(#neonCyan)" />
        )}

        {/* Wrench Floor Bounce Dust Puff */}
        {dustT >= 0 && (
          <g opacity={1 - dustT}>
            <circle cx={wrenchFloorX - 24 - dustT * 36} cy={floorY - 10 - dustT * 18} r={10 + dustT * 12} fill={COLORS.yellowLight} opacity="0.6" />
            <circle cx={wrenchFloorX + 24 + dustT * 36} cy={floorY - 8 - dustT * 14} r={8 + dustT * 10} fill={COLORS.cyan} opacity="0.5" />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
