import React from 'react';
import { useCurrentFrame } from 'remotion';

interface ArunActorProps {
  x: number;
  y: number;
  scale?: number;
  pose?: 'sit' | 'idle' | 'run' | 'leap' | 'duck' | 'fall' | 'reach' | 'toast';
  variant?: 'arun' | 'null' | 'variable';
  pixelFlicker?: boolean;
  flipX?: boolean;
  holdingMug?: boolean;
}

export const ArunActor: React.FC<ArunActorProps> = ({
  x,
  y,
  scale = 1,
  pose = 'idle',
  variant = 'arun',
  pixelFlicker = false,
  flipX = false,
  holdingMug = false,
}) => {
  const frame = useCurrentFrame();
  const stride = Math.sin(frame * 0.7) * 28;
  const flicker = pixelFlicker && frame % 4 < 2 ? 0.65 : 1;

  const bodyColor = variant === 'null' ? '#9CA3AF' : variant === 'variable' ? '#00F5D4' : '#4B5563';
  const skinColor = variant === 'null' ? '#D1D5DB' : variant === 'variable' ? '#99F6E4' : '#F3C6A5';
  const stroke = variant === 'variable' ? '#00F5D4' : '#0F172A';

  let torsoRot = 0;
  let lLeg = 'M -12 -65 L -16 0';
  let rLeg = 'M 12 -65 L 16 0';
  let lArm = 'M -22 -140 L -38 -92';
  let rArm = 'M 22 -140 L 38 -92';

  if (pose === 'run') {
    torsoRot = 14;
    lLeg = `M -10 -65 L ${-24 + stride} -30 L ${-34 + stride} 0`;
    rLeg = `M 10 -65 L ${24 - stride} -30 L ${18 - stride} 0`;
    lArm = `M -20 -138 L ${-36 - stride} -105`;
    rArm = `M 20 -138 L ${36 + stride} -105`;
  } else if (pose === 'leap') {
    torsoRot = 22;
    lLeg = 'M -10 -65 L -42 -35 L -55 -50';
    rLeg = 'M 10 -65 L 40 -22 L 28 0';
    lArm = 'M -20 -138 L -55 -165';
    rArm = 'M 20 -138 L 62 -150';
  } else if (pose === 'duck') {
    torsoRot = 35;
    lLeg = 'M -10 -45 L -24 -20 L -24 0';
    rLeg = 'M 10 -45 L 24 -20 L 24 0';
  } else if (pose === 'fall') {
    torsoRot = 78;
  } else if (pose === 'reach') {
    rArm = 'M 22 -140 L 68 -155';
  } else if (pose === 'toast') {
    rArm = 'M 22 -140 L 52 -175';
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale}) rotate(${torsoRot})`} opacity={flicker}>
      <path d={lLeg} stroke={stroke} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d={rLeg} stroke={stroke} strokeWidth={13} strokeLinecap="round" fill="none" />
      {/* Grey Hoodie Torso */}
      <rect x="-26" y="-148" width="52" height="86" rx="14" fill={bodyColor} stroke={stroke} strokeWidth={3} />
      <path d={lArm} stroke={bodyColor} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d={rArm} stroke={bodyColor} strokeWidth={13} strokeLinecap="round" fill="none" />

      {/* DEBUG FUEL White Mug */}
      {holdingMug && (
        <g transform="translate(52, -184)">
          <rect x="-12" y="-14" width="24" height="28" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <text x="0" y="3" fontSize="6" fontWeight="bold" fill="#111315" textAnchor="middle">DF</text>
        </g>
      )}

      {/* Head */}
      <circle cx="0" cy="-176" r="27" fill={skinColor} stroke={stroke} strokeWidth={3} />
      {variant === 'arun' && (
        <g>
          {/* Hair + Stubble + Thin Black-Rim Glasses */}
          <path d="M -26 -184 Q 0 -212 26 -184" fill="#1E293B" />
          <rect x="-19" y="-184" width="16" height="11" rx="2" fill="none" stroke="#111315" strokeWidth="2.5" />
          <rect x="3" y="-184" width="16" height="11" rx="2" fill="none" stroke="#111315" strokeWidth="2.5" />
          <line x1="-3" y1="-178" x2="3" y2="-178" stroke="#111315" strokeWidth="2.5" />
          <circle cx="-11" cy="-178" r="2.2" fill="#111315" />
          <circle cx="11" cy="-178" r="2.2" fill="#111315" />
        </g>
      )}
    </g>
  );
};
