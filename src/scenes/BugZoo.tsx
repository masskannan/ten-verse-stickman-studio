import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const BugZoo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const floorY = height * 0.78;
  const walkX = interpolate(frame, [0, 300], [width * 0.14, width * 0.82], CLAMP);
  const leakH = interpolate(frame, [60, 280], [10, 140], CLAMP);
  const mb = Math.floor(interpolate(frame, [60, 280], [12, 999], CLAMP));

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141c' }}>
      <CameraRig zoom={1.06}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#06141c" />
          {/* Memory Leak Water */}
          <rect x={0} y={floorY - leakH} width={width} height={leakH} fill="#0284C7" opacity={0.45} />
          <text x={width * 0.5} y={height * 0.24} fontSize="44" fontWeight="bold" fontFamily="monospace" fill="#38BDF8" textAnchor="middle">
            LEAK: {mb} MB
          </text>

          {/* Null Pointer Ghost */}
          <circle cx={width * 0.28} cy={height * 0.52} r="36" fill="#94A3B8" opacity={0.75} />
          <text x={width * 0.28} y={height * 0.45} fontSize="42" fontFamily="monospace" fill="#ff2d4a" textAnchor="middle">NullPtr</text>

          {/* Infinite Loop Treadmill Stickman */}
          <rect x={width * 0.62} y={floorY - 18} width="180" height="18" fill="#1E293B" stroke="#00e5c8" strokeWidth="3" />
          <BoneStickman x={width * 0.71} y={floorY - 18} scale={1.7} pose="run" />

          {/* Stack-Trace Footprints & Breakpoint Flag */}
          {[0.25, 0.42, 0.58, 0.75].map((fx, i) => (
            <circle key={i} cx={width * fx} cy={floorY + 24} r="10" fill="#00e5c8" opacity={0.7} />
          ))}
          <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#040D12" />
          <BoneStickman x={walkX} y={floorY} scale={2.4} pose="walk" eyeMode="slit" />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
