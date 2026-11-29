import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CARBONYX_PALETTE } from '../lore/world_01_carbonyx';

export type EyeMode = 'crescent' | 'slit' | 'twin-sparks' | 'hollow-ring' | 'flare';
export type ScarfMode = 'flowing' | 'spiky' | 'drooping';
export type ActorVariant = 'hero05' | 'father' | 'mother' | 'brother' | 'sister' | 'citizen' | 'void00';

interface StickmanActorProps {
  x: number;
  y: number;
  scale?: number;
  pose?: 'idle' | 'sprint' | 'landing' | 'snap' | 'pulled' | 'shield' | 'panicRun' | 'duck';
  eyeMode?: EyeMode;
  scarfMode?: ScarfMode;
  warriorSuit?: boolean;
  guardianAura?: boolean;
  frictionIgnite?: boolean;
  stasisWireframe?: boolean;
  variant?: ActorVariant;
  flipX?: boolean;
}

export const StickmanActor: React.FC<StickmanActorProps> = ({
  x,
  y,
  scale = 1,
  pose = 'idle',
  eyeMode = 'slit',
  scarfMode = 'flowing',
  warriorSuit = false,
  guardianAura = false,
  frictionIgnite = false,
  stasisWireframe = false,
  variant = 'hero05',
  flipX = false,
}) => {
  const frame = useCurrentFrame();
  const breath = stasisWireframe ? 0 : Math.sin(frame * 0.16) * 2.5;
  const wave = stasisWireframe ? 0 : Math.sin(frame * 0.38) * 12;

  const core = variant === 'void00' ? '#000000' : CARBONYX_PALETTE.groundBasaltCarbonFloor.hex;
  const rim = stasisWireframe
    ? '#FFFFFF'
    : variant === 'void00'
    ? '#FF003C'
    : warriorSuit || frictionIgnite
    ? '#7CF3FF'
    : CARBONYX_PALETTE.skyZenithMist.hex;

  const strokeW = warriorSuit ? 16 : variant === 'father' ? 15 : 11;
  const fillMode = stasisWireframe ? 'none' : core;

  const renderEyes = () => {
    const eyeColor = variant === 'void00' ? '#FF003C' : '#FFFFFF';
    if (eyeMode === 'crescent') {
      return (
        <>
          <path d="M -18 -198 Q -11 -208 -4 -198" stroke={eyeColor} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M 4 -198 Q 11 -208 18 -198" stroke={eyeColor} strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      );
    }
    if (eyeMode === 'hollow-ring') {
      return (
        <>
          <circle cx="-11" cy="-200" r="6" stroke={eyeColor} strokeWidth="3" fill="none" />
          <circle cx="11" cy="-200" r="6" stroke={eyeColor} strokeWidth="3" fill="none" />
        </>
      );
    }
    if (eyeMode === 'twin-sparks') {
      return (
        <>
          <polygon points="-11,-208 -7,-200 -11,-192 -15,-200" fill={eyeColor} />
          <polygon points="11,-208 15,-200 11,-192 7,-200" fill={eyeColor} />
        </>
      );
    }
    if (eyeMode === 'flare') {
      return (
        <>
          <polygon points="-22,-206 -4,-200 -18,-194" fill={eyeColor} />
          <polygon points="22,-206 4,-200 18,-194" fill={eyeColor} />
          <line x1="-30" y1="-200" x2="30" y2="-200" stroke="#7CF3FF" strokeWidth="2.5" />
        </>
      );
    }
    return (
      <>
        <polygon points="-18,-204 -4,-199 -16,-195" fill={eyeColor} />
        <polygon points="18,-204 4,-199 16,-195" fill={eyeColor} />
      </>
    );
  };

  const renderScarfOrCape = () => {
    if (variant !== 'hero05' && variant !== 'mother' && variant !== 'citizen') return null;
    if (warriorSuit) {
      return (
        <g>
          {/* Multi-layered tattered billowing Warrior Cape (Concept 2) */}
          <path
            d={`M -12 -168 Q -95 ${-192 + wave} -180 ${-118 - wave} L -148 ${-88 + wave * 0.5} L -168 ${-58 - wave * 0.4} Q -95 ${-48 + wave * 0.6} -12 -136 Z`}
            fill="#14161A"
            stroke="#7CF3FF"
            strokeWidth="2.5"
          />
          <path
            d={`M -10 -158 Q -70 ${-160 - wave * 0.5} -135 ${-92 + wave * 0.4} L -18 -135 Z`}
            fill="#1C1E22"
            stroke="#F4F5F7"
            strokeWidth="1.5"
            opacity={0.75}
          />
        </g>
      );
    }
    if (scarfMode === 'spiky') {
      return (
        <path
          d={`M -6 -165 L -74 ${-195 + wave} L -45 -172 L -98 ${-175 - wave * 0.6} L -52 -155 L -84 ${-140 + wave * 0.5} L -10 -152 Z`}
          fill={stasisWireframe ? 'none' : '#1C1E22'}
          stroke={rim}
          strokeWidth="2.5"
        />
      );
    }
    const scarfColor = variant === 'mother' ? '#F4F5F7' : '#1C1E22';
    return (
      <path
        d={`M -6 -164 Q -55 ${-176 + wave * 0.7} -108 ${-150 - wave} Q -65 ${-138 + wave * 0.4} -12 -152 Z`}
        fill={stasisWireframe ? 'none' : scarfColor}
        stroke={rim}
        strokeWidth="2.2"
      />
    );
  };

  const stride = Math.sin(frame * 0.85) * 36;
  let lArm = `M 0 ${-150 + breath} L -38 ${-105 + breath} L -22 ${-65 + breath}`;
  let rArm = `M 0 ${-150 + breath} L 40 ${-110 + breath} L 58 ${-70 + breath}`;
  let lLeg = 'M 0 -75 L -26 -35 L -32 0';
  let rLeg = 'M 0 -75 L 28 -35 L 34 0';
  let torso = `M 0 ${-168 + breath} L 0 -75`;

  if (pose === 'sprint' || pose === 'panicRun') {
    torso = 'M 16 -164 L -6 -75';
    lArm = `M 12 -150 L ${-30 - stride * 0.6} -122 L ${-52 - stride} -144`;
    rArm = `M 12 -150 L ${46 + stride * 0.6} -118 L ${72 + stride} -96`;
    lLeg = `M -6 -75 L ${-34 + stride} -38 L ${-54 + stride * 1.1} -6`;
    rLeg = `M -6 -75 L ${30 - stride} -32 L ${18 - stride * 1.1} 0`;
  } else if (pose === 'duck') {
    torso = 'M 14 -120 L 0 -55';
    lArm = 'M 10 -112 L -20 -145 L -4 -162';
    rArm = 'M 10 -112 L 32 -145 L 14 -162';
    lLeg = 'M 0 -55 L -28 -24 L -32 0';
    rLeg = 'M 0 -55 L 28 -24 L 32 0';
  } else if (pose === 'landing') {
    torso = 'M 6 -128 L 0 -55';
    lArm = 'M 4 -116 L -34 -72 L -46 -12';
    rArm = 'M 4 -116 L 44 -148 L 68 -135';
    lLeg = 'M 0 -55 L -38 -25 L -44 0';
    rLeg = 'M 0 -55 L 34 -18 L 48 0';
  } else if (pose === 'snap') {
    lArm = 'M 0 -150 L -34 -112 L -20 -78';
    rArm = 'M 0 -150 L 38 -175 L 62 -208';
  } else if (pose === 'pulled') {
    torso = 'M -22 -148 L 22 -86';
    lArm = 'M -16 -140 L -64 -176 L -102 -198';
    rArm = 'M -16 -140 L -46 -110 L -74 -130';
    lLeg = 'M 22 -86 L 56 -56 L 82 -26';
    rLeg = 'M 22 -86 L 44 -36 L 68 -12';
  } else if (pose === 'shield') {
    lArm = 'M 0 -150 L -32 -130 L -14 -105';
    rArm = 'M 0 -150 L 34 -185 L 54 -215';
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Concept 3: Giant Ink-Sketch Guardian Aura behind #05 */}
      {guardianAura && (
        <g opacity={0.34}>
          <path d="M -95 -20 L -75 -210 L 0 -290 L 75 -210 L 95 -20" fill="#111315" stroke="#7CF3FF" strokeWidth="4" />
          <circle cx="0" cy="-315" r="46" fill="#111315" stroke="#7CF3FF" strokeWidth="4" />
          <polygon points="-24,-322 -6,-315 -20,-309" fill="#7CF3FF" />
          <polygon points="24,-322 6,-315 20,-309" fill="#7CF3FF" />
        </g>
      )}

      {/* Concept 1: Floating Charcoal Shards & Lightning */}
      {frictionIgnite && (
        <g>
          <polygon points="-78,-140 -68,-168 -60,-142" fill="#111315" stroke="#F4F5F7" strokeWidth="1.5" />
          <polygon points="72,-180 84,-208 88,-178" fill="#111315" stroke="#F4F5F7" strokeWidth="1.5" />
          <path d={`M -38 -225 L ${-18 + wave * 0.4} -188 L -42 -162 L -12 -118`} stroke="#7CF3FF" strokeWidth="3.5" fill="none" />
          <path d={`M 38 -210 L ${18 - wave * 0.4} -170 L 46 -138 L 22 -88`} stroke="#7CF3FF" strokeWidth="3.5" fill="none" />
        </g>
      )}

      {renderScarfOrCape()}

      <path d={lLeg} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lLeg} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rLeg} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rLeg} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={torso} stroke={rim} strokeWidth={strokeW + 4} strokeLinecap="round" fill="none" />
      <path d={torso} stroke={fillMode} strokeWidth={strokeW + 1} strokeLinecap="round" fill="none" />

      {/* Concept 2: Hybrid Tamil Warrior Carbon-Armor + Waist Sash */}
      {warriorSuit && (
        <g>
          {/* Shoulder Plates */}
          <polygon points="-44,-166 -12,-172 -14,-146 -38,-144" fill="#262930" stroke="#F4F5F7" strokeWidth="2" />
          <polygon points="44,-166 12,-172 14,-146 38,-144" fill="#262930" stroke="#F4F5F7" strokeWidth="2" />
          {/* Chest Armor + Alba-Core Diamond */}
          <polygon points="-28,-160 28,-160 16,-122 -16,-122" fill="#1C1E22" stroke="#7CF3FF" strokeWidth="2.5" />
          <polygon points="0,-152 11,-140 0,-128 -11,-140" fill="#FFFFFF" stroke="#7CF3FF" strokeWidth="2" />
          {/* Draped Waist Warrior Sash */}
          <rect x="-18" y="-88" width="36" height="12" rx="3" fill="#262930" stroke="#F4F5F7" strokeWidth="2" />
          <path d="M 10 -78 Q 36 -56 44 -34 L 24 -38 Q 18 -56 4 -76 Z" fill="#262930" stroke="#F4F5F7" strokeWidth="1.8" />
        </g>
      )}

      <path d={lArm} stroke={rim} strokeWidth={strokeW + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lArm} stroke={fillMode} strokeWidth={strokeW - 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rArm} stroke={rim} strokeWidth={strokeW + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rArm} stroke={fillMode} strokeWidth={strokeW - 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {variant === 'father' && (
        <g transform="translate(54, -215)">
          <rect x="-18" y="-30" width="36" height="22" rx="3" fill={fillMode} stroke={rim} strokeWidth="2.5" />
          <line x1="0" y1="-8" x2="0" y2="34" stroke={rim} strokeWidth="5" />
        </g>
      )}

      {variant === 'sister' && (
        <g transform="translate(48, -72)">
          <rect x="-8" y="-12" width="16" height="22" rx="3" fill="#FFFFFF" stroke="#111315" strokeWidth="2" />
        </g>
      )}

      <circle cx="0" cy={pose === 'duck' ? -156 : -200 + breath} r={variant === 'void00' ? 42 : 30} fill={fillMode} stroke={rim} strokeWidth={2.5} />

      {warriorSuit && (
        <path d={`M 0 ${-225 + breath} L 3 ${-217 + breath} L -2 ${-217 + breath} L 1 ${-209 + breath}`} stroke="#7CF3FF" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}

      {variant === 'brother' && (
        <g>
          <circle cx="-11" cy={-202 + breath} r="10" fill="#FFFFFF" stroke="#111315" strokeWidth="2.5" />
          <circle cx="11" cy={-202 + breath} r="10" fill="#FFFFFF" stroke="#111315" strokeWidth="2.5" />
        </g>
      )}

      {variant === 'sister' && (
        <g>
          <path d={`M -22 ${-224 + breath} L -40 -238 L -34 -218 Z`} fill="#1C1E22" stroke={rim} strokeWidth="1.5" />
          <path d={`M 22 ${-224 + breath} L 40 -238 L 34 -218 Z`} fill="#1C1E22" stroke={rim} strokeWidth="1.5" />
        </g>
      )}

      {!stasisWireframe && variant !== 'brother' && pose !== 'duck' && renderEyes()}
    </g>
  );
};
