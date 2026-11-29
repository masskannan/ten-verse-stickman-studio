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
  | 'chestThud';

export type EyeMode = 'crescent' | 'slit' | 'twin-sparks' | 'hollow-ring' | 'flare';
export type ActorVariant = 'hero05' | 'father' | 'mother' | 'brother' | 'sister' | 'citizen' | 'void00';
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
  tripProgress?: number; // 0 -> 1 for stumble-fall-getup cycle
  scarfMood?: ScarfMood;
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
}) => {
  const frame = useCurrentFrame();
  const breath = stasisWireframe ? 0 : Math.sin(frame * 0.16) * 2.5;
  const wave = stasisWireframe ? 0 : Math.sin(frame * 0.36) * 12;
  const effectiveScarfMood: ScarfMood = scarfMood ?? (frictionIgnite ? 'bristle' : 'flow');

  const core = variant === 'void00' ? '#000000' : CARBONYX_PALETTE.groundBasaltCarbonFloor.hex;
  const rim = stasisWireframe
    ? '#FFFFFF'
    : variant === 'void00'
      ? '#FF003C'
      : warriorSuit || frictionIgnite
        ? '#7CF3FF'
        : CARBONYX_PALETTE.skyZenithMist.hex;

  const strokeW = warriorSuit ? 15 : frictionIgnite ? 14 : variant === 'father' ? 14 : 11;
  const fillMode = stasisWireframe ? 'none' : core;

  // Bone-hierarchy angles (degrees from downward vertical)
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

  const runCycle = Math.sin(frame * 0.72);
  const walkCycle = Math.sin(frame * 0.32);
  const punchCycle = Math.sin(frame * 1.65);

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
    torsoDeg = 18;
    hipY = -74 - Math.abs(runCycle) * 6;
    lHipDeg = runCycle * 46;
    lKneeDeg = lHipDeg - 42;
    rHipDeg = -runCycle * 46;
    rKneeDeg = rHipDeg - 42;
    lShDeg = -runCycle * 44;
    lElDeg = lShDeg + 55;
    rShDeg = runCycle * 44;
    rElDeg = rShDeg + 55;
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
    hipY = -56;
    torsoDeg = 22;
    lHipDeg = -42;
    lKneeDeg = 12;
    rHipDeg = 38;
    rKneeDeg = 20;
    lShDeg = -48;
    lElDeg = -18;
    rShDeg = 44;
    rElDeg = 16;
  } else if (pose === 'pulled') {
    torsoDeg = -22;
    hipY = -84;
    lHipDeg = 28 + Math.sin(frame * 0.35) * 12;
    lKneeDeg = 52;
    rHipDeg = -12 - Math.sin(frame * 0.35) * 12;
    rKneeDeg = 18;
    lShDeg = 22;   // Reaching desperately down toward frozen family
    lElDeg = 8;
    rShDeg = -112; // Bracing against the vortex pull
    rElDeg = -132;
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
  } else if (pose === 'foreheadTap') {
    torsoDeg = 6;
    lShDeg = -18;
    lElDeg = -6;
    rShDeg = 108 + Math.sin(frame * 0.25) * 6;
    rElDeg = 118 + Math.sin(frame * 0.25) * 8;
  } else if (pose === 'chestThud') {
    const thud = Math.abs(Math.sin(frame * 0.28));
    torsoDeg = -3;
    lShDeg = -20;
    lElDeg = -8;
    rShDeg = 48 - thud * 18;
    rElDeg = -55 - thud * 20;
  }

  // Forward Kinematics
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

  // Dynamic Scarf Path (flow / bristle / droop)
  const scarfPath =
    effectiveScarfMood === 'bristle'
      ? `M ${shX - 6} ${shY + 4} L ${shX - 42} ${shY - 26 + wave * 0.3} L ${shX - 58} ${shY - 8} L ${shX - 108} ${shY - 22 - wave * 0.4} L ${shX - 72} ${shY + 12} L ${shX - 10} ${shY + 14} Z`
      : effectiveScarfMood === 'droop'
        ? `M ${shX - 6} ${shY + 4} Q ${shX - 28} ${shY + 34} ${shX - 38} ${shY + 72} Q ${shX - 18} ${shY + 62} ${shX - 10} ${shY + 14} Z`
        : `M ${shX - 6} ${shY + 4} Q ${shX - 52} ${shY - 10 + wave * 0.6} ${shX - 102} ${shY + 14 - wave} Q ${shX - 60} ${shY + 26 + wave * 0.4} ${shX - 10} ${shY + 14} Z`;

  const renderEyes = () => {
    const ec = variant === 'void00' ? '#FF003C' : '#FFFFFF';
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
          <circle cx="-10" cy="0" r="6" stroke={ec} strokeWidth="3" fill="none" />
          <circle cx="10" cy="0" r="6" stroke={ec} strokeWidth="3" fill="none" />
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
        {eyeMode === 'flare' && <line x1="-28" y1="0" x2="28" y2="0" stroke="#7CF3FF" strokeWidth="2.5" />}
      </g>
    );
  };

  const glitchJitter = variant === 'void00' ? ((frame % 5 === 0 ? 3 : -2)) : 0;

  return (
    <g transform={`translate(${x + glitchJitter}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {!stasisWireframe && pose !== "pulled" && variant !== "void00" && <ellipse cx="0" cy="4" rx="42" ry="9" fill="#000000" opacity={0.28} />}
      {guardianAura && (
        <g opacity={0.32} transform={`translate(${shX}, 0)`}>
          <path d="M -90 -10 Q -95 -195 -45 -245 Q 0 -275 45 -245 Q 95 -195 90 -10" fill="#111315" stroke="#7CF3FF" strokeWidth="4" />
          <circle cx="0" cy="-315" r="44" fill="#111315" stroke="#7CF3FF" strokeWidth="4" />
          <polygon points="-24,-322 -6,-315 -20,-309" fill="#7CF3FF" />
          <polygon points="24,-322 6,-315 20,-309" fill="#7CF3FF" />
        </g>
      )}

      {/* VOID-00 Glitch-Crimson Fracture Lines */}
      {variant === 'void00' && (
        <g opacity={0.85}>
          <path d={`M ${headX - 58} ${headY - 22} L ${headX - 36} ${headY - 8} L ${headX - 50} ${headY + 14}`} stroke="#FF003C" strokeWidth="3" fill="none" />
          <path d={`M ${headX + 58} ${headY - 18} L ${headX + 38} ${headY + 4} L ${headX + 54} ${headY + 24}`} stroke="#FF003C" strokeWidth="3" fill="none" />
        </g>
      )}

      {warriorSuit && (
        <path
          d={`M ${shX - 10} ${shY} Q ${shX - 95} ${shY - 22 + wave} ${shX - 175} ${shY + 58 - wave} L ${shX - 142} ${shY + 86 + wave * 0.5} Q ${shX - 85} ${shY + 95 + wave * 0.6} ${shX - 8} ${shY + 32} Z`}
          fill="#14161A"
          stroke="#7CF3FF"
          strokeWidth="2.5"
        />
      )}

      {!warriorSuit && (variant === 'hero05' || variant === 'mother') && (
        <path
          d={scarfPath}
          fill={stasisWireframe ? 'none' : variant === 'mother' ? '#F4F5F7' : '#1C1E22'}
          stroke={rim}
          strokeWidth="2.2"
        />
      )}

      {/* Punch Combo Charcoal Smear Lines */}
      {pose === 'punchCombo' && (
        <g opacity={0.75}>
          <line x1={rHandX - 10} y1={rHandY - 8} x2={rHandX + 48} y2={rHandY - 12} stroke="#111315" strokeWidth="6" strokeLinecap="round" />
          <line x1={lHandX - 6} y1={lHandY + 6} x2={lHandX + 42} y2={lHandY + 4} stroke="#7CF3FF" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      <path d={lLegPath} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lLegPath} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rLegPath} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rLegPath} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={torsoPath} stroke={rim} strokeWidth={strokeW + 4} strokeLinecap="round" fill="none" />
      <path d={torsoPath} stroke={fillMode} strokeWidth={strokeW + 1} strokeLinecap="round" fill="none" />

      {warriorSuit && (
        <g transform={`translate(${shX}, ${shY}) rotate(${-torsoDeg})`}>
          <polygon points="-40,-4 -10,-10 -12,16 -36,18" fill="#262930" stroke="#F4F5F7" strokeWidth="2" />
          <polygon points="40,-4 10,-10 12,16 36,18" fill="#262930" stroke="#F4F5F7" strokeWidth="2" />
          <polygon points="-24,2 24,2 14,38 -14,38" fill="#1C1E22" stroke="#7CF3FF" strokeWidth="2.4" />
          <polygon points="0,10 10,20 0,30 -10,20" fill="#FFFFFF" stroke="#7CF3FF" strokeWidth="2" />
          <rect x="-16" y="66" width="32" height="10" rx="3" fill="#262930" stroke="#F4F5F7" strokeWidth="2" />
        </g>
      )}

      <path d={lArmPath} stroke={rim} strokeWidth={strokeW + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lArmPath} stroke={fillMode} strokeWidth={strokeW - 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rArmPath} stroke={rim} strokeWidth={strokeW + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rArmPath} stroke={fillMode} strokeWidth={strokeW - 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {/* Sister Mini Friction-Lantern (Extinguishes to wireframe in stasis) */}
      {variant === 'sister' && (
        <g transform={`translate(${rHandX}, ${rHandY})`}>
          {!stasisWireframe && <circle cx="0" cy="-1" r="16" fill="#FFFFFF" opacity={0.28} />}
          <rect
            x="-7"
            y="-10"
            width="14"
            height="18"
            rx="3"
            fill={stasisWireframe ? 'none' : '#FFF4D6'}
            stroke={stasisWireframe ? '#FFFFFF' : '#111315'}
            strokeWidth="2"
          />
        </g>
      )}

      {/* Father Resonance Hammer */}
      {variant === 'father' && (
        <g transform={`translate(${rHandX}, ${rHandY})`}>
          <rect x="-16" y="-24" width="32" height="20" rx="3" fill={fillMode} stroke={rim} strokeWidth="2.4" />
        </g>
      )}

      <circle cx={headX} cy={headY} r={variant === 'void00' ? 40 : 28} fill={fillMode} stroke={rim} strokeWidth={2.5} />

      {warriorSuit && (
        <path d={`M ${headX} ${headY - 22} L ${headX + 3} ${headY - 14} L ${headX - 2} ${headY - 14} L ${headX + 1} ${headY - 6}`} stroke="#7CF3FF" strokeWidth="3.2" fill="none" />
      )}

      {/* Brother Oversized Goggles (Clean wireframe in stasis) */}
      {variant === 'brother' && (
        <g transform={`translate(${headX}, ${headY})`}>
          <circle cx="-10" cy="-2" r="9" fill={stasisWireframe ? 'none' : '#FFFFFF'} stroke={stasisWireframe ? '#FFFFFF' : '#111315'} strokeWidth="2.2" />
          <circle cx="10" cy="-2" r="9" fill={stasisWireframe ? 'none' : '#FFFFFF'} stroke={stasisWireframe ? '#FFFFFF' : '#111315'} strokeWidth="2.2" />
        </g>
      )}

      {/* Sister Fluttering Ribbon Hair-Ties (Replaces horn-like triangles) */}
      {variant === 'sister' && (
        <g transform={`translate(${headX}, ${headY})`}>
          <path
            d={`M -18 -18 Q ${-34} ${-26 + wave * 0.4} ${-44} ${-14 - wave * 0.3}`}
            fill="none"
            stroke={stasisWireframe ? '#FFFFFF' : '#1C1E22'}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d={`M 18 -18 Q ${34} ${-26 - wave * 0.4} ${44} ${-14 + wave * 0.3}`}
            fill="none"
            stroke={stasisWireframe ? '#FFFFFF' : '#1C1E22'}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {!stasisWireframe && variant !== 'brother' && pose !== 'duck' && renderEyes()}
    </g>
  );
};
