import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { CARBONYX_PALETTE } from '../lore/world_01_carbonyx';

export type BonePose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'duck'
  | 'tripFall'
  | 'snap'
  | 'landing'
  | 'pulled'
  | 'shield'
  | 'punchCombo'
  | 'foreheadTap'
  | 'chestThud'
  | 'facepalm'
  | 'wave';

export type EyeMode = 'crescent' | 'slit' | 'twin-sparks' | 'hollow-ring' | 'flare';
export type ActorVariant = 'hero05' | 'father' | 'mother' | 'brother' | 'sister' | 'citizen' | 'kid' | 'void00';
export type ScarfMood = 'flow' | 'bristle' | 'droop';

interface BoneStickmanProps {
  x: number;
  y: number;
  scale?: number;
  pose?: BonePose;
  eyeMode?: EyeMode;
  warriorSuit?: boolean;
  guardianAura?: boolean;
  frictionIgnite?: boolean;
  stasisWireframe?: boolean;
  variant?: ActorVariant;
  flipX?: boolean;
  tripProgress?: number;
  scarfMood?: ScarfMood;
  holdingBall?: boolean;
  hasYellowBall?: boolean;
}

const degToRad = (d: number) => (d * Math.PI) / 180;

function limbEnd(sx: number, sy: number, len: number, angleDeg: number): [number, number] {
  const r = degToRad(angleDeg);
  return [sx + Math.sin(r) * len, sy + Math.cos(r) * len];
}

export const BoneStickman: React.FC<BoneStickmanProps> = ({
  x,
  y,
  scale = 1,
  pose = 'idle',
  eyeMode = 'slit',
  warriorSuit = false,
  guardianAura = false,
  frictionIgnite = false,
  stasisWireframe = false,
  variant = 'hero05',
  flipX = false,
  tripProgress = 0,
  scarfMood,
  holdingBall = false,
  hasYellowBall = false,
}) => {
  const frame = useCurrentFrame();
  const breath = stasisWireframe ? 0 : Math.sin(frame * 0.16) * 2.5;
  const wave = stasisWireframe ? 0 : Math.sin(frame * 0.38) * 12;
  const effectiveScarfMood: ScarfMood = scarfMood ?? (frictionIgnite ? 'bristle' : 'flow');
  const isBlinking = !stasisWireframe && eyeMode !== 'hollow-ring' && eyeMode !== 'flare' && frame % 78 >= 75;

  const core = variant === 'void00' ? '#000000' : CARBONYX_PALETTE.groundBasaltCarbonFloor.hex;
  const rim = stasisWireframe
    ? '#FFFFFF'
    : variant === 'void00'
      ? '#FF003C'
      : warriorSuit || frictionIgnite
        ? '#7CF3FF'
        : CARBONYX_PALETTE.skyZenithMist.hex;

  const strokeW = warriorSuit ? 15 : frictionIgnite ? 14 : variant === 'kid' ? 10 : 11;
  const fillMode = stasisWireframe ? 'none' : core;

  let hipY = -78;
  let torsoDeg = 0;
  let lHipDeg = -14;
  let lKneeDeg = -4;
  let rHipDeg = 14;
  let rKneeDeg = 4;
  let lShDeg = -24;
  let lElDeg = -8;
  let rShDeg = 24;
  let rElDeg = 8;

  const runCycle = Math.sin(frame * 0.8);
  const walkCycle = Math.sin(frame * 0.32);
  const punchCycle = Math.sin(frame * 1.8);

  if (pose === 'walk') {
    torsoDeg = 5;
    lHipDeg = walkCycle * 24;
    lKneeDeg = lHipDeg - 14;
    rHipDeg = -walkCycle * 24;
    rKneeDeg = rHipDeg - 14;
    lShDeg = -walkCycle * 22;
    lElDeg = lShDeg + 16;
    rShDeg = walkCycle * 22;
    rElDeg = rShDeg + 16;
  } else if (pose === 'run') {
    torsoDeg = 22;
    hipY = -72 - Math.abs(runCycle) * 7;
    lHipDeg = runCycle * 48;
    lKneeDeg = lHipDeg - 44;
    rHipDeg = -runCycle * 48;
    rKneeDeg = rHipDeg - 44;
    lShDeg = -runCycle * 46;
    lElDeg = lShDeg + 56;
    rShDeg = runCycle * 46;
    rElDeg = rShDeg + 56;
  } else if (pose === 'duck') {
    hipY = -56;
    torsoDeg = 28;
    lHipDeg = -36;
    lKneeDeg = 28;
    rHipDeg = 32;
    rKneeDeg = 42;
    lShDeg = -140;
    lElDeg = -100;
    rShDeg = 140;
    rElDeg = 100;
  } else if (pose === 'tripFall') {
    const fallCurve = interpolate(tripProgress, [0, 0.35, 0.65, 1], [15, 78, 72, 18], {
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    torsoDeg = fallCurve;
    hipY = interpolate(tripProgress, [0, 0.35, 0.65, 1], [-75, -24, -32, -74], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    lHipDeg = fallCurve * 0.6 - 20;
    lKneeDeg = lHipDeg - 28;
    rHipDeg = fallCurve * 0.6 + 18;
    rKneeDeg = rHipDeg - 18;
    lShDeg = fallCurve + 35;
    lElDeg = lShDeg + 22;
    rShDeg = fallCurve + 55;
    rElDeg = rShDeg + 25;
  } else if (pose === 'snap') {
    torsoDeg = -4;
    lShDeg = -22;
    lElDeg = -8;
    rShDeg = 148;
    rElDeg = 172;
  } else if (pose === 'landing') {
    hipY = -54;
    torsoDeg = 24;
    lHipDeg = -44;
    lKneeDeg = 12;
    rHipDeg = 40;
    rKneeDeg = 22;
    lShDeg = -52;
    lElDeg = -18;
    rShDeg = 46;
    rElDeg = 16;
  } else if (pose === 'pulled') {
    torsoDeg = -22;
    hipY = -84;
    lHipDeg = 28 + Math.sin(frame * 0.38) * 14;
    lKneeDeg = 52;
    rHipDeg = -12 - Math.sin(frame * 0.38) * 14;
    rKneeDeg = 18;
    lShDeg = 26;
    lElDeg = 10;
    rShDeg = -114;
    rElDeg = -134;
  } else if (pose === 'shield') {
    torsoDeg = -6;
    lShDeg = -38;
    lElDeg = -18;
    rShDeg = 128;
    rElDeg = 152;
  } else if (pose === 'punchCombo') {
    torsoDeg = 16 + punchCycle * 6;
    hipY = -74;
    lHipDeg = -26;
    lKneeDeg = -8;
    rHipDeg = 28;
    rKneeDeg = 10;
    lShDeg = punchCycle > 0 ? 96 : -34;
    lElDeg = punchCycle > 0 ? 92 : 12;
    rShDeg = punchCycle <= 0 ? 96 : -28;
    rElDeg = punchCycle <= 0 ? 92 : 18;
  } else if (pose === 'facepalm') {
    torsoDeg = -8;
    hipY = -80;
    lHipDeg = 18 + Math.sin(frame * 0.45) * 10;
    lKneeDeg = 34;
    rHipDeg = -14 - Math.sin(frame * 0.45) * 10;
    rKneeDeg = 20;
    lShDeg = -142;
    lElDeg = 148;
    rShDeg = 142;
    rElDeg = -148;
  } else if (pose === 'wave') {
    const w = Math.sin(frame * 0.65) * 24;
    torsoDeg = -4;
    lShDeg = -20;
    lElDeg = -10;
    rShDeg = 148 + w * 0.4;
    rElDeg = 162 + w;
  }

  const torsoLen = 88;
  const [shX, shY] = limbEnd(0, hipY, torsoLen, 180 + torsoDeg);
  const headX = shX + Math.sin(degToRad(torsoDeg)) * 28;
  const headY = shY - Math.cos(degToRad(torsoDeg)) * 28 + breath;

  const [lKneeX, lKneeY] = limbEnd(0, hipY, 42, lHipDeg);
  const [lFootX, lFootY] = limbEnd(lKneeX, lKneeY, 42, lKneeDeg);
  const [rKneeX, rKneeY] = limbEnd(0, hipY, 42, rHipDeg);
  const [rFootX, rFootY] = limbEnd(rKneeX, rKneeY, 42, rKneeDeg);

  const [lElX, lElY] = limbEnd(shX, shY, 38, lShDeg);
  const [lHandX, lHandY] = limbEnd(lElX, lElY, 36, lElDeg);
  const [rElX, rElY] = limbEnd(shX, shY, 38, rShDeg);
  const [rHandX, rHandY] = limbEnd(rElX, rElY, 36, rElDeg);

  const lLegPath = `M 0 ${hipY} L ${lKneeX} ${lKneeY} L ${lFootX} ${lFootY}`;
  const rLegPath = `M 0 ${hipY} L ${rKneeX} ${rKneeY} L ${rFootX} ${rFootY}`;
  const torsoPath = `M 0 ${hipY} L ${shX} ${shY}`;
  const lArmPath = `M ${shX} ${shY} L ${lElX} ${lElY} L ${lHandX} ${lHandY}`;
  const rArmPath = `M ${shX} ${shY} L ${rElX} ${rElY} L ${rHandX} ${rHandY}`;

  const scarfPath =
    effectiveScarfMood === 'bristle'
      ? `M ${shX - 6} ${shY + 4} L ${shX - 46} ${shY - 28 + wave * 0.3} L ${shX - 64} ${shY - 8} L ${shX - 118} ${shY - 24 - wave * 0.4} L ${shX - 76} ${shY + 12} L ${shX - 10} ${shY + 14} Z`
      : effectiveScarfMood === 'droop'
        ? `M ${shX - 6} ${shY + 4} Q ${shX - 28} ${shY + 34} ${shX - 38} ${shY + 72} Q ${shX - 18} ${shY + 62} ${shX - 10} ${shY + 14} Z`
        : `M ${shX - 6} ${shY + 4} Q ${shX - 56} ${shY - 12 + wave * 0.6} ${shX - 112} ${shY + 14 - wave} Q ${shX - 62} ${shY + 26 + wave * 0.4} ${shX - 10} ${shY + 14} Z`;

  const renderEyes = () => {
    const ec = variant === 'void00' ? '#FF003C' : '#FFFFFF';
    if (isBlinking) {
      return (
        <g transform={`translate(${headX}, ${headY})`}>
          <line x1="-16" y1="0" x2="-4" y2="0" stroke={ec} strokeWidth="3" strokeLinecap="round" />
          <line x1="4" y1="0" x2="16" y2="0" stroke={ec} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    }
    if (eyeMode === 'crescent') {
      return (
        <g transform={`translate(${headX}, ${headY})`}>
          <path d="M -17 2 Q -10 -7 -3 2" stroke={ec} strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <path d="M 3 2 Q 10 -7 17 2" stroke={ec} strokeWidth="3.8" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (eyeMode === 'hollow-ring') {
      return (
        <g transform={`translate(${headX}, ${headY})`}>
          <circle cx="-10" cy="0" r="6.5" stroke={ec} strokeWidth="3.2" fill="none" />
          <circle cx="10" cy="0" r="6.5" stroke={ec} strokeWidth="3.2" fill="none" />
        </g>
      );
    }
    if (eyeMode === 'twin-sparks') {
      return (
        <g transform={`translate(${headX}, ${headY})`}>
          <polygon points="-10,-8 -6,0 -10,8 -14,0" fill={ec} />
          <polygon points="10,-8 14,0 10,8 6,0" fill={ec} />
        </g>
      );
    }
    return (
      <g transform={`translate(${headX}, ${headY})`}>
        <polygon points="-20,-5 -3,0 -16,5" fill={ec} />
        <polygon points="20,-5 3,0 16,5" fill={ec} />
        {eyeMode === 'flare' && <line x1="-30" y1="0" x2="30" y2="0" stroke="#7CF3FF" strokeWidth="2.8" />}
      </g>
    );
  };

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {!stasisWireframe && pose !== 'pulled' && pose !== 'facepalm' && variant !== 'void00' && (
        <ellipse cx="0" cy="4" rx="44" ry="9" fill="#000000" opacity={0.34} />
      )}

      {guardianAura && (
        <g opacity={0.3} transform={`translate(${shX}, 0)`}>
          <path d="M -90 -10 Q -95 -195 -45 -245 Q 0 -275 45 -245 Q 95 -195 90 -10" fill="#111315" stroke="#7CF3FF" strokeWidth="4" />
          <circle cx="0" cy="-315" r="44" fill="#111315" stroke="#7CF3FF" strokeWidth="4" />
        </g>
      )}

      {variant === 'hero05' && (
        <path d={scarfPath} fill={stasisWireframe ? 'none' : '#1C1E22'} stroke={rim} strokeWidth="2.4" />
      )}

      {pose === 'punchCombo' && (
        <g opacity={0.86}>
          <line x1={rHandX - 10} y1={rHandY - 8} x2={rHandX + 56} y2={rHandY - 12} stroke="#111315" strokeWidth="7" strokeLinecap="round" />
          <line x1={lHandX - 6} y1={lHandY + 6} x2={lHandX + 48} y2={lHandY + 4} stroke="#7CF3FF" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      <path d={lLegPath} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lLegPath} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rLegPath} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rLegPath} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={torsoPath} stroke={rim} strokeWidth={strokeW + 4} strokeLinecap="round" fill="none" />
      <path d={torsoPath} stroke={fillMode} strokeWidth={strokeW + 1} strokeLinecap="round" fill="none" />

      <path d={lArmPath} stroke={rim} strokeWidth={strokeW + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lArmPath} stroke={fillMode} strokeWidth={strokeW - 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rArmPath} stroke={rim} strokeWidth={strokeW + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rArmPath} stroke={fillMode} strokeWidth={strokeW - 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {/* Chekhov's Bright Yellow-Cyan Ball held by Kid */}
      {(holdingBall || hasYellowBall) && (
        <g transform={`translate(${lHandX}, ${lHandY})`}>
          <circle cx="0" cy="0" r="16" fill="#FFE600" stroke="#7CF3FF" strokeWidth="3" />
          <path d="M -10 -4 Q 0 -10 10 -4" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      <circle cx={headX} cy={headY} r={variant === 'kid' ? 30 : 28} fill={fillMode} stroke={rim} strokeWidth={2.6} />

      {!stasisWireframe && pose !== 'duck' && renderEyes()}
    </g>
  );
};
