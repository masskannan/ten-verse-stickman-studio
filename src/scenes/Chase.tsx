import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Chase: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const floorY = height * 0.78;
  const wallX = interpolate(frame, [0, 300], [-120, width * 0.62], CLAMP);
  const arunX = interpolate(frame, [0, 300], [width * 0.35, width * 0.85], CLAMP);
  const depth = 1 + Math.floor(frame / 30);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0F14' }}>
      <CameraRig zoom={1.12} shake={0.45}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#09131A" />
          {/* Growing Stack Tower & Depth Counter */}
          <text x={width * 0.5} y={height * 0.22} fontSize="48" fontWeight="bold" fontFamily="monospace" fill="#ff2d4a" textAnchor="middle">
            depth: {depth}
          </text>
          {Array.from({ length: Math.min(8, depth) }).map((_, i) => (
            <rect key={i} x={width * 0.66} y={floorY - (i + 1) * 44} width="220" height="36" fill="#1E293B" stroke="#00e5c8" strokeWidth="3" />
          ))}

          {/* Red ERROR Wall Chasing */}
          <rect x={0} y={height * 0.28} width={Math.max(0, wallX)} height={height * 0.50} fill="#ff2d4a" opacity={0.78} />
          <text x={Math.max(120, wallX - 110)} y={height * 0.52} fontSize="52" fontWeight="bold" fontFamily="monospace" fill="#FFFFFF" textAnchor="middle">
            ERROR
          </text>

          <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#040D12" />
          <BoneStickman x={arunX} y={floorY} scale={2.3} pose="run" eyeMode="hollow-ring" />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
