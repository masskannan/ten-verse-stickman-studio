import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Episode01MaxLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const floorY = height * 0.78;
  const s = 3.2;

  // F0 === F900 Exact Camera & Pose Match
  const zoom =
    frame < 90 ? interpolate(frame, [0, 90], [1.0, 1.15], CLAMP) :
    frame < 165 ? 1.25 :
    frame < 270 ? interpolate(frame, [165, 270], [1.25, 1.08], CLAMP) :
    frame < 310 ? 1.45 :
    frame < 520 ? interpolate(frame, [310, 520], [1.18, 1.32], CLAMP) :
    frame < 650 ? interpolate(frame, [520, 650], [1.32, 1.05], CLAMP) :
    interpolate(frame, [650, 900], [1.05, 1.0], CLAMP);

  const shake =
    (frame >= 170 && frame < 200) ? 0.65 :
    (frame >= 490 && frame < 525) ? 0.95 :
    (frame >= 655 && frame < 680) ? 0.55 : 0;

  const inv = frame >= 495 && frame <= 496;

  // Crooked Friction-Lantern Angle: Crooked (-18deg) at F0 & F900, Straight (0deg) at F126..F175!
  const lanternTilt =
    frame < 120 ? -18 :
    frame < 135 ? interpolate(frame, [120, 135], [-18, 0], CLAMP) :
    frame < 175 ? 0 :
    frame < 190 ? interpolate(frame, [175, 190], [0, -18], CLAMP) : -18;

  // Runaway Needle-Pod X
  const podX =
    frame >= 165 && frame < 270 ? interpolate(frame, [165, 270], [-180, width + 220], CLAMP) :
    frame >= 450 && frame < 530 ? interpolate(frame, [450, 495, 530], [width + 150, width * 0.55, -260], CLAMP) :
    -400;

  // Hero Position across the 30.0s Loop (ALWAYS cleanly inside 9:16 safe-zone!)
  const heroX =
    frame < 90 ? width * 0.42 :
    frame < 165 ? interpolate(frame, [90, 120, 165], [width * 0.42, width * 0.66, width * 0.48], CLAMP) :
    frame < 270 ? interpolate(frame, [165, 210, 270], [width * 0.48, width * 0.62, width * 0.28], CLAMP) :
    frame < 450 ? interpolate(frame, [270, 360, 450], [width * 0.28, width * 0.55, width * 0.48], CLAMP) :
    frame < 650 ? interpolate(frame, [450, 500, 650], [width * 0.48, width * 0.52, width * 0.42], CLAMP) :
    width * 0.42;

  const heroY =
    frame < 270 ? floorY :
    frame < 450 ? interpolate(frame, [270, 340, 450], [floorY, height * 0.62, height * 0.48], CLAMP) :
    frame < 520 ? interpolate(frame, [450, 495, 520], [height * 0.48, height * 0.44, height * 0.36], CLAMP) :
    frame < 660 ? interpolate(frame, [520, 660], [height * 0.36, floorY], { ...CLAMP, easing: Easing.in(Easing.quad) }) :
    floorY;

  const heroPose =
    frame < 90 ? 'idle' :
    frame < 120 ? 'walk' :
    frame < 140 ? 'shield' :
    frame < 175 ? 'idle' :
    frame < 270 ? 'pulled' :
    frame < 300 ? 'snap' :
    frame < 495 ? 'run' :
    frame < 660 ? 'landing' :
    frame < 695 ? 'landing' : 'idle';

  const warrior = frame >= 295 && frame < 720;
  const eyeMode =
    frame < 50 ? 'crescent' :
    frame < 140 ? 'slit' :
    frame < 175 ? 'crescent' :
    frame < 275 ? 'hollow-ring' :
    warrior ? 'flare' :
    frame < 840 ? 'crescent' : 'slit';

  const showBalcony = frame < 270 || frame >= 600;

  return (
    <AbsoluteFill style={{ filter: inv ? 'invert(1) hue-rotate(180deg)' : undefined }}>
      <Audio src={staticFile('audio/ep01_maxloop_sfx.wav')} />
      <CameraRig zoom={zoom} shake={shake}>
        <CarbonyxWorld width={width} height={height} warmInterior={showBalcony} sootIntensity={showBalcony ? 0.35 : 1.2} />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          {/* Balcony Wall + Crooked Friction-Lantern Frame (F0 === F900) */}
          {showBalcony && (
            <g>
              <rect x={width * 0.62} y={height * 0.32} width={width * 0.24} height={height * 0.46} fill="#1C1E22" stroke="#F4F5F7" strokeWidth={2.5} />
              <g transform={`translate(${width * 0.74}, ${height * 0.44}) rotate(${lanternTilt})`}>
                <rect x="-36" y="-48" width="72" height="96" rx="6" fill="#262930" stroke="#7CF3FF" strokeWidth={3} />
                <rect x="-18" y="-28" width="36" height="56" rx="4" fill="#FFE8B3" />
              </g>
            </g>
          )}

          {/* 400 km/h Runaway Needle-Pod */}
          {podX > -350 && podX < width + 250 && (
            <g>
              <line x1={podX - 280} y1={height * 0.62} x2={podX} y2={height * 0.62} stroke="#7CF3FF" strokeWidth={6} opacity={0.85} />
              <polygon points={`${podX},${height * 0.59} ${podX + 95},${height * 0.62} ${podX},${height * 0.65}`} fill="#111315" stroke="#F4F5F7" strokeWidth={3} />
            </g>
          )}

          {/* Snap Shockwave (F278-F310) */}
          {frame >= 278 && frame < 310 && (
            <circle cx={heroX + 60} cy={heroY - 340} r={(frame - 278) * 16} fill="none" stroke="#7CF3FF" strokeWidth={6} opacity={1 - (frame - 278) / 32} />
          )}

          {/* 3 Solidified #7CF3FF Smear-Platforms during Chase (F310-F500) */}
          {frame >= 310 && frame < 500 && [0.68, 0.56, 0.46].map((py, idx) => (
            <line key={idx} x1={width * (0.25 + idx * 0.12)} y1={height * py} x2={width * (0.45 + idx * 0.12)} y2={height * py} stroke="#7CF3FF" strokeWidth={6} />
          ))}

          {/* 2-Frame Invert Impact Ring (F495-F530) */}
          {frame >= 495 && frame < 530 && (
            <circle cx={width * 0.54} cy={height * 0.48} r={(frame - 495) * 18} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={1 - (frame - 495) / 35} />
          )}

          {/* Hero #05 PENCIL STYLE (100% Centered & Unclipped!) */}
          <BoneStickman
            x={heroX}
            y={heroY}
            scale={s * 0.88}
            pose={heroPose}
            eyeMode={eyeMode}
            warriorSuit={warrior}
            frictionIgnite={warrior}
            flipX={frame >= 450 && frame < 520}
          />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
