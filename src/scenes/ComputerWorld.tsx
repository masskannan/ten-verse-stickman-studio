import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const ComputerWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const fallY = interpolate(frame, [0, 120], [-180, height * 0.78], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const zoom = interpolate(frame, [0, 80, 180], [1.65, 1.0, 1.08], CLAMP);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.35);

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141c' }}>
      <CameraRig zoom={zoom}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#06141c" />
          {/* CPU Pulsing Factory in Center */}
          <rect x={width * 0.34} y={height * 0.24} width={width * 0.32} height={height * 0.24} rx="12" fill="#0B222E" stroke="#00e5c8" strokeWidth={4 + pulse * 4} />
          <text x={width * 0.5} y={height * 0.37} fontSize="48" fontWeight="bold" fontFamily="monospace" fill="#00e5c8" textAnchor="middle">CPU</text>

          {/* RAM Shelves with Hex Addresses */}
          <rect x={width * 0.06} y={height * 0.32} width={width * 0.22} height={height * 0.42} fill="#091B24" stroke="#38BDF8" strokeWidth="3" />
          <text x={width * 0.17} y={height * 0.39} fontSize="42" fontFamily="monospace" fill="#38BDF8" textAnchor="middle">0x7ffe</text>

          {/* STACK Tower */}
          <rect x={width * 0.72} y={height * 0.30} width={width * 0.22} height={height * 0.44} fill="#091B24" stroke="#ff2d4a" strokeWidth="3" />
          <text x={width * 0.83} y={height * 0.38} fontSize="42" fontFamily="monospace" fill="#ff2d4a" textAnchor="middle">STACK</text>

          {/* Data Bus Floor */}
          <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill="#030B10" stroke="#00e5c8" strokeWidth="3" />
          <BoneStickman x={width * 0.5} y={fallY} scale={2.5} pose={frame < 120 ? 'pulled' : 'landing'} eyeMode="hollow-ring" />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
