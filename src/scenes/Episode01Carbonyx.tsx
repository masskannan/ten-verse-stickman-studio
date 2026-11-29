import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CYAN = '#7CF3FF';

const GlowDefs: React.FC = () => (
  <defs>
    <filter id="cglow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

const SceneDirectorCut: React.FC<{ f: number; width: number; height: number }> = ({ f, width, height }) => {
  const isReels = height > width;
  const floorY = height * 0.78;
  const s = isReels ? 3.2 : 2.1;

  // F0-F390 (00.0-13.0s): Meteor Loop Landing -> Snap -> Single-Take Double Rescue
  if (f < 390) {
    const heroDropY = interpolate(f, [0, 15], [-160, floorY], { ...CLAMP, easing: Easing.in(Easing.cubic) });
    const zoom =
      f < 30
        ? interpolate(f, [0, 15, 30], [1.35, 1.0, 1.05], CLAMP)
        : f < 90
          ? interpolate(f, [30, 90], [1.05, 1.12], CLAMP)
          : f < 165
            ? interpolate(f, [90, 165], [1.12, 1.24], CLAMP)
            : f < 195
              ? interpolate(f, [165, 180, 195], [1.24, 1.46, 1.16], CLAMP)
              : 1.16;

    const shake = f >= 14 && f < 34 ? interpolate(f, [14, 34], [1.3, 0], CLAMP) : f >= 174 && f < 185 ? 0.5 : 0.08;
    const panY = f >= 90 && f < 165 ? interpolate(f, [90, 145], [0, -75], CLAMP) : 0;

    // Citizen 1: pulled up (F60-F235), grabbed & dropped at Left Safe-Zone (F235-F270)
    const c1X = f < 235 ? width * 0.72 : interpolate(f, [235, 270], [width * 0.72, width * 0.14], CLAMP);
    const c1Y =
      f < 235
        ? interpolate(f, [50, 235], [floorY, height * 0.42], CLAMP)
        : interpolate(f, [235, 270], [height * 0.42, floorY], CLAMP);
    const c1Safe = f >= 270;

    // Citizen 2: pulled higher (F60-F330), grabbed & dropped at Left Safe-Zone (F330-F365)
    const c2X = f < 330 ? width * 0.84 : interpolate(f, [330, 365], [width * 0.84, width * 0.21], CLAMP);
    const c2Y =
      f < 330
        ? interpolate(f, [50, 330], [floorY, height * 0.34], CLAMP)
        : interpolate(f, [330, 365], [height * 0.34, floorY], CLAMP);
    const c2Safe = f >= 365;

    // Hero #05 choreography
    let hX = width * 0.5;
    let hY = f < 15 ? heroDropY : floorY;
    let hPose: 'landing' | 'idle' | 'snap' | 'run' = f < 42 ? 'landing' : f >= 165 && f < 195 ? 'snap' : 'idle';
    let hFlip = false;

    if (f >= 195 && f < 285) {
      hPose = 'run';
      hX = interpolate(f, [195, 235, 270, 285], [width * 0.5, width * 0.72, width * 0.20, width * 0.34], CLAMP);
      hY = interpolate(f, [195, 235, 270, 285], [floorY, height * 0.46, floorY, floorY], CLAMP);
      hFlip = f >= 235 && f < 275;
    } else if (f >= 285) {
      hPose = f < 372 ? 'run' : 'landing';
      hX = interpolate(f, [285, 330, 365, 390], [width * 0.34, width * 0.84, width * 0.24, width * 0.48], CLAMP);
      hY = interpolate(f, [285, 330, 365, 390], [floorY, height * 0.38, floorY, floorY], CLAMP);
      hFlip = f >= 330 && f < 370;
    }

    const impactR = f >= 15 && f < 45 ? (f - 15) * 18 : 0;
    const snapR = f >= 174 && f < 198 ? (f - 174) * 16 : 0;

    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom} panY={panY} shake={shake}>
          <CarbonyxWorld width={width} height={height} mode="voidStreet" quakeCrack={f >= 15} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />

            {/* Landing Shockwave + Bouncing Rocks */}
            {impactR > 0 && (
              <g filter="url(#cglow)">
                <ellipse cx={width * 0.5} cy={floorY} rx={impactR} ry={impactR * 0.22} fill="none" stroke={CYAN} strokeWidth={5} opacity={1 - impactR / 540} />
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const t = (f - 15) / 30;
                  const rx = width * 0.5 + (i - 2.5) * 75 * t;
                  const ry = floorY - Math.sin(t * Math.PI) * (90 + (i % 3) * 35);
                  return <polygon key={i} points={`${rx},${ry} ${rx + 14},${ry - 8} ${rx + 8},${ry + 10}`} fill="#111315" stroke="#E5E8EC" strokeWidth={2} />;
                })}
              </g>
            )}

            {/* Snap Shockwave */}
            {snapR > 0 && (
              <circle cx={width * 0.5 + 48} cy={floorY - 190 * s * 0.45} r={snapR} fill="none" stroke={CYAN} strokeWidth={6} opacity={1 - snapR / 384} filter="url(#cglow)" />
            )}

            {/* Rescued / Floating Citizens */}
            <BoneStickman x={c1X} y={c1Y} scale={s * 0.56} variant="citizen" pose={c1Safe ? 'duck' : 'pulled'} eyeMode="hollow-ring" />
            <BoneStickman x={c2X} y={c2Y} scale={s * 0.54} variant="citizen" pose={c2Safe ? 'duck' : 'pulled'} eyeMode="hollow-ring" flipX />

            {/* High-Speed Cyan Smear Trail during Rescue */}
            {f >= 195 && f < 370 && (
              <line x1={hX + (hFlip ? 120 : -120)} y1={hY - 80} x2={hX} y2={hY - 80} stroke={CYAN} strokeWidth={12} opacity={0.55} strokeLinecap="round" filter="url(#cglow)" />
            )}

            <g filter={f >= 174 ? 'url(#cglow)' : undefined}>
              <BoneStickman
                x={hX}
                y={hY}
                scale={s * 0.88}
                pose={hPose}
                eyeMode={f >= 174 ? 'flare' : 'slit'}
                frictionIgnite={f >= 174}
                flipX={hFlip}
              />
            </g>
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // F390-F750 (13.0-25.0s): Plate 2 (Void Sky Debris) — Kid with Yellow Ball -> Boulder Smash -> Slow-Mo Grab
  if (f < 750) {
    const isLightning = (f >= 395 && f <= 401) || (f >= 599 && f <= 603);
    const zoom = interpolate(f, [390, 570, 660, 750], [1.1, 1.38, 1.52, 1.38], CLAMP);
    const shake = f >= 595 && f < 625 ? 1.4 : 0.45;

    const kidX = interpolate(f, [390, 660, 750], [width * 0.58, width * 0.54, width * 0.50], CLAMP);
    const kidY = interpolate(f, [390, 660, 750], [height * 0.72, height * 0.36, height * 0.34], CLAMP);

    const heroX = interpolate(f, [495, 660, 750], [width * 0.42, width * 0.48, width * 0.46], CLAMP);
    const heroY = interpolate(f, [495, 585, 660, 750], [height * 0.96, height * 0.58, height * 0.42, height * 0.38], CLAMP);

    const boulderY = interpolate(f, [555, 600], [height * 0.18, height * 0.52], CLAMP);
    const shattered = f >= 600;

    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom} tiltDeg={f < 660 ? -8 : -3} shake={shake}>
          <CarbonyxWorld width={width} height={height} mode="voidSkyDebris" voidScale={1.15} lightningFlash={isLightning} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />

            {/* Kid pulled upward tightly clutching the glowing #FFE600 ball */}
            <BoneStickman x={kidX} y={kidY} scale={s * 0.56} variant="kid" pose="pulled" eyeMode="hollow-ring" holdingBall />

            {/* Falling Basalt Boulder -> Shatters into 10 shards at F600 */}
            {f >= 555 && !shattered && (
              <polygon
                points={`${width * 0.46},${boulderY - 48} ${width * 0.56},${boulderY - 24} ${width * 0.54},${boulderY + 42} ${width * 0.42},${boulderY + 34} ${width * 0.38},${boulderY - 12}`}
                fill="#111315"
                stroke="#FF003C"
                strokeWidth={4}
              />
            )}
            {shattered && f < 660 && (
              <g filter="url(#cglow)">
                {Array.from({ length: 10 }).map((_, i) => {
                  const t = (f - 600) / 60;
                  const ang = (i / 10) * Math.PI * 2;
                  const sx = width * 0.48 + Math.cos(ang) * t * 380;
                  const sy = height * 0.52 + Math.sin(ang) * t * 320;
                  return <polygon key={i} points={`${sx},${sy} ${sx + 20},${sy - 12} ${sx + 10},${sy + 18}`} fill="#111315" stroke={CYAN} strokeWidth={2.5} opacity={1 - t} />;
                })}
              </g>
            )}

            {/* Hero #05 Friction-Ignite Leap + PunchCombo */}
            {f >= 490 && (
              <g filter="url(#cglow)">
                <BoneStickman
                  x={heroX}
                  y={heroY}
                  scale={s * 0.88}
                  pose={f >= 580 && f < 630 ? 'punchCombo' : 'run'}
                  eyeMode="flare"
                  frictionIgnite
                  scarfMood="bristle"
                />
              </g>
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // F750-F1215 (25.0-40.5s): Plate 1 — Safe Throw -> Fun Twist (Ball Boing + Kid Dives) -> #05 Double Facepalm
  if (f < 1215) {
    const isECUFacepalm = f >= 1140;
    const zoom = isECUFacepalm ? interpolate(f, [1140, 1215], [1.65, 1.82], CLAMP) : interpolate(f, [750, 870, 945], [1.1, 1.2, 1.15], CLAMP);
    const panY = isECUFacepalm ? 260 : 0;

    // Kid trajectory: thrown to Left Safe-Zone (F750-F850) -> waves (F850-F970) -> chases ball into Void (F1050-F1140)!
    let kidX = width * 0.16;
    let kidY = floorY;
    let kidPose: 'pulled' | 'wave' | 'run' = 'wave';
    if (f < 850) {
      kidX = interpolate(f, [750, 850], [width * 0.5, width * 0.16], CLAMP);
      kidY = interpolate(f, [750, 800, 850], [height * 0.34, height * 0.48, floorY], CLAMP);
      kidPose = 'pulled';
    } else if (f >= 1050) {
      kidX = interpolate(f, [1050, 1135], [width * 0.16, width * 0.5], CLAMP);
      kidY = interpolate(f, [1050, 1135], [floorY, height * 0.17], { ...CLAMP, easing: Easing.in(Easing.quad) });
      kidPose = 'run';
    }

    // Ball bounces BOING-BOING-BOING straight into the Void (F960-F1055)
    const ballDropped = f >= 960;
    const ballT = interpolate(f, [960, 1055], [0, 1], CLAMP);
    const ballX = interpolate(ballT, [0, 1], [width * 0.18, width * 0.5], CLAMP);
    const ballBaseY = interpolate(ballT, [0, 0.55, 1], [floorY - 60, floorY - 20, height * 0.16], CLAMP);
    const ballBounce = Math.abs(Math.sin(ballT * Math.PI * 3)) * 120 * (1 - ballT * 0.5);
    const ballY = ballBaseY - ballBounce;

    // Hero #05 hanging at Void edge -> Double Facepalm -> sucked in
    const heroY =
      f < 870
        ? interpolate(f, [750, 870], [height * 0.38, height * 0.28], CLAMP)
        : f < 1190
          ? height * 0.28 + Math.sin(f * 0.25) * 6
          : interpolate(f, [1190, 1215], [height * 0.28, height * 0.16], CLAMP);

    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom} panY={panY} shake={isECUFacepalm ? 0.12 : 0.28}>
          <CarbonyxWorld width={width} height={height} mode="voidStreet" voidScale={1.1} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />

            {/* Previously Rescued Citizens still safe behind Left Bunker */}
            <BoneStickman x={width * 0.10} y={floorY} scale={s * 0.50} variant="citizen" pose="idle" eyeMode="crescent" />
            <BoneStickman x={width * 0.22} y={floorY} scale={s * 0.48} variant="citizen" pose="idle" eyeMode="crescent" flipX />

            {/* Kid */}
            {f < 1138 && (
              <BoneStickman
                x={kidX}
                y={kidY}
                scale={s * 0.56}
                variant="kid"
                pose={kidPose}
                eyeMode={f >= 850 ? 'crescent' : 'hollow-ring'}
                holdingBall={!ballDropped}
              />
            )}

            {/* Bouncing Glowing Ball */}
            {ballDropped && f < 1058 && (
              <g filter="url(#cglow)">
                <circle cx={ballX} cy={ballY} r={22} fill="#FFE600" stroke={CYAN} strokeWidth={4} />
              </g>
            )}

            {/* Hero #05: Pulled -> Double Facepalm */}
            <g filter="url(#cglow)">
              <BoneStickman
                x={width * 0.5}
                y={heroY}
                scale={s * (isECUFacepalm ? 0.96 : 0.82)}
                pose={isECUFacepalm ? 'facepalm' : 'pulled'}
                eyeMode="hollow-ring"
                frictionIgnite={!isECUFacepalm}
                scarfMood={isECUFacepalm ? 'droop' : 'bristle'}
              />
            </g>
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // F1215-F1350 (40.5-45.0s): Plate 3 (Warp Tunnel) -> Seamless Loop Bridge (F1350 === F0)
  const inBridge = f >= 1290;
  const spin = interpolate(f, [1215, 1290], [0, 360], CLAMP);
  const tunnelScale = interpolate(f, [1215, 1290], [s * 0.78, s * 0.52], CLAMP);
  const bridgeZoom = interpolate(f, [1290, 1350], [1.65, 1.35], CLAMP);
  const flashA = interpolate(f, [1282, 1292, 1312], [0, 0.95, 0], CLAMP);

  return (
    <AbsoluteFill>
      <CameraRig zoom={inBridge ? bridgeZoom : interpolate(f, [1215, 1290], [1.0, 1.35], CLAMP)} shake={0.4}>
        <CarbonyxWorld width={width} height={height} mode={inBridge ? 'voidStreet' : 'warpTunnel'} />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <GlowDefs />
          {!inBridge ? (
            <g transform={`rotate(${spin} ${width * 0.5} ${height * 0.46})`} filter="url(#cglow)">
              <BoneStickman x={width * 0.5} y={height * 0.52} scale={tunnelScale} pose="pulled" eyeMode="hollow-ring" frictionIgnite />
            </g>
          ) : (
            <g filter="url(#cglow)">
              <BoneStickman
                x={width * 0.5}
                y={interpolate(f, [1290, 1350], [-360, -160], CLAMP)}
                scale={s * 0.88}
                pose="landing"
                eyeMode="slit"
                frictionIgnite
              />
            </g>
          )}
        </svg>
      </CameraRig>
      {flashA > 0.01 && <AbsoluteFill style={{ pointerEvents: 'none', backgroundColor: `rgba(255,220,230,${flashA})` }} />}
    </AbsoluteFill>
  );
};

export const Episode01Carbonyx: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  // Normalize seamlessly to 1350-frame Director's Cut regardless of Root.tsx duration
  const f = (frame / Math.max(1, durationInFrames)) * 1350;
  const inv = f >= 600 && f < 602; // 2-frame boulder shatter impact invert
  const filter = `${inv ? 'invert(1) hue-rotate(180deg) ' : ''}contrast(1.08) saturate(1.12)`;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', filter }}>
      <SceneDirectorCut f={f} width={width} height={height} />
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 54%, rgba(0,0,0,0.58) 100%)',
        }}
      />
      <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
    </AbsoluteFill>
  );
};
