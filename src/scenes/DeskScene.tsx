import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface DeskSceneProps {
  mode: 'intro' | 'outro';
}

export const DeskScene: React.FC<DeskSceneProps> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const isIntro = mode === 'intro';
  const zoom = isIntro
    ? interpolate(frame, [0, 120, 180], [1.45, 1.15, 1.55], CLAMP)
    : interpolate(frame, [0, 140, 179], [1.15, 1.35, 1.45], CLAMP);

  const whiteFlash = isIntro && frame >= 135 && frame <= 138 ? 0.92 : 0;
  const steamPhase = (frame * 2.4) % 90;
  const typed = isIntro && frame >= 95;
  const outroError = !isIntro && frame >= 90;

  return (
    <AbsoluteFill style={{ backgroundColor: '#120C08' }}>
      <CameraRig zoom={zoom}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <linearGradient id="warmOffice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06141c" />
              <stop offset="100%" stopColor="#2A160B" />
            </linearGradient>
          </defs>
          <rect width={width} height={height} fill="url(#warmOffice)" />

          {/* Wall Clock stuck at 3:07 */}
          <g transform={`translate(${width * 0.80}, ${height * 0.25})`}>
            <circle r="56" fill="#0B1922" stroke="#FF8A3D" strokeWidth="4" />
            <line x1="0" y1="0" x2="-24" y2="-6" stroke="#FFFFFF" strokeWidth="5" />
            <line x1="0" y1="0" x2="22" y2="30" stroke="#00e5c8" strokeWidth="4" />
            <text x="0" y="96" fontSize="42" fontWeight="bold" fill="#FF8A3D" textAnchor="middle">3:07</text>
          </g>

          {/* Monitor */}
          <rect x={width * 0.14} y={height * 0.36} width={width * 0.72} height={height * 0.26} rx="14" fill="#071118" stroke="#1E293B" strokeWidth="10" />
          {/* Yellow Sticky Note */}
          <rect x={width * 0.71} y={height * 0.56} width="90" height="75" fill="#FACC15" />

          {/* Screen Text */}
          <text
            x={width * 0.5}
            y={height * 0.49}
            fontSize="44"
            fontWeight="bold"
            fontFamily="monospace"
            fill={typed ? '#00e5c8' : '#ff2d4a'}
            textAnchor="middle"
          >
            {typed ? 'findBug()' : outroError ? 'ERROR: stack overflow' : 'findBug()'}
          </text>
          {outroError && (
            <text x={width * 0.5} y={height * 0.55} fontSize="42" fontFamily="monospace" fill="#00e5c8" textAnchor="middle">
              depth: 0
            </text>
          )}

          {/* White DEBUG FUEL Mug + Steam */}
          <g transform={`translate(${width * 0.22}, ${height * 0.72})`}>
            <path d={`M -10 ${-45 - steamPhase} Q 10 ${-68 - steamPhase} -8 ${-90 - steamPhase}`} stroke="#FFFFFF" strokeWidth="4" fill="none" opacity={1 - steamPhase / 90} />
            <rect x="-36" y="-38" width="72" height="76" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
            <text x="0" y="-2" fontSize="14" fontWeight="bold" fill="#111315" textAnchor="middle">DEBUG</text>
            <text x="0" y="18" fontSize="14" fontWeight="bold" fill="#FF6B2B" textAnchor="middle">FUEL</text>
          </g>

          {/* Arun at Desk (identically posed at F60 and F1620) */}
          <BoneStickman x={width * 0.52} y={height * 0.86} scale={2.4} pose={typed ? 'snap' : 'idle'} eyeMode="slit" />
        </svg>
      </CameraRig>
      {whiteFlash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${whiteFlash})` }} />}
    </AbsoluteFill>
  );
};
