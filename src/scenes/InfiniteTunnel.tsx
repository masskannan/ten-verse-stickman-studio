import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const InfiniteTunnel: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const unwind = frame >= 180;
  const zoom = interpolate(frame, [0, 180, 300], [1.0, 1.35, 1.05], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: '#06141c' }}>
      <CameraRig zoom={zoom}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#06141c" />
          {[1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={width * (0.5 - 0.40 / i)}
              y={height * (0.50 - 0.30 / i)}
              width={width * (0.80 / i)}
              height={height * (0.60 / i)}
              fill="none"
              stroke={unwind ? '#00e5c8' : '#ff2d4a'}
              strokeWidth={4}
            />
          ))}
          <text x={width * 0.5} y={height * 0.24} fontSize="46" fontWeight="bold" fontFamily="monospace" fill="#00e5c8" textAnchor="middle">
            {unwind ? 'if (n==0) return;' : 'iteration: ∞'}
          </text>
          <BoneStickman x={width * 0.5} y={height * 0.72} scale={2.0} pose={unwind ? 'idle' : 'pulled'} eyeMode={unwind ? 'crescent' : 'hollow-ring'} />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
