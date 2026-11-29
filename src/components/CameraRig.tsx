import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

interface CameraRigProps {
  zoom: number;
  panX?: number;
  panY?: number;
  shake?: number;
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  zoom,
  panX = 0,
  panY = 0,
  shake = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const shakeX = shake > 0 ? Math.sin(frame * 2.7) * shake * 18 : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 3.3) * shake * 14 : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#000000' }}>
      <AbsoluteFill
        style={{
          transform: `translate(${panX + shakeX}px, ${panY + shakeY}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
