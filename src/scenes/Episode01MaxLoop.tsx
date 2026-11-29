import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CYAN = '#7CF3FF';

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Episode01MaxLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const floorY = height * 0.78;
  const s = 3.2;

  const zoom =
    frame < 60 ? interpolate(frame, [0, 60], [1.18, 1.05], CLAMP) :
    frame < 120 ? 1.38 :
    frame < 345 ? interpolate(frame, [120, 345], [1.10, 1.25], CLAMP) :
    frame < 465 ? interpolate(frame, [345, 465], [1.25, 1.05], CLAMP) :
    interpolate(frame, [465, 900], [1.05, 1.16], CLAMP);

  const shake =
    (frame < 25) ? 0.85 :
    (frame >= 340 && frame < 375) ? 0.85 : 0;

  const inv = frame >= 345 && frame <= 346;
  const flashA = Math.max(
    interpolate(frame, [6, 8, 15], [0, 0.45, 0], CLAMP),
    interpolate(frame, [93, 95, 104], [0, 0.70, 0], CLAMP),
    interpolate(frame, [343, 345, 355], [0, 0.80, 0], CLAMP),
  );

  // Lantern straight at F875..F900 & F0..F8, knocked crooked (-18deg) at F10, straightened at F690
  const lanternTilt =
    frame < 10 ? 0 :
    frame < 22 ? interpolate(frame, [10, 22], [0, -18], CLAMP) :
    frame < 675 ? -18 :
    frame < 695 ? interpolate(frame, [675, 695], [-18, 0], CLAMP) : 0;

  // Pod NEVER hovers! Pod #1 blasts straight across (F0..F55), Pod #2 approaches on upper rail (F240..F355) and gets shattered/deflected!
  const pod1X =
    frame < 55 ? interpolate(frame, [0, 55], [width * 0.12, width + 320], CLAMP) :
    frame >= 875 ? interpolate(frame, [875, 900], [-220, width * 0.12], CLAMP) :
    width + 400;

  const pod2X =
    frame >= 240 && frame < 350 ? interpolate(frame, [240, 345], [width + 200, width * 0.68], CLAMP) :
    frame >= 350 && frame < 395 ? interpolate(frame, [350, 395], [width * 0.68, width + 320], CLAMP) :
    width + 400;

  // Hero stays GROUNDED on the balcony/bridge floorY (ONLY leaps onto solid Smear-Platforms to deflect Pod #2, then drops cleanly back to floorY!)
  const heroX =
    frame < 60 ? interpolate(frame, [0, 60], [width * 0.48, width * 0.66], CLAMP) :
    frame < 345 ? interpolate(frame, [60, 150, 345], [width * 0.66, width * 0.42, width * 0.56], CLAMP) :
    frame < 465 ? interpolate(frame, [345, 465], [width * 0.56, width * 0.48], CLAMP) :
    frame < 600 ? width * 0.48 :
    frame < 750 ? interpolate(frame, [600, 650, 750], [width * 0.48, width * 0.30, width * 0.48], CLAMP) :
    width * 0.48;

  const heroY =
    frame < 180 ? floorY :
    frame < 345 ? interpolate(frame, [180, 260, 345], [floorY, height * 0.62, height * 0.52], CLAMP) :
    frame < 440 ? interpolate(frame, [345, 440], [height * 0.52, floorY], CLAMP) :
    floorY;

  const heroPose =
    frame < 60 ? 'pulled' :
    frame < 105 ? 'snap' :
    frame < 180 ? 'run' :
    frame < 345 ? 'run' :
    frame < 465 ? 'landing' :
    frame < 600 ? 'idle' :
    frame < 650 ? 'walk' :
    frame < 695 ? 'shield' :
    frame < 750 ? 'walk' : 'idle';

  const flipHero = (frame >= 60 && frame < 95) || (frame >= 600 && frame < 705);
  const warrior = frame >= 95 && frame < 555;
  const eyeMode =
    frame < 75 ? 'hollow-ring' :
    warrior ? 'flare' :
    frame < 695 ? 'slit' : 'crescent';

  return (
    <AbsoluteFill style={{ filter: `${inv ? 'invert(1) hue-rotate(180deg) ' : ''}saturate(1.1) contrast(1.06)` }}>
      <Audio src={staticFile('audio/ep01_maxloop_sfx.wav')} />
      <CameraRig zoom={zoom} shake={shake}>
        <CarbonyxWorld width={width} height={height} warmInterior sootIntensity={0.45} />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <filter id="cglow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="7" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Left Balcony Wall + Friction-Lantern ALWAYS visible (never disappears!) */}
          <g>
            <rect x={width * 0.08} y={height * 0.32} width={width * 0.24} height={height * 0.46} fill="#1C1E22" stroke="#F4F5F7" strokeWidth={2.5} />
            <g transform={`translate(${width * 0.20}, ${height * 0.44}) rotate(${lanternTilt})`}>
              <rect x="-36" y="-48" width="72" height="96" rx="6" fill="#262930" stroke={CYAN} strokeWidth={3} />
              <rect x="-18" y="-28" width="36" height="56" rx="4" fill="#FFE8B3" />
            </g>
          </g>

          {/* Pod #1 (F875..F900 & F0..F55) */}
          {pod1X > -280 && pod1X < width + 280 && (
            <g filter="url(#cglow)">
              <line x1={pod1X - 260} y1={height * 0.62} x2={pod1X} y2={height * 0.62} stroke={CYAN} strokeWidth={7} />
              <polygon points={`${pod1X},${height * 0.59} ${pod1X + 95},${height * 0.62} ${pod1X},${height * 0.65}`} fill="#111315" stroke="#F4F5F7" strokeWidth={3} />
            </g>
          )}

          {/* Pod #2 (F240..F395) */}
          {pod2X < width + 280 && (
            <g filter="url(#cglow)">
              <line x1={pod2X} y1={height * 0.46} x2={pod2X + 240} y2={height * 0.46} stroke="#FF003C" strokeWidth={6} />
              <polygon points={`${pod2X},${height * 0.43} ${pod2X - 90},${height * 0.46} ${pod2X},${height * 0.49}`} fill="#111315" stroke="#FF003C" strokeWidth={3} />
            </g>
          )}

          {/* Snap Dual Shockwave */}
          {frame >= 78 && frame < 115 && (
            <g filter="url(#cglow)">
              <circle cx={heroX} cy={heroY - 340} r={(frame - 78) * 16} fill="none" stroke={CYAN} strokeWidth={6} opacity={Math.max(0, 1 - (frame - 78) / 37)} />
            </g>
          )}

          {/* Solid Smear-Platforms directly beneath #05's feet at F180..F350 */}
          {frame >= 180 && frame < 360 && (
            <g filter="url(#cglow)">
              <line x1={width * 0.34} y1={height * 0.65} x2={width * 0.56} y2={height * 0.65} stroke={CYAN} strokeWidth={6} />
              <line x1={width * 0.44} y1={height * 0.54} x2={width * 0.66} y2={height * 0.54} stroke={CYAN} strokeWidth={6} />
            </g>
          )}

          {/* 2-Frame Invert Deflect Ring */}
          {frame >= 345 && frame < 385 && (
            <circle cx={width * 0.66} cy={height * 0.46} r={(frame - 345) * 18} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={Math.max(0, 1 - (frame - 345) / 40)} filter="url(#cglow)" />
          )}

          {/* Rising Cyan Sparks on Ground Landing */}
          {frame >= 440 && frame < 515 && Array.from({ length: 18 }).map((_, i) => {
            const t = frame - 440 - i * 1.3;
            if (t < 0 || t > 50) return null;
            return <circle key={i} cx={width * 0.48 + (rnd(i) - 0.5) * width * 0.45} cy={floorY - t * 6 * (0.6 + rnd(i + 5))} r={3 + rnd(i + 2) * 4} fill={CYAN} opacity={1 - t / 50} filter="url(#cglow)" />;
          })}

          {/* Radial SpeedLines during Pod #2 Deflect */}
          {frame >= 315 && frame < 375 && Array.from({ length: 24 }).map((_, i) => {
            const ang = (i / 24) * Math.PI * 2;
            const r0 = Math.min(width, height) * 0.24;
            const r1 = Math.max(width, height) * 0.90;
            return (
              <line
                key={i}
                x1={width * 0.56 + Math.cos(ang) * r0}
                y1={height * 0.48 + Math.sin(ang) * r0}
                x2={width * 0.56 + Math.cos(ang) * r1}
                y2={height * 0.48 + Math.sin(ang) * r1}
                stroke="#FFFFFF"
                strokeWidth={2.5}
                opacity={0.35}
              />
            );
          })}

          {/* Motion Afterimage Trails during Smear-Platform Ascent */}
          {frame >= 180 && frame < 345 && [6, 3].map((d, idx) => (
            <g key={d} opacity={[0.16, 0.28][idx]}>
              <BoneStickman
                x={interpolate(frame - d, [60, 150, 345], [width * 0.66, width * 0.42, width * 0.56], CLAMP)}
                y={interpolate(frame - d, [180, 260, 345], [floorY, height * 0.62, height * 0.52], CLAMP)}
                scale={s * 0.88}
                pose="run"
                eyeMode="flare"
                warriorSuit
                frictionIgnite
              />
            </g>
          ))}

          <g filter={warrior ? 'url(#cglow)' : undefined}>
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
          </g>
        </svg>
      </CameraRig>

      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 54%, rgba(0,0,0,0.58) 100%)' }} />
      {flashA > 0.001 && <AbsoluteFill style={{ pointerEvents: 'none', backgroundColor: `rgba(220,252,255,${flashA})` }} />}
    </AbsoluteFill>
  );
};
