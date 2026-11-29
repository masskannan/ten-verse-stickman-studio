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
const TOTAL_FRAMES = 450; // 15.0s @ 30fps, 120 BPM (15 frames per beat)

const PALETTE = {
  bgTop: '#FFF4E4',
  bgBottom: '#FFE1C6',
  wallPanel: '#F7D2B3',
  deskTop: '#2E3A59',
  deskFront: '#1F2840',
  coral: '#FF5A5F',
  coralDark: '#D63C42',
  teal: '#00BFA6',
  tealDark: '#008F7A',
  gold: '#FFD166',
  coffee: '#5C3317',
  coffeeLight: '#8B5229',
  mug: '#FFFFFF',
  hoodie: '#263248',
  hoodieDark: '#1A2333',
  skin: '#F4D1B8',
  ink: '#181C24',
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
  const elbowAngle = baseAngle + Math.acos(cosA) * bendDir;
  return [sx + Math.cos(elbowAngle) * l1, sy + Math.sin(elbowAngle) * l1];
}

interface CoffeeState {
  f: number;
  beatPulse: number;
  camZoom: number;
  camShakeX: number;
  camShakeY: number;
  alarmJumpY: number;
  alarmTiltDeg: number;
  alarmRingAlpha: number;
  torsoLeanDeg: number;
  hipShiftX: number;
  hipShiftY: number;
  mugX: number;
  mugY: number;
  mugRotDeg: number;
  mugScaleX: number;
  mugScaleY: number;
  coffeeInAir: boolean;
  coffeeX: number;
  coffeeY: number;
  coffeeScaleY: number;
  splashProgress: number;
  catchSpark: number;
  eyeMode: 'wide' | 'smug' | 'sip' | 'calm';
  eyebrowLift: number;
  mouthMode: 'o' | 'smile' | 'sip' | 'calm';
  lHandX: number;
  lHandY: number;
  rHandX: number;
  rHandY: number;
  steamAlpha: number;
}

function computeCoffeeState(frame: number): CoffeeState {
  const f = frame % TOTAL_FRAMES;
  const beatPhase = (f % 15) / 15;
  const beatPulse = Math.exp(-beatPhase * 5.5);

  // Alarm clock jumps & rings at f0..28, rattles in anticipation at f418..449 (seamless loop!)
  let alarmJumpY = 0;
  let alarmTiltDeg = 0;
  let alarmRingAlpha = 0;
  if (f < 28) {
    const u = seg(f, 0, 28, 0, 1);
    alarmJumpY = -Math.sin(u * Math.PI) * 75;
    alarmTiltDeg = Math.sin(f * 1.8) * 16 * (1 - u);
    alarmRingAlpha = Math.sin(u * Math.PI);
  } else if (f >= 418) {
    const u = seg(f, 418, 449, 0, 1);
    alarmJumpY = -Math.abs(Math.sin(u * Math.PI * 3)) * 22 * u;
    alarmTiltDeg = Math.sin(f * 2.1) * 14 * u;
    alarmRingAlpha = u * 0.7;
  }

  // Camera punch & shake on catch (f118..136) and alarm jump (f0..12)
  const catchHit = f >= 118 && f < 134 ? seg(f, 118, 134, 1, 0) : 0;
  const startleHit = f < 12 ? seg(f, 0, 12, 0.7, 0) : 0;
  const shakeAmp = Math.max(catchHit, startleHit);
  const camShakeX = Math.sin(f * 3.9) * 7 * shakeAmp;
  const camShakeY = Math.cos(f * 4.5) * 7 * shakeAmp;
  const camZoom =
    1 +
    (f >= 118 && f < 138 ? Math.sin(seg(f, 118, 138, 0, Math.PI)) * 0.045 : 0) +
    (f < 16 ? Math.sin(seg(f, 0, 16, 0, Math.PI)) * 0.025 : 0);

  // Character torso dive & recovery (all inside Instagram safe-zone x:100..980, y:260..1460)
  let torsoLeanDeg = 0;
  let hipShiftX = 0;
  let hipShiftY = 0;
  if (f < 26) {
    // Startled recoil backward
    torsoLeanDeg = -Math.sin(seg(f, 0, 26, 0, Math.PI)) * 18;
    hipShiftY = -Math.sin(seg(f, 0, 26, 0, Math.PI)) * 18;
  } else if (f >= 26 && f < 118) {
    // Dive forward to catch the flying mug
    const u = seg(f, 26, 114, 0, 1, Easing.inOut(Easing.cubic));
    torsoLeanDeg = u * 36;
    hipShiftX = u * 78;
    hipShiftY = u * 32;
  } else if (f >= 118 && f < 160) {
    // Catch squash + hold smug pose
    const rec = seg(f, 118, 132, 0, 1);
    torsoLeanDeg = 36 + Math.sin(rec * Math.PI) * 6;
    hipShiftX = 78;
    hipShiftY = 32 + Math.sin(rec * Math.PI) * 14;
  } else if (f >= 160 && f < 225) {
    // Stand back upright smoothly
    const u = seg(f, 160, 225, 1, 0, Easing.out(Easing.cubic));
    torsoLeanDeg = u * 36;
    hipShiftX = u * 78;
    hipShiftY = u * 32;
  } else if (f >= 270 && f < 365) {
    // Peaceful sip tilt
    const sU = Math.min(seg(f, 270, 295, 0, 1), seg(f, 340, 365, 1, 0));
    torsoLeanDeg = -sU * 8;
  }

  // Mug kinematics: flies up at f4..118, caught at f118, sipped at f270..365, rests at f365..449
  const restMugX = 635;
  const restMugY = 1040;
  const catchMugX = 755;
  const catchMugY = 1110;
  const sipMugX = 565;
  const sipMugY = 835;

  let mugX = restMugX;
  let mugY = restMugY;
  let mugRotDeg = 0;
  let mugScaleX = 1;
  let mugScaleY = 1;

  if (f >= 4 && f < 118) {
    const u = seg(f, 4, 118, 0, 1);
    mugX = restMugX + (catchMugX - restMugX) * u;
    mugY = restMugY + (catchMugY - restMugY) * u - Math.sin(u * Math.PI) * 430;
    mugRotDeg = u * 360;
    const stretch = 1 + Math.abs(Math.cos(u * Math.PI)) * 0.14;
    mugScaleX = 1 / Math.sqrt(stretch);
    mugScaleY = stretch;
  } else if (f >= 118 && f < 160) {
    mugX = catchMugX;
    mugY = catchMugY;
    const sq = f < 130 ? Math.sin(seg(f, 118, 130, 0, Math.PI)) : 0;
    mugScaleY = 1 - sq * 0.22;
    mugScaleX = 1 + sq * 0.22;
  } else if (f >= 160 && f < 225) {
    const u = seg(f, 160, 225, 0, 1, Easing.out(Easing.cubic));
    mugX = catchMugX + (restMugX - catchMugX) * u;
    mugY = catchMugY + (restMugY - catchMugY) * u;
  } else if (f >= 270 && f < 365) {
    const u =
      f < 300
        ? seg(f, 270, 300, 0, 1, Easing.inOut(Easing.cubic))
        : f < 335
          ? 1
          : seg(f, 335, 365, 1, 0, Easing.inOut(Easing.cubic));
    mugX = restMugX + (sipMugX - restMugX) * u;
    mugY = restMugY + (sipMugY - restMugY) * u;
    mugRotDeg = -u * 26;
  }

  // Coffee ribbon flies slightly higher than mug and lands cleanly inside at f124!
  const coffeeInAir = f >= 10 && f < 126;
  const cu = seg(f, 10, 126, 0, 1);
  const coffeeX = restMugX + (catchMugX - restMugX) * cu;
  const coffeeY = restMugY - 25 + (catchMugY - restMugY) * cu - Math.sin(cu * Math.PI) * 535;
  const coffeeScaleY = 1 + Math.abs(Math.cos(cu * Math.PI)) * 0.35;

  const splashProgress = f >= 122 && f < 146 ? seg(f, 122, 146, 0, 1) : -1;
  const catchSpark = f >= 118 && f < 134 ? seg(f, 118, 134, 1, 0) : 0;

  // Hands (2-bone IK targets)
  const rHandX = f >= 4 && f < 112 ? 660 + seg(f, 4, 112, 0, 85) : mugX - 38;
  const rHandY = f >= 4 && f < 112 ? 1020 + seg(f, 4, 112, 0, 85) : mugY + 6;
  const lHandX = 435 + hipShiftX * 0.65 - (f < 28 ? 35 : 0);
  const lHandY = 1065 + hipShiftY * 0.6 - (f < 28 ? 45 : 0);

  // Facial expressions
  let eyeMode: CoffeeState['eyeMode'] = 'calm';
  let mouthMode: CoffeeState['mouthMode'] = 'calm';
  let eyebrowLift = 0;

  if (f < 118) {
    eyeMode = 'wide';
    mouthMode = 'o';
    eyebrowLift = 12;
  } else if (f < 210) {
    eyeMode = 'smug';
    mouthMode = 'smile';
    eyebrowLift = 4;
  } else if (f >= 285 && f < 355) {
    eyeMode = 'sip';
    mouthMode = 'sip';
    eyebrowLift = 2;
  } else if (f >= 420) {
    eyeMode = 'wide';
    mouthMode = 'o';
    eyebrowLift = 8;
  }

  const steamAlpha = coffeeInAir ? 0.15 : 0.75;

  return {
    f,
    beatPulse,
    camZoom,
    camShakeX,
    camShakeY,
    alarmJumpY,
    alarmTiltDeg,
    alarmRingAlpha,
    torsoLeanDeg,
    hipShiftX,
    hipShiftY,
    mugX,
    mugY,
    mugRotDeg,
    mugScaleX,
    mugScaleY,
    coffeeInAir,
    coffeeX,
    coffeeY,
    coffeeScaleY,
    splashProgress,
    catchSpark,
    eyeMode,
    eyebrowLift,
    mouthMode,
    lHandX,
    lHandY,
    rHandX,
    rHandY,
    steamAlpha,
  };
}

const StudioBackdrop: React.FC<{ s: CoffeeState }> = ({ s }) => (
  <g>
    <defs>
      <linearGradient id="coffeeBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={PALETTE.bgTop} />
        <stop offset="100%" stopColor={PALETTE.bgBottom} />
      </linearGradient>
    </defs>

    <rect x={-60} y={-60} width={1200} height={2040} fill="url(#coffeeBg)" />

    {/* Subtle Decorative Arch & Sunburst Accent (within safe visual hierarchy) */}
    <path d="M 140 1320 L 140 520 A 400 400 0 0 1 940 520 L 940 1320 Z" fill={PALETTE.wallPanel} opacity={0.45} />
    <circle cx={540} cy={620} r={220 + s.beatPulse * 12} fill="#FFFFFF" opacity={0.35} />

    {/* Desk Surface (Safe-Zone bottom edge y=1320, well above Instagram captions at y=1540) */}
    <rect x={80} y={1310} width={920} height={46} rx={16} fill={PALETTE.deskTop} stroke={PALETTE.ink} strokeWidth={5} />
    <rect x={125} y={1356} width={830} height={110} rx={12} fill={PALETTE.deskFront} stroke={PALETTE.ink} strokeWidth={5} />

    {/* Soft Contact Shadow on Desk */}
    <ellipse cx={265} cy={1314} rx={68} ry={10} fill="#141A29" opacity={0.45} />
    <ellipse cx={540 + s.hipShiftX} cy={1314} rx={145} ry={14} fill="#141A29" opacity={0.35} />

    {/* Bouncy Coral Alarm Clock on Left of Desk */}
    <g transform={`translate(265, ${1252 + s.alarmJumpY}) rotate(${s.alarmTiltDeg})`}>
      {/* Bells */}
      <circle cx={-42} cy={-46} r={22} fill={PALETTE.gold} stroke={PALETTE.ink} strokeWidth={5} />
      <circle cx={42} cy={-46} r={22} fill={PALETTE.gold} stroke={PALETTE.ink} strokeWidth={5} />
      {/* Clock Body */}
      <circle cx={0} cy={0} r={54} fill={PALETTE.coral} stroke={PALETTE.ink} strokeWidth={6} />
      <circle cx={0} cy={0} r={40} fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={4} />
      {/* Hands */}
      <line x1={0} y1={0} x2={0} y2={-24} stroke={PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={18} y2={8} stroke={PALETTE.coralDark} strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={0} r={5} fill={PALETTE.ink} />
      {/* Feet */}
      <line x1={-28} y1={48} x2={-38} y2={62} stroke={PALETTE.ink} strokeWidth={8} strokeLinecap="round" />
      <line x1={28} y1={48} x2={38} y2={62} stroke={PALETTE.ink} strokeWidth={8} strokeLinecap="round" />

      {/* Ringing Motion Arcs */}
      {s.alarmRingAlpha > 0.05 && (
        <g opacity={s.alarmRingAlpha} stroke={PALETTE.coral} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d="M -78 -56 Q -94 -32 -78 -8" />
          <path d="M 78 -56 Q 94 -32 78 -8" />
        </g>
      )}
    </g>
  </g>
);

const MugAndCoffeeFX: React.FC<{ s: CoffeeState }> = ({ s }) => {
  const steamShift = (s.f % 45) / 45;
  return (
    <g>
      {/* Floating Coffee Ribbon in Mid-Air */}
      {s.coffeeInAir && (
        <g transform={`translate(${s.coffeeX}, ${s.coffeeY}) scale(1, ${s.coffeeScaleY})`}>
          <path
            d="M -26 6 C -22 -28 18 -36 28 -4 C 34 18 14 30 -6 26 C -20 22 -28 16 -26 6 Z"
            fill={PALETTE.coffee}
            stroke={PALETTE.ink}
            strokeWidth={4}
          />
          <circle cx={-34} cy={-24} r={10} fill={PALETTE.coffee} stroke={PALETTE.ink} strokeWidth={3} />
          <circle cx={36} cy={-18} r={8} fill={PALETTE.coffeeLight} stroke={PALETTE.ink} strokeWidth={3} />
        </g>
      )}

      {/* Ceramic Coffee Mug */}
      <g transform={`translate(${s.mugX}, ${s.mugY}) rotate(${s.mugRotDeg}) scale(${s.mugScaleX}, ${s.mugScaleY})`}>
        {/* Handle */}
        <path d="M 32 -18 C 56 -18 56 22 32 22" fill="none" stroke={PALETTE.mug} strokeWidth={14} strokeLinecap="round" />
        <path d="M 32 -18 C 56 -18 56 22 32 22" fill="none" stroke={PALETTE.ink} strokeWidth={4} strokeLinecap="round" />
        {/* Mug Body */}
        <rect x={-34} y={-36} width={68} height={74} rx={14} fill={PALETTE.mug} stroke={PALETTE.ink} strokeWidth={5} />
        <rect x={-34} y={-10} width={68} height={24} fill={PALETTE.teal} stroke={PALETTE.ink} strokeWidth={4} />
        {/* Coffee Top Surface */}
        {!s.coffeeInAir && (
          <ellipse cx={0} cy={-32} rx={28} ry={8} fill={PALETTE.coffee} stroke={PALETTE.ink} strokeWidth={3} />
        )}
        {/* Rising Steam */}
        {s.steamAlpha > 0.2 && (
          <g opacity={s.steamAlpha * (1 - steamShift)} transform={`translate(0, ${-46 - steamShift * 42})`}>
            <path d="M -12 0 Q -20 -16 -10 -30" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
            <path d="M 10 -4 Q 18 -20 8 -34" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* Catch Impact Ring & Coffee Splash */}
      {s.catchSpark > 0.02 && (
        <circle
          cx={s.mugX}
          cy={s.mugY}
          r={48 + (1 - s.catchSpark) * 95}
          fill="none"
          stroke={PALETTE.teal}
          strokeWidth={8 * s.catchSpark}
          opacity={s.catchSpark}
        />
      )}

      {s.splashProgress >= 0 && (
        <g transform={`translate(${s.mugX}, ${s.mugY - 38})`} opacity={1 - s.splashProgress}>
          {[-36, -12, 14, 38].map((dx, i) => (
            <circle
              key={i}
              cx={dx * (0.4 + s.splashProgress * 1.1)}
              cy={-Math.sin(s.splashProgress * Math.PI) * (65 + (i % 2) * 28)}
              r={10 * (1 - s.splashProgress * 0.5)}
              fill={PALETTE.coffee}
              stroke={PALETTE.ink}
              strokeWidth={3}
            />
          ))}
        </g>
      )}
    </g>
  );
};

const CoffeeCharacter: React.FC<{ s: CoffeeState }> = ({ s }) => {
  const hipX = 520 + s.hipShiftX;
  const hipY = 1235 + s.hipShiftY;
  const rad = (s.torsoLeanDeg * Math.PI) / 180;
  const shoulderX = hipX + Math.sin(rad) * 190;
  const shoulderY = hipY - Math.cos(rad) * 190;
  const headX = hipX + Math.sin(rad) * 295;
  const headY = hipY - Math.cos(rad) * 295;

  const [lElbowX, lElbowY] = solve2BoneIK(shoulderX - 30, shoulderY + 18, s.lHandX, s.lHandY, 102, 98, 1);
  const [rElbowX, rElbowY] = solve2BoneIK(shoulderX + 30, shoulderY + 18, s.rHandX, s.rHandY, 102, 98, -1);

  return (
    <g>
      {/* Back Arm */}
      <path
        d={`M ${shoulderX - 30} ${shoulderY + 18} L ${lElbowX} ${lElbowY} L ${s.lHandX} ${s.lHandY}`}
        fill="none"
        stroke={PALETTE.hoodieDark}
        strokeWidth={38}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={s.lHandX} cy={s.lHandY} r={20} fill={PALETTE.skin} stroke={PALETTE.ink} strokeWidth={4} />

      {/* Hoodie Torso */}
      <g transform={`translate(${hipX}, ${hipY}) rotate(${s.torsoLeanDeg})`}>
        <rect x={-68} y={-205} width={136} height={225} rx={56} fill={PALETTE.hoodie} stroke={PALETTE.ink} strokeWidth={6} />
        <line x1={-16} y1={-188} x2={-18} y2={-122} stroke={PALETTE.teal} strokeWidth={6} strokeLinecap="round" />
        <line x1={16} y1={-188} x2={18} y2={-122} stroke={PALETTE.teal} strokeWidth={6} strokeLinecap="round" />
      </g>

      {/* Head + Round Cap + Glasses */}
      <g transform={`translate(${headX}, ${headY}) rotate(${s.torsoLeanDeg * 0.55})`}>
        <circle cx={0} cy={0} r={66} fill={PALETTE.skin} stroke={PALETTE.ink} strokeWidth={6} />
        {/* Cap */}
        <path d="M -68 -8 A 68 68 0 0 1 68 -8 Z" fill={PALETTE.teal} stroke={PALETTE.ink} strokeWidth={6} />
        <rect x={-74} y={-14} width={148} height={18} rx={9} fill={PALETTE.tealDark} stroke={PALETTE.ink} strokeWidth={5} />

        {/* Eyebrows */}
        <path d={`M -34 ${-24 - s.eyebrowLift} Q -20 ${-30 - s.eyebrowLift} -8 ${-24 - s.eyebrowLift}`} fill="none" stroke={PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
        <path d={`M 8 ${-24 - s.eyebrowLift} Q 20 ${-30 - s.eyebrowLift} 34 ${-24 - s.eyebrowLift}`} fill="none" stroke={PALETTE.ink} strokeWidth={5} strokeLinecap="round" />

        {/* Round Glasses */}
        <circle cx={-22} cy={4} r={20} fill="#FFFFFF" fillOpacity={0.22} stroke={PALETTE.ink} strokeWidth={5} />
        <circle cx={22} cy={4} r={20} fill="#FFFFFF" fillOpacity={0.22} stroke={PALETTE.ink} strokeWidth={5} />
        <line x1={-2} y1={4} x2={2} y2={4} stroke={PALETTE.ink} strokeWidth={5} />

        {/* Eyes */}
        {s.eyeMode === 'sip' ? (
          <g stroke={PALETTE.ink} strokeWidth={5} fill="none" strokeLinecap="round">
            <path d="M -30 6 Q -22 -4 -14 6" />
            <path d="M 14 6 Q 22 -4 30 6" />
          </g>
        ) : s.eyeMode === 'smug' ? (
          <g>
            <circle cx={-22} cy={4} r={6} fill={PALETTE.ink} />
            <path d="M 14 5 Q 22 -3 30 5" fill="none" stroke={PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <circle cx={-22} cy={4} r={s.eyeMode === 'wide' ? 9 : 6} fill={PALETTE.ink} />
            <circle cx={22} cy={4} r={s.eyeMode === 'wide' ? 9 : 6} fill={PALETTE.ink} />
            <circle cx={-25} cy={1} r={2.5} fill="#FFFFFF" />
            <circle cx={19} cy={1} r={2.5} fill="#FFFFFF" />
          </g>
        )}

        {/* Mouth */}
        {s.mouthMode === 'o' ? (
          <ellipse cx={0} cy={34} rx={11} ry={14} fill={PALETTE.ink} />
        ) : s.mouthMode === 'smile' ? (
          <path d="M -18 30 Q 0 46 18 30" fill="none" stroke={PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
        ) : (
          <path d="M -12 34 Q 0 38 12 34" fill="none" stroke={PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
        )}
      </g>

      {/* Front Arm */}
      <path
        d={`M ${shoulderX + 30} ${shoulderY + 18} L ${rElbowX} ${rElbowY} L ${s.rHandX} ${s.rHandY}`}
        fill="none"
        stroke={PALETTE.hoodie}
        strokeWidth={38}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={s.rHandX} cy={s.rHandY} r={20} fill={PALETTE.skin} stroke={PALETTE.ink} strokeWidth={4} />
    </g>
  );
};

export const CoffeeLoop15: React.FC = () => {
  const frame = useCurrentFrame();
  const s = computeCoffeeState(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bgTop }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g
          transform={`translate(${540 + s.camShakeX}, ${960 + s.camShakeY}) scale(${s.camZoom}) translate(-540, -960)`}
        >
          <StudioBackdrop s={s} />
          <CoffeeCharacter s={s} />
          <MugAndCoffeeFX s={s} />
        </g>
        {SHOW_CAPTIONS && (
          <text
            x={540}
            y={300}
            textAnchor="middle"
            fontSize={56}
            fontWeight="900"
            fontFamily="sans-serif"
            fill={PALETTE.ink}
          >
            WAIT FOR THE LOOP
          </text>
        )}
      </svg>
      <Audio src={staticFile('audio/coffee_loop15_sfx.wav')} />
    </AbsoluteFill>
  );
};
