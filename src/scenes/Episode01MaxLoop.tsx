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

  const zoom =
    frame < 90 ? interpolate(frame, [0, 90], [1.0, 1.12], CLAMP) :
    frame < 165 ? 1.22 :
    frame < 270 ? interpolate(frame, [165, 270], [1.22, 1.05], CLAMP) :
    frame < 310 ? 1.38 :
    frame < 520 ? interpolate(frame, [310, 520], [1.15, 1.28], CLAMP) :
    frame < 650 ? interpolate(frame, [520, 650], [1.28, 1.05], CLAMP) :
    interpolate(frame, [650, 900], [1.05, 1.0], CLAMP);

  const shake =
    (frame >= 170 && frame < 200) ? 0.65 :
    (frame >= 490 && frame < 525) ? 0.95 :
    (frame >= 655 && frame < 680) ? 0.55 : 0;

  const inv = frame >= 495 && frame <= 496;

  // Crooked Friction-Lantern on LEFT Balcony Wall (x = 0.18)
  const lanternTilt =
    frame < 120 ? -18 :
    frame < 135 ? interpolate(frame, [120, 135], [-18, 0], CLAMP) :
    frame < 175 ? 0 :
    frame < 190 ? interpolate(frame, [175, 190], [0, -18], CLAMP) : -18;

  // Logical Pod Trajectory: Left -> Right (F165-F240), stays VISIBLE ahead of #05 during chase (F240-F495), blasted off RIGHT after kick (F495-F540)
  const podX =
    frame < 165 ? -400 :
    frame < 240 ? interpolate(frame, [165, 240], [-180, width * 0.78], CLAMP) :
    frame < 495 ? width * 0.78 + Math.sin(frame * 0.25) * 18 :
    frame < 540 ? interpolate(frame, [495, 540], [width * 0.78, width + 320], CLAMP) :
    width + 400;

  const podY =
    frame < 240 ? height * 0.62 :
    frame < 495 ? interpolate(frame, [240, 495], [height * 0.62, height * 0.44], CLAMP) :
    height * 0.44;

  // Logical Hero Trajectory: Stands at 0.48 -> steps LEFT to 0.30 to fix lantern -> dragged RIGHT to 0.54 by Pod -> chases Pod at 0.46 -> kicks Pod at 0.60 -> Recoil arcs LEFT back to balcony 0.48!
  const heroX =
    frame < 90 ? width * 0.48 :
    frame < 155 ? interpolate(frame, [90, 120, 155], [width * 0.48, width * 0.30, width * 0.46], CLAMP) :
    frame < 270 ? interpolate(frame, [155, 200, 270], [width * 0.46, width * 0.56, width * 0.42], CLAMP) :
    frame < 495 ? interpolate(frame, [270, 450, 495], [width * 0.42, width * 0.50, width * 0.62], CLAMP) :
    frame < 660 ? interpolate(frame, [495, 660], [width * 0.62, width * 0.48], CLAMP) :
    width * 0.48;

  const heroY =
    frame < 240 ? floorY :
    frame < 495 ? interpolate(frame, [240, 340, 495], [floorY, height * 0.60, height * 0.46], CLAMP) :
    frame < 660 ? interpolate(frame, [495, 560, 660], [height * 0.46, height * 0.34, floorY], { ...CLAMP, easing: Easing.out(Easing.quad) }) :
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

  const flipHero = frame >= 90 && frame < 145;
  const warrior = frame >= 295 && frame < 720;
  const eyeMode =
    frame < 50 ? 'crescent' :
    frame < 145 ? 'slit' :
    frame < 175 ? 'crescent' :
    frame < 275 ? 'hollow-ring' :
    warrior ? 'flare' :
    frame < 840 ? 'crescent' : 'slit';

  const showBalcony = frame < 240 || frame >= 600;

  return (
    <AbsoluteFill style={{ filter: inv ? 'invert(1) hue-rotate(180deg)' : undefined }}>
      <Audio src={staticFile('audio/ep01_maxloop_sfx.wav')} />
      <CameraRig zoom={zoom} shake={shake}>
        <CarbonyxWorld width={width} height={height} warmInterior={showBalcony} sootIntensity={showBalcony ? 0.35 : 1.2} />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          {/* Left Balcony Wall + Crooked Friction-Lantern (F0 === F900) */}
          {showBalcony && (
            <g>
              <rect x={width * 0.08} y={height * 0.32} width={width * 0.24} height={height * 0.46} fill="#1C1E22" stroke="#F4F5F7" strokeWidth={2.5} />
              <g transform={`translate(${width * 0.20}, ${height * 0.44}) rotate(${lanternTilt})`}>
                <rect x="-36" y="-48" width="72" height="96" rx="6" fill="#262930" stroke="#7CF3FF" strokeWidth={3} />
                <rect x="-18" y="-28" width="36" height="56" rx="4" fill="#FFE8B3" />
              </g>
            </g>
          )}

          {/* Visible Runaway Needle-Pod ahead of #05 */}
          {podX > -300 && podX < width + 280 && (
            <g>
              <line x1={podX - 240} y1={podY} x2={podX} y2={podY} stroke="#7CF3FF" strokeWidth={6} opacity={0.85} />
              <polygon points={`${podX},${podY - 18} ${podX + 95},${podY} ${podX},${podY + 18}`} fill="#111315" stroke="#F4F5F7" strokeWidth={3} />
            </g>
          )}

          {/* Snap Shockwave (F278-F310) */}
          {frame >= 278 && frame < 310 && (
            <circle cx={heroX + 60} cy={heroY - 340} r={(frame - 278) * 16} fill="none" stroke="#7CF3FF" strokeWidth={6} opacity={1 - (frame - 278) / 32} />
          )}

          {/* 3 Solidified #7CF3FF Smear-Platforms */}
          {frame >= 310 && frame < 500 && [0.68, 0.58, 0.48].map((py, idx) => (
            <line key={idx} x1={width * (0.28 + idx * 0.12)} y1={height * py} x2={width * (0.48 + idx * 0.12)} y2={height * py} stroke="#7CF3FF" strokeWidth={6} />
          ))}

          {/* 2-Frame Invert Kick Ring */}
          {frame >= 495 && frame < 530 && (
            <circle cx={width * 0.70} cy={podY} r={(frame - 495) * 18} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={1 - (frame - 495) / 35} />
          )}

          {/* Hero #05 */}
          <BoneStickman
            x={heroX}
            y={heroY}
            scale={s * 0.88}
            pose={heroPose}
            eyeMode={eyeMode}
            warriorSuit={warrior}
            frictionIgnite={warrior}
            flipX={flipHero}
          />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
