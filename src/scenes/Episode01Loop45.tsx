import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Episode01Loop45: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const floorY = height * 0.78;
  const s = 3.2;

  // Loop Velocity Match (F1349 -> F0): y=-150, zoom=1.35
  const zoom =
    frame < 30 ? interpolate(frame, [0, 30], [1.35, 1.0], CLAMP) :
    frame < 90 ? interpolate(frame, [30, 90], [1.0, 1.12], CLAMP) :
    frame < 165 ? interpolate(frame, [90, 165], [1.12, 1.25], CLAMP) :
    frame < 195 ? 1.45 :
    frame < 390 ? 1.16 :
    frame < 495 ? interpolate(frame, [390, 495], [1.1, 1.3], CLAMP) :
    frame < 660 ? interpolate(frame, [495, 660], [1.3, 1.55], CLAMP) :
    frame < 870 ? interpolate(frame, [660, 870], [1.4, 1.1], CLAMP) :
    frame < 945 ? 1.25 :
    frame < 1140 ? 1.15 :
    frame < 1215 ? 1.38 :
    interpolate(frame, [1215, 1350], [1.0, 1.35], CLAMP);

  const shake =
    frame >= 15 && frame < 45 ? interpolate(frame, [15, 45], [1.1, 0], CLAMP) :
    frame >= 495 && frame < 660 ? 0.65 : 0;

  const tilt = frame >= 390 && frame < 750 ? -7 : 0;
  const inv = frame >= 600 && frame <= 601;

  // Plate 3: Warp Tunnel (F1215-F1350 -> Seamless Loop to F0)
  if (frame >= 1215) {
    const heroY = interpolate(frame, [1215, 1290, 1350], [height * 0.45, height * 0.15, -150], {
      ...CLAMP,
      easing: Easing.in(Easing.quad),
    });
    const whiteFlash = frame >= 1290 ? interpolate(frame, [1290, 1345], [0, 0.72], CLAMP) : 0;
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/ep01_loop45_sfx.wav')} />
        <CameraRig zoom={zoom} shake={0.45}>
          <CarbonyxWorld width={width} height={height} mode="holeVortex" />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <BoneStickman x={width * 0.5} y={heroY} scale={s * 0.9} pose="pulled" eyeMode="hollow-ring" warriorSuit frictionIgnite />
            {whiteFlash > 0 && <rect width={width} height={height} fill="#F4F5F7" opacity={whiteFlash} />}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Hero Position & State across F0-F1215
  const heroY =
    frame < 30 ? interpolate(frame, [0, 15, 30], [-150, floorY, floorY], { ...CLAMP, easing: Easing.out(Easing.quad) }) :
    frame < 495 ? floorY :
    frame < 750 ? interpolate(frame, [495, 660], [floorY, height * 0.34], CLAMP) :
    frame < 870 ? interpolate(frame, [750, 870], [height * 0.38, height * 0.44], CLAMP) :
    height * 0.44;

  const heroX =
    frame >= 195 && frame < 285 ? interpolate(frame, [195, 240, 285], [width * 0.5, width * 0.76, width * 0.16], CLAMP) :
    frame >= 285 && frame < 390 ? interpolate(frame, [285, 335, 390], [width * 0.16, width * 0.80, width * 0.5], CLAMP) :
    width * 0.5;

  const heroPose =
    frame < 25 ? 'landing' :
    frame < 165 ? 'idle' :
    frame < 195 ? 'snap' :
    frame < 390 ? 'run' :
    frame < 495 ? 'idle' :
    frame < 660 ? 'run' :
    frame < 1140 ? 'pulled' : 'facepalm';

  const friction = frame >= 495;
  const riftScale = frame >= 390 ? 1.45 : 0.95;

  // Citizens Safe-Zone Continuity (Left concrete wall x < 0.20)
  const c1Saved = frame >= 260;
  const c1X = c1Saved ? width * 0.06 : width * 0.76;
  const c1Y = c1Saved ? floorY : interpolate(frame, [90, 195], [floorY, height * 0.42], CLAMP);

  const c2Saved = frame >= 360;
  const c2X = c2Saved ? width * 0.13 : width * 0.82;
  const c2Y = c2Saved ? floorY : interpolate(frame, [90, 285], [floorY, height * 0.38], CLAMP);

  // Kid + Chekhov's #FFE600 Yellow Ball
  const kidSaved = frame >= 840 && frame < 1050;
  const kidInVoid = frame >= 1050;
  const kidX =
    frame < 390 ? -200 :
    frame < 660 ? width * 0.56 :
    frame < 840 ? interpolate(frame, [660, 840], [width * 0.56, width * 0.21], CLAMP) :
    kidInVoid ? interpolate(frame, [1050, 1135], [width * 0.21, width * 0.50], CLAMP) : width * 0.21;
  const kidY =
    frame < 495 ? interpolate(frame, [390, 495], [floorY, height * 0.38], CLAMP) :
    frame < 660 ? height * 0.38 :
    frame < 840 ? interpolate(frame, [660, 840], [height * 0.38, floorY], CLAMP) :
    kidInVoid ? interpolate(frame, [1050, 1135], [floorY, height * 0.18], CLAMP) : floorY;

  // Ball Bounce (F945-F1050)
  const ballBounceT = frame >= 945 && frame < 1050 ? (frame - 945) / 105 : 0;
  const ballX = interpolate(ballBounceT, [0, 1], [width * 0.14, width * 0.50]);
  const ballY = floorY - Math.abs(Math.sin(ballBounceT * Math.PI * 3)) * 340 - ballBounceT * 420;

  return (
    <AbsoluteFill style={{ filter: inv ? 'invert(1) hue-rotate(180deg)' : undefined }}>
      <Audio src={staticFile('audio/ep01_loop45_sfx.wav')} />
      <CameraRig zoom={zoom} shake={shake} tiltDeg={tilt}>
        <CarbonyxWorld width={width} height={height} riftProgress={riftScale} nibSpireTiltDeg={frame >= 390 ? 22 : 12} nibSpirePowered={false} quakeCrack />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          {/* Left Concrete Safe-Zone Wall */}
          <rect x={0} y={height * 0.56} width={width * 0.27} height={height * 0.22} fill="#1C1E22" stroke="#F4F5F7" strokeWidth={2.5} />

          {/* Citizens */}
          {frame >= 90 && (
            <>
              <BoneStickman x={c1X} y={c1Y} scale={s * 0.55} variant="citizen" pose={c1Saved ? 'idle' : 'pulled'} eyeMode={c1Saved ? 'crescent' : 'hollow-ring'} />
              <BoneStickman x={c2X} y={c2Y} scale={s * 0.55} variant="citizen" pose={c2Saved ? 'idle' : 'pulled'} eyeMode={c2Saved ? 'crescent' : 'hollow-ring'} flipX />
            </>
          )}

          {/* Kid with Chekhov's #FFE600 Yellow Ball */}
          {frame >= 390 && frame < 1140 && (
            <BoneStickman
              x={kidX}
              y={kidY}
              scale={s * 0.50}
              variant="brother"
              pose={kidSaved ? 'idle' : 'pulled'}
              hasYellowBall={frame >= 390 && frame < 945}
            />
          )}

          {/* Bouncing #FFE600 Ball (F945-F1050) */}
          {frame >= 945 && frame < 1050 && (
            <circle cx={ballX} cy={ballY} r={18} fill="#FFE600" stroke="#111315" strokeWidth={3} />
          )}

          {/* Snap Shockwave (F175-F205) */}
          {frame >= 175 && frame < 205 && (
            <circle cx={width * 0.5 + 70} cy={floorY - 380} r={(frame - 175) * 16} fill="none" stroke="#7CF3FF" strokeWidth={6} opacity={1 - (frame - 175) / 30} />
          )}

          {/* Rock Shatter 10 Shards (F570-F650) */}
          {frame >= 570 && frame < 600 && (
            <polygon points={`${width*0.45},${height*0.2} ${width*0.55},${height*0.22} ${width*0.52},${height*0.32} ${width*0.42},${height*0.3}`} fill="#1C1E22" stroke="#F4F5F7" strokeWidth={3} />
          )}
          {frame >= 600 && frame < 650 &&
            Array.from({ length: 10 }).map((_, i) => {
              const dt = frame - 600;
              const ang = (i / 10) * Math.PI * 2;
              return (
                <polygon
                  key={i}
                  points="-14,-10 14,-6 8,12 -10,8"
                  fill="#1C1E22"
                  stroke="#7CF3FF"
                  strokeWidth={2}
                  transform={`translate(${width * 0.5 + Math.cos(ang) * dt * 15}, ${height * 0.30 + Math.sin(ang) * dt * 15}) rotate(${dt * 12})`}
                />
              );
            })}

          {/* Hero #05 */}
          <BoneStickman
            x={heroX}
            y={heroY}
            scale={s * 0.88}
            pose={heroPose}
            eyeMode={frame >= 1140 ? 'hollow-ring' : friction || (frame >= 165 && frame < 195) ? 'flare' : 'slit'}
            warriorSuit={friction}
            frictionIgnite={friction}
          />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
