import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const crash = interpolate(frame, [8, 32], [0, 1], { ...CLAMP, easing: Easing.out(Easing.bounce) });
  const shake = frame >= 8 && frame <= 30 ? interpolate(frame, [8, 30], [0.9, 0], CLAMP) : 0;
  const zoom = interpolate(frame, [0, 60], [1.15, 1.0], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <CameraRig zoom={zoom} shake={shake}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#06141c" opacity={0.35} />
          {/* Collapsing Stack Tower of Plates */}
          {Array.from({ length: 7 }).map((_, i) => {
            const baseY = height * 0.65 - i * 68;
            const dropY = baseY + crash * (i * 52 + 120);
            const rot = crash * (rnd(i + 1) - 0.5) * 65;
            const dx = crash * (rnd(i + 7) - 0.5) * 260;
            return (
              <g key={i} transform={`translate(${width * 0.5 + dx}, ${dropY}) rotate(${rot})`}>
                <rect x="-180" y="-26" width="360" height="52" rx="8" fill="#0F2936" stroke="#00e5c8" strokeWidth="4" />
                <text x="0" y="14" fontSize="42" fontWeight="bold" fontFamily="monospace" fill="#00e5c8" textAnchor="middle">
                  findBug()
                </text>
              </g>
            );
          })}
          {/* Red ERROR: stack overflow */}
          <text
            x={width * 0.5}
            y={height * 0.44}
            fontSize="52"
            fontWeight="bold"
            fontFamily="monospace"
            fill="#ff2d4a"
            textAnchor="middle"
            opacity={frame >= 18 ? 1 : 0}
          >
            ERROR: stack overflow
          </text>
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
