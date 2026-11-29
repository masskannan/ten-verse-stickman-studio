import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isSticky = frame >= 180;
  const zoom = isSticky ? interpolate(frame, [180, 300], [1.15, 1.55], CLAMP) : 1.1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141c' }}>
      <CameraRig zoom={zoom}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#06141c" />
          {!isSticky ? (
            <>
              <rect x={width * 0.14} y={height * 0.28} width={width * 0.72} height={height * 0.42} fill="#0D222D" stroke="#00e5c8" strokeWidth="4" />
              <text x={width * 0.5} y={height * 0.38} fontSize="44" fontFamily="monospace" fill="#ff2d4a" textAnchor="middle">
                base case: NULL
              </text>
              <BoneStickman x={width * 0.35} y={height * 0.78} scale={2.2} pose="idle" eyeMode="hollow-ring" />
              <BoneStickman x={width * 0.65} y={height * 0.66} scale={1.7} pose="idle" eyeMode="slit" />
            </>
          ) : (
            <g transform={`translate(${width * 0.5}, ${height * 0.50})`}>
              <rect x="-320" y="-170" width="640" height="340" fill="#FACC15" stroke="#111315" strokeWidth="8" />
              <text x="0" y="-20" fontSize="42" fontWeight="bold" fill="#111315" textAnchor="middle">
                இதை படிக்கிறவன்
              </text>
              <text x="0" y="45" fontSize="42" fontWeight="bold" fill="#111315" textAnchor="middle">
                லூப்பில் இருக்கான்
              </text>
            </g>
          )}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
