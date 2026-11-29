import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const SHOW_CAPTIONS = false;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CYCLE_FRAMES = 180;
const TOTAL_FRAMES = 900;

const PALETTE = {
  skyTop: '#BFE8FF',
  skyBottom: '#FFF3D6',
  grassLight: '#6BC46D',
  grassDark: '#4FA85A',
  trunk: '#7A4B2A',
  trunkDark: '#5C361B',
  leafDark: '#2F8F4E',
  leafLight: '#3FAE62',
  appleRed: '#E63946',
  appleGreen: '#56C257',
  appleHighlight: '#FF8FA3',
  stem: '#5A3A1E',
  coat: '#2B3A67',
  coatDark: '#1E294B',
  hair: '#F2F2F2',
  skin: '#F3D5C1',
  ink: '#1E222B',
  bookCover: '#8D3B3B',
  bookPage: '#FFF9EC',
  potMetal: '#7D8A99',
  potLight: '#B7C4D3',
  gold: '#FFD166',
} as const;

function seg(
  f: number,
  a: number,
  b: number,
  from: number,
  to: number,
  easing?: (t: number) => number
): number {
  if (b <= a) {
    return f < a ? from : to;
  }
  return interpolate(f, [a, b], [from, to], easing ? { ...CLAMP, easing } : CLAMP);
}

function lerpHex(hexA: string, hexB: string, tRaw: number): string {
  const t = Math.max(0, Math.min(1, tRaw));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * t);
  const rg = Math.round(ag + (bg - ag) * t);
  const rb = Math.round(ab + (bb - ab) * t);
  return `#${((1 << 24) | (rr << 16) | (rg << 8) | rb).toString(16).slice(1)}`;
}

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
  const dist = Math.max(8, Math.min(rawDist, l1 + l2 - 0.5));
  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const elbowAngle = baseAngle + Math.acos(cosA) * bendDir;
  return [sx + Math.cos(elbowAngle) * l1, sy + Math.sin(elbowAngle) * l1];
}

interface AppleKinematics {
  visible: boolean;
  x: number;
  y: number;
  rotDeg: number;
  scaleX: number;
  scaleY: number;
  radius: number;
  shadowScale: number;
  shadowX: number;
}

interface SceneState {
  frame: number;
  f: number;
  cycleIndex: number;
  globalPhase: number;
  canopySway: number;
  treeShakeX: number;
  camZoom: number;
  camShakeX: number;
  camShakeY: number;
  stemSnapped: boolean;
  mainApple: AppleKinematics;
  extraApples: AppleKinematics[];
  growAppleScale: number;
  growAppleColor: string;
  torsoAngleDeg: number;
  headScaleX: number;
  headScaleY: number;
  headBump: number;
  eyeState: 'calm' | 'lookup' | 'wide' | 'spiral' | 'x';
  eyebrowLift: number;
  mouthState: 'calm' | 'o' | 'tongue';
  sweatAlpha: number;
  glassesTiltDeg: number;
  bookOverHead: number;
  rubHeadAmount: number;
  potVisible: boolean;
  potX: number;
  potY: number;
  potRotDeg: number;
  impactProgress: number;
  impactLabel: string;
  dustProgress: number;
  starsAlpha: number;
  zzzAlpha: number;
  leafFlutter: number;
}

function computeFallingApple(
  f: number,
  dropStart: number,
  impactFrame: number,
  startX: number,
  startY: number,
  hitY: number,
  groundY: number,
  rollSpeedPxPerFrame: number,
  variant: number,
  isPrimary: boolean
): AppleKinematics {
  const radius = 34;
  const distY = hitY - startY;

  if (f < dropStart) {
    const wobbleAmp = isPrimary
      ? seg(f, 0, 24, 3, 18, Easing.in(Easing.quad))
      : seg(f, 10, dropStart, 2, 16);
    const wobble = Math.sin((f / 180) * Math.PI * 22) * wobbleAmp;
    return {
      visible: true,
      x: startX + wobble * 0.45,
      y: startY,
      rotDeg: wobble,
      scaleX: 1,
      scaleY: 1,
      radius,
      shadowScale: 0.25,
      shadowX: startX,
    };
  }

  if (f < impactFrame) {
    const u = seg(f, dropStart, impactFrame, 0, 1);
    const y = startY + distY * u * u;
    const stretch = 1 + u * 0.22;
    return {
      visible: true,
      x: startX,
      y,
      rotDeg: u * 28,
      scaleX: 1 / Math.sqrt(stretch),
      scaleY: stretch,
      radius,
      shadowScale: 0.25 + u * 0.75,
      shadowX: startX,
    };
  }

  // Variant 1 primary apple: double hit (bounces up off head and lands again at f=64)
  if (isPrimary && variant === 1 && f < 64) {
    const u = seg(f, 52, 64, 0, 1);
    const arcY = hitY - Math.sin(u * Math.PI) * 165;
    return {
      visible: true,
      x: startX + u * 6,
      y: arcY,
      rotDeg: 28 + u * 110,
      scaleX: 1.05,
      scaleY: 0.95,
      radius,
      shadowScale: 0.9,
      shadowX: startX,
    };
  }

  // Variant 2 primary apple: bounces off book onto lap (f52..68), then rolls off lap to right
  if (isPrimary && variant === 2 && f < 78) {
    const u = seg(f, 52, 68, 0, 1);
    const x = startX + u * 85;
    const y = seg(f, 52, 68, hitY - 40, groundY - 75) - Math.sin(u * Math.PI) * 130;
    return {
      visible: true,
      x,
      y,
      rotDeg: 28 + u * 160,
      scaleX: 1,
      scaleY: 1,
      radius,
      shadowScale: 0.85,
      shadowX: x,
    };
  }

  const bStart = isPrimary && variant === 1 ? 64 : isPrimary && variant === 2 ? 78 : impactFrame;
  const b1Dur = 18;
  const b2Dur = 12;
  const tAfter = f - bStart;

  if (tAfter < b1Dur) {
    const u = tAfter / b1Dur;
    const x = startX + (isPrimary && variant === 2 ? 85 : 0) + u * 130;
    const baseLine = seg(tAfter, 0, b1Dur, isPrimary && variant === 2 ? groundY - 75 : hitY, groundY - radius);
    const arc = Math.sin(u * Math.PI) * 170;
    return {
      visible: true,
      x,
      y: baseLine - arc,
      rotDeg: 40 + u * 180,
      scaleX: 1.06,
      scaleY: 0.94,
      radius,
      shadowScale: Math.max(0.4, 1 - arc / 320),
      shadowX: x,
    };
  }

  if (tAfter < b1Dur + b2Dur) {
    const u = (tAfter - b1Dur) / b2Dur;
    const x0 = startX + (isPrimary && variant === 2 ? 85 : 0) + 130;
    const x = x0 + u * 85;
    const arc = Math.sin(u * Math.PI) * 85;
    return {
      visible: true,
      x,
      y: groundY - radius - arc,
      rotDeg: 220 + u * 120,
      scaleX: 1.04,
      scaleY: 0.96,
      radius,
      shadowScale: Math.max(0.55, 1 - arc / 260),
      shadowX: x,
    };
  }

  const rollFrames = tAfter - (b1Dur + b2Dur);
  const xStartRoll = startX + (isPrimary && variant === 2 ? 85 : 0) + 215;
  const distRolled = rollFrames * rollSpeedPxPerFrame;
  const x = xStartRoll + distRolled;
  const rotDeg = 340 + (distRolled / radius) * (180 / Math.PI);
  return {
    visible: x < 1180,
    x,
    y: groundY - radius,
    rotDeg,
    scaleX: 1,
    scaleY: 1,
    radius,
    shadowScale: 1,
    shadowX: x,
  };
}

function computeSceneState(frame: number): SceneState {
  const shifted = (frame + 12) % TOTAL_FRAMES;
  const f = shifted % CYCLE_FRAMES;
  const cycleIndex = Math.floor(shifted / CYCLE_FRAMES) % 5;
  const globalPhase = (frame % TOTAL_FRAMES) / TOTAL_FRAMES;

  const canopySway = Math.sin((f / CYCLE_FRAMES) * Math.PI * 2) * 10;
  const treeShakeX =
    cycleIndex === 4 && f >= 8 && f <= 58
      ? Math.sin(f * 2.2) * seg(f, 8, 58, 12, 0)
      : f < 28
        ? Math.sin(f * 1.9) * seg(f, 0, 28, 1, 5)
        : 0;

  const hit1 = f >= 52 && f < 62 ? seg(f, 52, 62, 1, 0) : 0;
  const hit2 =
    (cycleIndex === 1 && f >= 64 && f < 74) || (cycleIndex === 4 && f >= 62 && f < 72)
      ? seg(f, cycleIndex === 1 ? 64 : 62, cycleIndex === 1 ? 74 : 72, 1, 0)
      : 0;
  const hit3 = cycleIndex === 4 && f >= 72 && f < 82 ? seg(f, 72, 82, 1, 0) : 0;
  const shakeEnv = Math.max(hit1, hit2, hit3);

  const camShakeX = Math.sin(f * 3.7) * 6 * shakeEnv;
  const camShakeY = Math.cos(f * 4.3) * 6 * shakeEnv;
  const camZoom =
    1 +
    0.04 *
      Math.max(
        f >= 52 && f < 62 ? Math.sin(seg(f, 52, 62, 0, Math.PI)) : 0,
        cycleIndex === 1 && f >= 64 && f < 74 ? Math.sin(seg(f, 64, 74, 0, Math.PI)) : 0,
        cycleIndex === 4 && f >= 62 && f < 72 ? Math.sin(seg(f, 62, 72, 0, Math.PI)) : 0
      );

  const groundY = 1420;
  const headHitY = 1135;
  const stemSnapped = f >= 24 && f < 100;

  const mainApple = computeFallingApple(
    f,
    30,
    52,
    560,
    700,
    cycleIndex === 2 ? headHitY - 45 : headHitY,
    groundY,
    9.5,
    cycleIndex,
    true
  );

  const extraApples: AppleKinematics[] =
    cycleIndex === 4
      ? [
          computeFallingApple(f, 40, 62, 515, 725, headHitY + 10, groundY, 10.5, 4, false),
          computeFallingApple(f, 50, 72, 605, 715, headHitY + 15, groundY, 11.2, 4, false),
        ]
      : [];

  const growT = f >= 100 && f <= 150 ? seg(f, 100, 150, 0, 1, Easing.out(Easing.back(1.3))) : f > 150 ? 1 : 0;
  const growAppleScale = f >= 100 && f < 179 ? Math.max(0.1, growT) : 0;
  const growAppleColor = lerpHex(
    PALETTE.appleGreen,
    PALETTE.appleRed,
    seg(f, 105, 148, 0, 1)
  );

  // Faint torso angle (0 -> 80 deg about hips, with small ground rebound)
  const faintStart = cycleIndex === 1 ? 66 : 56;
  const maxFaintDeg = cycleIndex === 2 ? 24 : 80;
  let torsoAngleDeg = 0;
  if (f >= faintStart && f < 90) {
    const down = seg(f, faintStart, 84, 0, maxFaintDeg, Easing.in(Easing.cubic));
    const rebound = f >= 84 ? -Math.sin(seg(f, 84, 90, 0, Math.PI)) * (cycleIndex === 2 ? 4 : 8) : 0;
    torsoAngleDeg = down + rebound;
  } else if (f >= 90 && f < 140) {
    torsoAngleDeg = maxFaintDeg;
  } else if (f >= 140 && f < 170) {
    const up = seg(f, 140, 166, maxFaintDeg, 0, Easing.out(Easing.cubic));
    const dizzy = Math.sin(seg(f, 152, 170, 0, Math.PI * 3)) * seg(f, 152, 170, 6, 0);
    torsoAngleDeg = up + dizzy;
  }

  // Head squash & overshoot on impact
  let headScaleY = 1;
  if (f >= 52 && f < 64) {
    headScaleY =
      f < 56
        ? seg(f, 52, 56, 0.8, 1.12, Easing.out(Easing.quad))
        : seg(f, 56, 64, 1.12, 1, Easing.out(Easing.quad));
  } else if (cycleIndex === 1 && f >= 64 && f < 74) {
    headScaleY =
      f < 68
        ? seg(f, 64, 68, 0.8, 1.1, Easing.out(Easing.quad))
        : seg(f, 68, 74, 1.1, 1);
  }
  const headScaleX = 1 / Math.sqrt(headScaleY);

  const headBump =
    cycleIndex === 2
      ? 0
      : f >= 54 && f < 168
        ? Math.min(seg(f, 54, 62, 0, 1, Easing.out(Easing.back(2))), seg(f, 156, 168, 1, 0))
        : 0;

  let eyeState: SceneState['eyeState'] = 'calm';
  if (f < 30 || f >= 170) {
    eyeState = 'lookup';
  } else if (f < 52) {
    eyeState = 'wide';
  } else if (f < 74) {
    eyeState = 'spiral';
  } else if (f < 145) {
    eyeState = cycleIndex === 2 ? 'spiral' : 'x';
  } else {
    eyeState = 'calm';
  }

  const eyebrowLift = f < 30 || f >= 170 ? 8 : f < 52 ? 14 : 0;
  const mouthState: SceneState['mouthState'] =
    f >= 32 && f < 56 ? 'o' : f >= 86 && f < 142 && cycleIndex !== 2 ? 'tongue' : 'calm';
  const sweatAlpha = f >= 6 && f < 46 ? Math.sin(seg(f, 6, 46, 0, Math.PI)) : 0;

  const glassesTiltDeg =
    f >= 52 && f < 156
      ? 14
      : f >= 156 && f < 168
        ? seg(f, 156, 168, 14, 0, Easing.out(Easing.cubic))
        : 0;

  const bookOverHead =
    cycleIndex === 2
      ? f >= 34 && f < 66
        ? Math.min(seg(f, 34, 44, 0, 1, Easing.out(Easing.quad)), seg(f, 58, 66, 1, 0))
        : 0
      : 0;

  const rubHeadAmount =
    f >= 146 && f < 168
      ? Math.min(seg(f, 146, 152, 0, 1), seg(f, 162, 168, 1, 0))
      : 0;

  // Variant 3: cooking pot helmet
  const potVisible = cycleIndex === 3 && f >= 8 && f < 105;
  let potX = 560;
  let potY = 1110;
  let potRotDeg = 0;
  if (cycleIndex === 3 && f < 22) {
    potY = seg(f, 8, 22, 980, 1110, Easing.out(Easing.bounce));
  } else if (cycleIndex === 3 && f >= 52) {
    const pu = seg(f, 52, 105, 0, 1);
    potX = 560 + pu * 620;
    potY = 1110 - Math.sin(pu * Math.PI) * 460 + pu * 260;
    potRotDeg = pu * 540;
  }

  const impactProgress =
    f >= 52 && f < 66
      ? seg(f, 52, 66, 0, 1)
      : cycleIndex === 1 && f >= 64 && f < 78
        ? seg(f, 64, 78, 0, 1)
        : cycleIndex === 4 && f >= 62 && f < 76
          ? seg(f, 62, 76, 0, 1)
          : -1;
  const impactLabel = cycleIndex === 3 ? 'CLANG!' : 'BONK!';

  const dustStart = cycleIndex === 4 ? 72 : 82;
  const dustProgress =
    cycleIndex === 2
      ? -1
      : f >= dustStart && f < dustStart + 26
        ? seg(f, dustStart, dustStart + 26, 0, 1)
        : -1;

  const starsAlpha =
    f >= 88 && f < 146
      ? Math.min(seg(f, 88, 96, 0, 1), seg(f, 136, 146, 1, 0))
      : 0;
  const zzzAlpha =
    cycleIndex === 2
      ? 0
      : f >= 94 && f < 140
        ? Math.min(seg(f, 94, 102, 0, 1), seg(f, 132, 140, 1, 0))
        : 0;

  const leafFlutter =
    f < 30 ? seg(f, 0, 30, 0.4, 1) : f >= 100 && f <= 150 ? 0.6 : 0.15;

  return {
    frame,
    f,
    cycleIndex,
    globalPhase,
    canopySway,
    treeShakeX,
    camZoom,
    camShakeX,
    camShakeY,
    stemSnapped,
    mainApple,
    extraApples,
    growAppleScale,
    growAppleColor,
    torsoAngleDeg,
    headScaleX,
    headScaleY,
    headBump,
    eyeState,
    eyebrowLift,
    mouthState,
    sweatAlpha,
    glassesTiltDeg,
    bookOverHead,
    rubHeadAmount,
    potVisible,
    potX,
    potY,
    potRotDeg,
    impactProgress,
    impactLabel,
    dustProgress,
    starsAlpha,
    zzzAlpha,
    leafFlutter,
  };
}

const AppleShape: React.FC<{
  x: number;
  y: number;
  rotDeg: number;
  scaleX: number;
  scaleY: number;
  color: string;
}> = ({ x, y, rotDeg, scaleX, scaleY, color }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotDeg}) scale(${scaleX}, ${scaleY})`}>
    <path
      d="M 0 -30 C 24 -38 38 -12 34 12 C 30 32 12 38 0 32 C -12 38 -30 32 -34 12 C -38 -12 -24 -38 0 -30 Z"
      fill={color}
      stroke={PALETTE.ink}
      strokeWidth={4}
    />
    <ellipse cx={-12} cy={-10} rx={7} ry={12} fill={PALETTE.appleHighlight} opacity={0.65} transform="rotate(-18 -12 -10)" />
    <path d="M 0 -30 Q 4 -44 10 -48" fill="none" stroke={PALETTE.stem} strokeWidth={5} strokeLinecap="round" />
    <path d="M 4 -40 Q 20 -50 24 -36 Q 12 -30 4 -40 Z" fill={PALETTE.leafLight} stroke={PALETTE.ink} strokeWidth={2.5} />
  </g>
);

const WorldBackdrop: React.FC<{ s: SceneState }> = ({ s }) => {
  const sunRot = s.globalPhase * 360;
  const cloud1X = ((s.globalPhase * 1080 + 140) % 1320) - 160;
  const cloud2X = ((s.globalPhase * 1080 + 740) % 1320) - 160;
  const bird1X = ((s.globalPhase * 1080 * 2 + 120) % 1280) - 100;
  const bird1Y = 350 + Math.sin(s.globalPhase * Math.PI * 8) * 28;
  const bird2X = ((s.globalPhase * 1080 * 2 + 210) % 1280) - 100;
  const bird2Y = 405 + Math.cos(s.globalPhase * Math.PI * 8) * 24;
  const wingFlap = Math.sin(s.globalPhase * Math.PI * 40) * 10;

  return (
    <g>
      <defs>
        <linearGradient id="newtonSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.skyTop} />
          <stop offset="100%" stopColor={PALETTE.skyBottom} />
        </linearGradient>
        <linearGradient id="newtonGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PALETTE.grassLight} />
          <stop offset="100%" stopColor={PALETTE.grassDark} />
        </linearGradient>
      </defs>

      <rect x={-80} y={-80} width={1240} height={2080} fill="url(#newtonSky)" />

      {/* Rotating Sun */}
      <g transform={`translate(870, 260) rotate(${sunRot})`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1={0}
            y1={-105}
            x2={0}
            y2={-76}
            stroke={PALETTE.gold}
            strokeWidth={8}
            strokeLinecap="round"
            transform={`rotate(${i * 30})`}
          />
        ))}
        <circle cx={0} cy={0} r={62} fill={PALETTE.gold} />
      </g>

      {/* Drifting Clouds */}
      <g transform={`translate(${cloud1X}, 290)`} opacity={0.92}>
        <ellipse cx={0} cy={0} rx={78} ry={34} fill="#FFFFFF" />
        <circle cx={-36} cy={-14} r={34} fill="#FFFFFF" />
        <circle cx={26} cy={-18} r={40} fill="#FFFFFF" />
      </g>
      <g transform={`translate(${cloud2X}, 440)`} opacity={0.85}>
        <ellipse cx={0} cy={0} rx={64} ry={28} fill="#FFFFFF" />
        <circle cx={-26} cy={-10} r={28} fill="#FFFFFF" />
        <circle cx={22} cy={-14} r={32} fill="#FFFFFF" />
      </g>

      {/* 2 Looping Birds */}
      <path
        d={`M ${bird1X - 18} ${bird1Y + wingFlap} Q ${bird1X - 8} ${bird1Y - 10} ${bird1X} ${bird1Y} Q ${bird1X + 8} ${bird1Y - 10} ${bird1X + 18} ${bird1Y + wingFlap}`}
        fill="none"
        stroke={PALETTE.ink}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d={`M ${bird2X - 14} ${bird2Y - wingFlap * 0.8} Q ${bird2X - 6} ${bird2Y - 8} ${bird2X} ${bird2Y} Q ${bird2X + 6} ${bird2Y - 8} ${bird2X + 14} ${bird2Y - wingFlap * 0.8}`}
        fill="none"
        stroke={PALETTE.ink}
        strokeWidth={3.5}
        strokeLinecap="round"
      />

      {/* Rolling Hill & Ground */}
      <path d="M -80 1440 Q 280 1280 620 1380 T 1160 1350 L 1160 2000 L -80 2000 Z" fill="#82D17E" />
      <path d="M -80 1415 Q 540 1380 1160 1425 L 1160 2000 L -80 2000 Z" fill="url(#newtonGrass)" />

      {/* Soft Shadow Under Tree */}
      <ellipse cx={430} cy={1450} rx={360} ry={44} fill="#31753A" opacity={0.42} />

      {/* Grass Tufts & Flowers */}
      {[140, 290, 780, 920].map((gx, i) => (
        <g key={i} transform={`translate(${gx}, ${1460 + (i % 2) * 35})`}>
          <path d="M -14 0 Q -10 -22 -18 -30 M 0 0 Q 2 -26 0 -36 M 14 0 Q 10 -20 18 -28" fill="none" stroke="#2F7D3E" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      {[
        { x: 210, y: 1540, c: '#FFD166' },
        { x: 830, y: 1510, c: '#FF8FA3' },
        { x: 940, y: 1575, c: '#FFFFFF' },
      ].map((fl, i) => (
        <g key={i} transform={`translate(${fl.x}, ${fl.y})`}>
          <line x1={0} y1={0} x2={0} y2={26} stroke="#2F7D3E" strokeWidth={4} />
          <circle cx={0} cy={-4} r={10} fill={fl.c} />
          <circle cx={0} cy={-4} r={4} fill="#F4A261" />
        </g>
      ))}

      {/* Big Apple Tree on the Left */}
      <g transform={`translate(${s.treeShakeX}, 0)`}>
        {/* Trunk & Roots */}
        <path
          d="M 110 1480 Q 190 1430 220 1300 L 245 720 L 395 720 L 420 1310 Q 455 1420 535 1465 L 110 1480 Z"
          fill={PALETTE.trunk}
          stroke={PALETTE.ink}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Bark Lines */}
        <path d="M 275 860 Q 290 1050 270 1290" fill="none" stroke={PALETTE.trunkDark} strokeWidth={7} strokeLinecap="round" />
        <path d="M 335 810 Q 320 1020 345 1330" fill="none" stroke={PALETTE.trunkDark} strokeWidth={6} strokeLinecap="round" />
        <path d="M 378 960 Q 385 1130 400 1300" fill="none" stroke={PALETTE.trunkDark} strokeWidth={5} strokeLinecap="round" />

        {/* Long Branch Reaching Over Newton at (560, 700) */}
        <path
          d="M 365 780 Q 465 705 630 675 Q 645 685 628 704 Q 485 745 385 845 Z"
          fill={PALETTE.trunk}
          stroke={PALETTE.ink}
          strokeWidth={5}
          strokeLinejoin="round"
        />

        {/* Stem at (560, 685) */}
        <line
          x1={560}
          y1={682}
          x2={560}
          y2={s.stemSnapped ? 694 : 700}
          stroke={PALETTE.stem}
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Swaying Canopy Circles */}
        <g transform={`translate(${s.canopySway}, 0)`}>
          <circle cx={210} cy={590} r={175} fill={PALETTE.leafDark} stroke={PALETTE.ink} strokeWidth={5} />
          <circle cx={400} cy={510} r={190} fill={PALETTE.leafDark} stroke={PALETTE.ink} strokeWidth={5} />
          <circle cx={590} cy={550} r={155} fill={PALETTE.leafDark} stroke={PALETTE.ink} strokeWidth={5} />
          <circle cx={290} cy={430} r={165} fill={PALETTE.leafLight} />
          <circle cx={470} cy={455} r={150} fill={PALETTE.leafLight} />
          <circle cx={615} cy={520} r={115} fill={PALETTE.leafLight} />
          <circle cx={195} cy={565} r={120} fill={PALETTE.leafLight} />
          {/* Background decorative apples in canopy */}
          <circle cx={260} cy={510} r={20} fill={PALETTE.appleRed} stroke={PALETTE.ink} strokeWidth={3} />
          <circle cx={420} cy={420} r={18} fill={PALETTE.appleRed} stroke={PALETTE.ink} strokeWidth={3} />
          <circle cx={340} cy={610} r={19} fill={PALETTE.appleRed} stroke={PALETTE.ink} strokeWidth={3} />
        </g>

        {/* Falling Leaves (periodic over 180 frames) */}
        {[0, 1, 2].map((i) => {
          const lf = (s.f + i * 55) % 180;
          const lx = 480 + i * 95 + Math.sin(lf * 0.14 + i) * 45 * s.leafFlutter;
          const ly = 660 + (lf / 180) * 760;
          const alpha = lf < 160 ? 0.9 : seg(lf, 160, 180, 0.9, 0);
          return (
            <ellipse
              key={i}
              cx={lx}
              cy={ly}
              rx={14}
              ry={7}
              fill={PALETTE.leafLight}
              stroke={PALETTE.ink}
              strokeWidth={2}
              opacity={alpha}
              transform={`rotate(${lf * 4 + i * 60} ${lx} ${ly})`}
            />
          );
        })}
      </g>
    </g>
  );
};

const ApplesAndEffects: React.FC<{ s: SceneState }> = ({ s }) => {
  const starOrbit = (s.f / 180) * Math.PI * 6;
  return (
    <g>
      {/* Growing New Apple at Stem (f100..150) */}
      {s.growAppleScale > 0 && (
        <AppleShape
          x={560}
          y={700}
          rotDeg={0}
          scaleX={s.growAppleScale}
          scaleY={s.growAppleScale}
          color={s.growAppleColor}
        />
      )}

      {/* Main Apple Shadow & Body */}
      {s.mainApple.visible && (
        <>
          <ellipse
            cx={s.mainApple.shadowX}
            cy={1426}
            rx={34 * s.mainApple.shadowScale}
            ry={10 * s.mainApple.shadowScale}
            fill="#24592B"
            opacity={0.45}
          />
          <AppleShape
            x={s.mainApple.x}
            y={s.mainApple.y}
            rotDeg={s.mainApple.rotDeg}
            scaleX={s.mainApple.scaleX}
            scaleY={s.mainApple.scaleY}
            color={PALETTE.appleRed}
          />
        </>
      )}

      {/* Variant 4 Finale Extra Apples */}
      {s.extraApples.map((ap, idx) =>
        ap.visible ? (
          <g key={idx}>
            <ellipse cx={ap.shadowX} cy={1426} rx={32 * ap.shadowScale} ry={9 * ap.shadowScale} fill="#24592B" opacity={0.4} />
            <AppleShape x={ap.x} y={ap.y} rotDeg={ap.rotDeg} scaleX={ap.scaleX} scaleY={ap.scaleY} color={PALETTE.appleRed} />
          </g>
        ) : null
      )}

      {/* Impact Shockwave Ring & BONK/CLANG Comic Burst */}
      {s.impactProgress >= 0 && (
        <g transform="translate(560, 1120)">
          <circle
            cx={0}
            cy={0}
            r={30 + s.impactProgress * 120}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={8 * (1 - s.impactProgress)}
            opacity={1 - s.impactProgress}
          />
          <polygon
            points="0,-95 24,-35 86,-62 42,-12 96,18 32,26 54,84 0,42 -54,84 -32,26 -96,18 -42,-12 -86,-62 -24,-35"
            fill={PALETTE.gold}
            stroke={PALETTE.ink}
            strokeWidth={5}
            transform={`scale(${0.65 + Math.sin(s.impactProgress * Math.PI) * 0.45})`}
            opacity={1 - s.impactProgress * 0.7}
          />
          <text
            x={0}
            y={14}
            textAnchor="middle"
            fontSize={48}
            fontWeight="900"
            fontFamily="sans-serif"
            fill={PALETTE.appleRed}
            stroke={PALETTE.ink}
            strokeWidth={2.5}
            opacity={1 - s.impactProgress * 0.8}
          >
            {s.impactLabel}
          </text>
        </g>
      )}

      {/* Faint Contact Dust Puff */}
      {s.dustProgress >= 0 && (
        <g opacity={1 - s.dustProgress}>
          {[-45, 0, 45, 95].map((dx, i) => (
            <circle
              key={i}
              cx={690 + dx + s.dustProgress * (dx * 0.8)}
              cy={1410 - s.dustProgress * (35 + i * 12)}
              r={26 + s.dustProgress * (s.cycleIndex === 4 ? 42 : 24)}
              fill="#EFE7D6"
            />
          ))}
        </g>
      )}

      {/* Orbiting Dizzy Stars */}
      {s.starsAlpha > 0.01 && (
        <g transform="translate(745, 1300)" opacity={s.starsAlpha}>
          {[0, 1, 2].map((i) => {
            const ang = starOrbit + (i * Math.PI * 2) / 3;
            const sx = Math.cos(ang) * 62;
            const sy = Math.sin(ang) * 20;
            return (
              <polygon
                key={i}
                points="0,-16 5,-5 16,-5 7,3 10,15 0,8 -10,15 -7,3 -16,-5 -5,-5"
                fill={PALETTE.gold}
                stroke={PALETTE.ink}
                strokeWidth={2.5}
                transform={`translate(${sx}, ${sy})`}
              />
            );
          })}
        </g>
      )}

      {/* Floating Z z z */}
      {s.zzzAlpha > 0.01 && (
        <g opacity={s.zzzAlpha} fontFamily="sans-serif" fontWeight="900" fill="#2B3A67" stroke="#FFFFFF" strokeWidth={2}>
          {[0, 1, 2].map((i) => {
            const lift = ((s.f - 94 + i * 16) % 45) * 2.6;
            return (
              <text key={i} x={770 + i * 24} y={1280 - lift} fontSize={48 - i * 4}>
                Z
              </text>
            );
          })}
        </g>
      )}
    </g>
  );
};

const NewtonCharacter: React.FC<{ s: SceneState }> = ({ s }) => {
  const hipX = 540;
  const hipY = 1385;
  const rad = (s.torsoAngleDeg * Math.PI) / 180;

  // Shoulder & Head computed from hip pivot (rotates 0 -> 80deg on faint)
  const shoulderX = hipX + Math.sin(rad) * 165;
  const shoulderY = hipY - Math.cos(rad) * 165;
  const headX = hipX + Math.sin(rad) * 245;
  const headY = hipY - Math.cos(rad) * 245;

  // Book position: on lap by default, held over head in variant 2
  const lapBookX = 630;
  const lapBookY = 1350;
  const bookX = lapBookX + (headX - lapBookX) * s.bookOverHead;
  const bookY = lapBookY + (headY - 82 - lapBookY) * s.bookOverHead;

  // 2-bone IK hand targets
  const lHandX = s.bookOverHead > 0.01 ? bookX - 38 : hipX + 68;
  const lHandY = s.bookOverHead > 0.01 ? bookY + 8 : hipY - 38;

  const rubX = headX + Math.sin(s.f * 0.9) * 14;
  const rubY = headY - 58;
  const rHandRestX = s.bookOverHead > 0.01 ? bookX + 38 : hipX + 108;
  const rHandRestY = s.bookOverHead > 0.01 ? bookY + 8 : hipY - 32;
  const rHandX = rHandRestX + (rubX - rHandRestX) * s.rubHeadAmount;
  const rHandY = rHandRestY + (rubY - rHandRestY) * s.rubHeadAmount;

  const [lElbowX, lElbowY] = solve2BoneIK(shoulderX - 10, shoulderY + 12, lHandX, lHandY, 92, 88, 1);
  const [rElbowX, rElbowY] = solve2BoneIK(shoulderX + 14, shoulderY + 12, rHandX, rHandY, 92, 88, -1);

  const eyeLookY = s.eyeState === 'lookup' ? -8 : s.eyeState === 'wide' ? -4 : 0;

  return (
    <g>
      {/* Back Arm */}
      <path
        d={`M ${shoulderX - 10} ${shoulderY + 12} L ${lElbowX} ${lElbowY} L ${lHandX} ${lHandY}`}
        fill="none"
        stroke={PALETTE.coatDark}
        strokeWidth={28}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lHandX} cy={lHandY} r={16} fill={PALETTE.skin} stroke={PALETTE.ink} strokeWidth={3.5} />

      {/* Seated Legs Forward */}
      <path
        d={`M ${hipX} ${hipY} L ${hipX + 130} ${hipY + 18} L ${hipX + 215} ${hipY + 34}`}
        fill="none"
        stroke={PALETTE.coatDark}
        strokeWidth={34}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${hipX + 6} ${hipY + 6} L ${hipX + 124} ${hipY + 26} L ${hipX + 195} ${hipY + 38}`}
        fill="none"
        stroke={PALETTE.coat}
        strokeWidth={32}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Shoes */}
      <ellipse cx={hipX + 225} cy={hipY + 26} rx={26} ry={15} fill={PALETTE.ink} />
      <ellipse cx={hipX + 205} cy={hipY + 32} rx={26} ry={15} fill={PALETTE.ink} />

      {/* Coat Torso + Cravat rotating around Hips */}
      <g transform={`translate(${hipX}, ${hipY}) rotate(${s.torsoAngleDeg})`}>
        <path
          d="M -46 12 L -36 -172 Q 0 -190 36 -172 L 50 12 Z"
          fill={PALETTE.coat}
          stroke={PALETTE.ink}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* White Cravat */}
        <polygon points="-14,-170 14,-170 20,-130 0,-116 -20,-130" fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={3.5} />
        <circle cx={0} cy={-95} r={5} fill={PALETTE.gold} />
        <circle cx={0} cy={-62} r={5} fill={PALETTE.gold} />
      </g>

      {/* Head with Wild White Curly Hair, Glasses, Expressions & Bump */}
      <g
        transform={`translate(${headX}, ${headY}) rotate(${s.torsoAngleDeg * 0.85}) scale(${s.headScaleX}, ${s.headScaleY})`}
      >
        {/* Back Curly Hair */}
        {[
          [-56, -12, 28],
          [-64, 18, 26],
          [-50, 44, 24],
          [56, -12, 28],
          [64, 18, 26],
          [50, 44, 24],
          [-34, -48, 26],
          [34, -48, 26],
          [0, -56, 28],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={PALETTE.hair} stroke={PALETTE.ink} strokeWidth={4} />
        ))}

        {/* Red Cartoon Bump */}
        {s.headBump > 0.01 && (
          <ellipse
            cx={4}
            cy={-66 - s.headBump * 16}
            rx={22 * s.headBump}
            ry={24 * s.headBump}
            fill={PALETTE.appleRed}
            stroke={PALETTE.ink}
            strokeWidth={4}
          />
        )}

        {/* Face */}
        <circle cx={0} cy={0} r={54} fill={PALETTE.skin} stroke={PALETTE.ink} strokeWidth={5} />

        {/* Eyebrows */}
        <path
          d={`M -30 ${-24 - s.eyebrowLift} Q -18 ${-30 - s.eyebrowLift} -6 ${-22 - s.eyebrowLift}`}
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <path
          d={`M 6 ${-22 - s.eyebrowLift} Q 18 ${-30 - s.eyebrowLift} 30 ${-24 - s.eyebrowLift}`}
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth={4.5}
          strokeLinecap="round"
        />

        {/* Eyes */}
        {s.eyeState === 'spiral' ? (
          <g stroke={PALETTE.ink} strokeWidth={3.5} fill="none">
            <circle cx={-18} cy={-4} r={10} />
            <circle cx={-18} cy={-4} r={4} />
            <circle cx={18} cy={-4} r={10} />
            <circle cx={18} cy={-4} r={4} />
          </g>
        ) : s.eyeState === 'x' ? (
          <g stroke={PALETTE.ink} strokeWidth={4.5} strokeLinecap="round">
            <line x1={-25} y1={-11} x2={-11} y2={3} />
            <line x1={-11} y1={-11} x2={-25} y2={3} />
            <line x1={11} y1={-11} x2={25} y2={3} />
            <line x1={25} y1={-11} x2={11} y2={3} />
          </g>
        ) : (
          <g>
            <circle cx={-18} cy={-4} r={s.eyeState === 'wide' ? 11 : 7} fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={3} />
            <circle cx={18} cy={-4} r={s.eyeState === 'wide' ? 11 : 7} fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={3} />
            <circle cx={-18} cy={-4 + eyeLookY * 0.5} r={4.5} fill={PALETTE.ink} />
            <circle cx={18} cy={-4 + eyeLookY * 0.5} r={4.5} fill={PALETTE.ink} />
          </g>
        )}

        {/* Tiny Glasses */}
        <g transform={`rotate(${s.glassesTiltDeg})`}>
          <circle cx={-18} cy={-4} r={16} fill="#FFFFFF" fillOpacity={0.18} stroke={PALETTE.ink} strokeWidth={4} />
          <circle cx={18} cy={-4} r={16} fill="#FFFFFF" fillOpacity={0.18} stroke={PALETTE.ink} strokeWidth={4} />
          <line x1={-2} y1={-4} x2={2} y2={-4} stroke={PALETTE.ink} strokeWidth={4} />
        </g>

        {/* Mouth / Tongue */}
        {s.mouthState === 'o' ? (
          <ellipse cx={0} cy={24} rx={11} ry={14} fill={PALETTE.ink} />
        ) : s.mouthState === 'tongue' ? (
          <g>
            <path d="M -14 22 Q 0 28 14 22" fill="none" stroke={PALETTE.ink} strokeWidth={4} strokeLinecap="round" />
            <path d="M -4 25 Q 4 46 14 26 Z" fill="#FF6B81" stroke={PALETTE.ink} strokeWidth={3} />
          </g>
        ) : (
          <path d="M -12 24 Q 0 30 12 24" fill="none" stroke={PALETTE.ink} strokeWidth={4} strokeLinecap="round" />
        )}

        {/* Sweat Drop */}
        {s.sweatAlpha > 0.01 && (
          <path
            d="M 46 -28 C 52 -18 54 -10 46 -10 C 38 -10 40 -18 46 -28 Z"
            fill="#56CCF2"
            stroke={PALETTE.ink}
            strokeWidth={2.5}
            opacity={s.sweatAlpha}
          />
        )}
      </g>

      {/* Open Book */}
      <g transform={`translate(${bookX}, ${bookY}) rotate(${s.bookOverHead > 0.5 ? 0 : -8})`}>
        <polygon points="-56,8 0,16 56,8 48,-18 0,-10 -48,-18" fill={PALETTE.bookCover} stroke={PALETTE.ink} strokeWidth={4} />
        <polygon points="-48,2 0,10 48,2 42,-16 0,-8 -42,-16" fill={PALETTE.bookPage} stroke={PALETTE.ink} strokeWidth={3} />
        <line x1={0} y1={-8} x2={0} y2={12} stroke={PALETTE.ink} strokeWidth={3} />
      </g>

      {/* Front Arm */}
      <path
        d={`M ${shoulderX + 14} ${shoulderY + 12} L ${rElbowX} ${rElbowY} L ${rHandX} ${rHandY}`}
        fill="none"
        stroke={PALETTE.coat}
        strokeWidth={28}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={rHandX} cy={rHandY} r={16} fill={PALETTE.skin} stroke={PALETTE.ink} strokeWidth={3.5} />

      {/* Variant 3: Cooking-Pot Helmet */}
      {s.potVisible && (
        <g transform={`translate(${s.potX}, ${s.potY}) rotate(${s.potRotDeg})`}>
          <rect x={-62} y={-54} width={124} height={68} rx={12} fill={PALETTE.potMetal} stroke={PALETTE.ink} strokeWidth={5} />
          <rect x={-48} y={-44} width={22} height={48} rx={6} fill={PALETTE.potLight} opacity={0.7} />
          <rect x={-76} y={-28} width={16} height={14} rx={4} fill={PALETTE.ink} />
          <rect x={60} y={-28} width={16} height={14} rx={4} fill={PALETTE.ink} />
          <rect x={-72} y={8} width={144} height={14} rx={6} fill={PALETTE.potLight} stroke={PALETTE.ink} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

export const NewtonAppleLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const s = computeSceneState(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.skyTop }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g
          transform={`translate(${540 + s.camShakeX}, ${960 + s.camShakeY}) scale(${s.camZoom}) translate(-540, -960)`}
        >
          <WorldBackdrop s={s} />
          <NewtonCharacter s={s} />
          <ApplesAndEffects s={s} />
        </g>
        {SHOW_CAPTIONS && (
          <text
            x={540}
            y={210}
            textAnchor="middle"
            fontSize={58}
            fontWeight="900"
            fontFamily="sans-serif"
            fill="#FFFFFF"
            stroke={PALETTE.ink}
            strokeWidth={6}
          >
            {`APPLE #${s.cycleIndex + 1}`}
          </text>
        )}
      </svg>
      <Audio src={staticFile('audio/apple_loop_sfx.wav')} />
    </AbsoluteFill>
  );
};
