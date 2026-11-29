import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CARBONYX_PALETTE } from '../lore/world_01_carbonyx';

export type EyeMode = 'crescent' | 'slit' | 'twin-sparks' | 'hollow-ring' | 'flare';
export type ScarfMode = 'flowing' | 'spiky' | 'drooping';
export type ActorVariant = 'hero05' | 'father' | 'mother' | 'brother' | 'sister' | 'citizen' | 'void00' | 'world2hero';

interface StickmanActorProps {
  x: number;
  y: number;
  scale?: number;
  pose?: 'idle' | 'sprint' | 'landing' | 'snag' | 'punch' | 'shield' | 'tumble' | 'weaponReady';
  eyeMode?: EyeMode;
  scarfMode?: ScarfMode;
  frictionIgnite?: boolean;
  stasisWireframe?: boolean;
  smearTrails?: boolean;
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
  frictionIgnite = false,
  stasisWireframe = false,
  smearTrails = false,
  variant = 'hero05',
  flipX = false,
}) => {
  const frame = useCurrentFrame();
  const breath = stasisWireframe ? 0 : Math.sin(frame * 0.16) * 2.5;
  const wave = stasisWireframe ? 0 : Math.sin(frame * 0.35) * 10;

  const core = variant === 'void00'
    ? CARBONYX_PALETTE.void00CorruptionPitchBlack.hex
    : variant === 'world2hero'
    ? '#1B0B3B'
    : CARBONYX_PALETTE.groundBasaltCarbonFloor.hex;

  const rim = stasisWireframe
    ? '#FFFFFF'
    : variant === 'void00'
    ? CARBONYX_PALETTE.void00FractureGlitchCrimson.hex
    : variant === 'world2hero'
    ? '#00F5D4'
    : frictionIgnite
    ? CARBONYX_PALETTE.techRimElectrostaticIce.hex
    : CARBONYX_PALETTE.skyZenithMist.hex;

  const strokeW = frictionIgnite ? 17 : variant === 'father' ? 15 : 11;
  const fillMode = stasisWireframe ? 'none' : core;

  const renderEyes = () => {
    const eyeColor = variant === 'void00' ? '#FF003C' : variant === 'world2hero' ? '#00F5D4' : '#FFFFFF';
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
          <ellipse cx="-11" cy="-200" rx="8" ry="4" fill={eyeColor} />
          <ellipse cx="11" cy="-200" rx="8" ry="4" fill={eyeColor} />
          <line x1="-28" y1="-200" x2="28" y2="-200" stroke="#7CF3FF" strokeWidth="3" />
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

  const renderScarf = () => {
    if (variant !== 'hero05' && variant !== 'mother' && variant !== 'sister') return null;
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
    if (scarfMode === 'drooping') {
      return (
        <path
          d="M -6 -162 Q -24 -120 -18 -75 Q -8 -115 4 -158 Z"
          fill={stasisWireframe ? 'none' : '#1C1E22'}
          stroke={rim}
          strokeWidth="2"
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

  const stride = Math.sin(frame * 0.75) * 34;
  const punchAlt = Math.sin(frame * 1.45) > 0;

  let lArm = `M 0 ${-150 + breath} L -38 ${-105 + breath} L -22 ${-65 + breath}`;
  let rArm = `M 0 ${-150 + breath} L 40 ${-110 + breath} L 58 ${-70 + breath}`;
  let lLeg = 'M 0 -75 L -26 -35 L -32 0';
  let rLeg = 'M 0 -75 L 28 -35 L 34 0';
  let torso = `M 0 ${-168 + breath} L 0 -75`;

  if (pose === 'sprint') {
    torso = 'M 16 -164 L -6 -75';
    lArm = `M 12 -150 L ${-30 - stride * 0.6} -122 L ${-52 - stride} -144`;
    rArm = `M 12 -150 L ${46 + stride * 0.6} -118 L ${72 + stride} -96`;
    lLeg = `M -6 -75 L ${-34 + stride} -38 L ${-54 + stride * 1.1} -6`;
    rLeg = `M -6 -75 L ${30 - stride} -32 L ${18 - stride * 1.1} 0`;
  } else if (pose === 'landing') {
    torso = 'M 6 -128 L 0 -55';
    lArm = 'M 4 -116 L -34 -72 L -46 -12';
    rArm = 'M 4 -116 L 44 -148 L 68 -135';
    lLeg = 'M 0 -55 L -38 -25 L -44 0';
    rLeg = 'M 0 -55 L 34 -18 L 48 0';
  } else if (pose === 'punch') {
    torso = 'M 18 -164 L -8 -75';
    lArm = punchAlt ? 'M 14 -148 L 62 -158 L 108 -164' : 'M 14 -148 L -28 -126 L -12 -104';
    rArm = punchAlt ? 'M 14 -148 L -26 -128 L -10 -106' : 'M 14 -148 L 64 -146 L 112 -142';
    lLeg = 'M -8 -75 L -48 -38 L -56 0';
    rLeg = 'M -8 -75 L 36 -30 L 44 0';
  } else if (pose === 'snag') {
    const yank = Math.sin(frame * 0.6) * 8;
    torso = `M ${-22 + yank} -160 L 6 -75`;
    lArm = `M ${-18 + yank} -146 L -54 -156 L -74 -140`;
    rArm = `M ${-18 + yank} -146 L 24 -125 L 36 -95`;
  } else if (pose === 'shield') {
    torso = 'M 0 -168 L 0 -75';
    lArm = 'M 0 -150 L -32 -130 L -14 -105';
    rArm = 'M 0 -150 L 34 -185 L 54 -215';
  } else if (pose === 'tumble') {
    torso = 'M -24 -142 L 24 -105';
    lArm = 'M -16 -136 L -52 -162 L -68 -135';
    rArm = 'M -16 -136 L 26 -170 L 52 -150';
    lLeg = 'M 24 -105 L 60 -132 L 74 -95';
    rLeg = 'M 24 -105 L 48 -68 L 18 -48';
  } else if (pose === 'weaponReady') {
    lArm = `M 0 ${-150 + breath} L -36 -115 L -48 -85`;
    rArm = `M 0 ${-150 + breath} L 46 -132 L 78 -150`;
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {smearTrails && (
        <g opacity={0.42}>
          <path d={torso} stroke="#111315" strokeWidth={strokeW + 10} strokeLinecap="round" transform="translate(-38, -8)" />
          <path d={rArm} stroke="#111315" strokeWidth={strokeW + 6} strokeLinecap="round" transform="translate(-44, -6)" fill="none" />
          <path d={lLeg} stroke="#111315" strokeWidth={strokeW + 6} strokeLinecap="round" transform="translate(-32, -4)" fill="none" />
        </g>
      )}

      {frictionIgnite && (
        <g>
          <path d={`M -38 -225 L ${-18 + wave * 0.4} -188 L -42 -162 L -12 -118`} stroke="#7CF3FF" strokeWidth="3.5" fill="none" />
          <path d={`M 38 -210 L ${18 - wave * 0.4} -170 L 46 -138 L 22 -88`} stroke="#7CF3FF" strokeWidth="3.5" fill="none" />
        </g>
      )}

      {renderScarf()}

      <path d={lLeg} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={lLeg} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={rLeg} stroke={rim} strokeWidth={strokeW + 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={rLeg} stroke={fillMode} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none" />

      <path d={torso} stroke={rim} strokeWidth={strokeW + 4} strokeLinecap="round" fill="none" />
      <path d={torso} stroke={fillMode} strokeWidth={strokeW + 1} strokeLinecap="round" fill="none" />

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

      {variant === 'world2hero' && (
        <line x1="78" y1="-150" x2="132" y2="-212" stroke="#00F5D4" strokeWidth="6" strokeLinecap="round" />
      )}

      <circle
        cx="0"
        cy={-200 + breath}
        r={variant === 'void00' ? 42 : 30}
        fill={fillMode}
        stroke={rim}
        strokeWidth={2.5}
      />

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

      {!stasisWireframe && variant !== 'brother' && renderEyes()}
    </g>
  );
};
