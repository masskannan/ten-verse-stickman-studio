import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { ArunActor } from '../components/ArunActor';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const ArunStackOverflowLoop60: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const floorY = height * 0.78;
  const s = 2.8;

  // 2-Frame Black Cut at 0:39 (F1197-F1199)
  if (frame >= 1197 && frame <= 1199) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/arun_loop60_sfx.wav')} />
      </AbsoluteFill>
    );
  }

  // 3-Frame White Flash at 0:05 (F150-F153) & 0:29 Red Flash (F895-F900)
  const whiteFlash = frame >= 150 && frame <= 153 ? 0.92 : 0;
  const redFlash = frame >= 894 && frame < 900 ? 0.75 : 0;

  // ACT 1 (0:00-0:10 / F0-F300) & ACT 6 (0:50-1:00 / F1500-F1800): Macro Office & Match-Cut Loop!
  if (frame < 300 || frame >= 1500) {
    const isEnd = frame >= 1500;
    const macroZoom =
      frame < 60 ? interpolate(frame, [0, 60], [1.65, 1.15], CLAMP) :
      frame < 300 ? interpolate(frame, [60, 260, 300], [1.15, 1.05, 1.45], CLAMP) :
      interpolate(frame, [1500, 1650, 1800], [1.15, 1.65, 1.65], CLAMP);

    const stripsLift = (frame >= 180 && frame < 300) || (frame >= 1560 && frame < 1640);
    const doorOpen = frame >= 240 && frame < 300;
    const steamY = ((frame * 2.2) % 90);
    const errorPulse = frame < 30 || frame >= 1640 ? 0.7 + 0.3 * Math.sin(frame * 0.35) : 1;

    return (
      <AbsoluteFill style={{ backgroundColor: '#061016' }}>
        <Audio src={staticFile('audio/arun_loop60_sfx.wav')} />
        <CameraRig zoom={macroZoom}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <defs>
              <linearGradient id="tealOrange" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#071921" />
                <stop offset="100%" stopColor="#1F1209" />
              </linearGradient>
            </defs>
            <rect width={width} height={height} fill="url(#tealOrange)" />

            {/* Wall Clock 3:07 */}
            <g transform={`translate(${width * 0.80}, ${height * 0.24})`}>
              <circle r="48" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
              <line x1="0" y1="0" x2="-22" y2="-4" stroke="#F8FAFC" strokeWidth="4" />
              <line x1="0" y1="0" x2="18" y2="26" stroke="#FF6B2B" strokeWidth="3" />
              <text x="0" y="72" fontSize="18" fill="#94A3B8" textAnchor="middle">3:07</text>
            </g>

            {/* Monitor */}
            <rect x={width * 0.16} y={height * 0.32} width={width * 0.68} height={height * 0.32} rx="12" fill="#090D16" stroke="#1E293B" strokeWidth="8" />
            {/* Yellow Sticky Note */}
            <rect x={width * 0.72} y={height * 0.57} width="76" height="64" fill="#FACC15" transform={`rotate(4 ${width * 0.75} ${height * 0.60})`} />

            {/* Red ERROR: stack overflow (Exact at 0:00 and 1:00!) */}
            <text
              x={width * 0.5}
              y={height * 0.47}
              fontSize="36"
              fontWeight="bold"
              fontFamily="monospace"
              fill="#FF2A3C"
              textAnchor="middle"
              opacity={errorPulse}
            >
              {frame >= 150 && frame < 240 ? 'findBug()' : 'ERROR: stack overflow'}
            </text>

            {/* Floating Code Strips & login() Door */}
            {stripsLift && (
              <g opacity={0.85}>
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={width * (0.18 + i * 0.16)} y={height * 0.24 + Math.sin(frame * 0.2 + i) * 18} width="120" height="18" rx="4" fill="#00F5D4" />
                ))}
              </g>
            )}
            {doorOpen && (
              <rect x={width * 0.36} y={height * 0.30} width={width * 0.28} height={height * 0.38} rx="8" fill="#FFFFFF" stroke="#00F5D4" strokeWidth="6" />
            )}

            {/* White DEBUG FUEL Mug + Rising Steam (Bottom-Left at 0:00 & 1:00) */}
            <g transform={`translate(${width * 0.22}, ${height * 0.72})`}>
              <path d={`M -10 ${-45 - steamY} Q 8 ${-65 - steamY} -6 ${-88 - steamY}`} stroke="#E2E8F0" strokeWidth="4" fill="none" opacity={1 - steamY / 90} />
              <rect x="-28" y="-34" width="56" height="64" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
              <text x="0" y="2" fontSize="11" fontWeight="bold" fill="#111315" textAnchor="middle">DEBUG</text>
              <text x="0" y="16" fontSize="11" fontWeight="bold" fill="#FF6B2B" textAnchor="middle">FUEL</text>
            </g>

            {/* Arun in Over-Shoulder / Close-Up */}
            {((frame >= 60 && frame < 260) || (isEnd && frame < 1630)) && (
              <ArunActor x={width * 0.54} y={height * 0.88} scale={s * 0.9} pose="sit" />
            )}
          </svg>
        </CameraRig>
        {whiteFlash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${whiteFlash})` }} />}
      </AbsoluteFill>
    );
  }

  // ACT 2 (0:10-0:20 / F300-F600): Code City, "null" Character Plop & Hall of Mirrors
  if (frame < 600) {
    const isMirrorHall = frame >= 480;
    const nullFall = frame >= 420;
    return (
      <AbsoluteFill style={{ backgroundColor: '#041218' }}>
        <Audio src={staticFile('audio/arun_loop60_sfx.wav')} />
        <CameraRig zoom={isMirrorHall ? 1.18 : 1.05}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <rect width={width} height={height} fill="#04151F" />
            {!isMirrorHall ? (
              <>
                <rect x={width * 0.08} y={height * 0.16} width={width * 0.26} height={height * 0.62} fill="#0F2936" stroke="#00F5D4" strokeWidth="3" />
                <text x={width * 0.21} y={height * 0.26} fontSize="28" fill="#00F5D4" fontFamily="monospace" textAnchor="middle">login()</text>
                <rect x={width * 0.66} y={height * 0.12} width={width * 0.26} height={height * 0.66} fill="#0F2936" stroke="#FF6B2B" strokeWidth="3" />
                <text x={width * 0.79} y={height * 0.24} fontSize="28" fill="#FF6B2B" fontFamily="monospace" textAnchor="middle">auth()</text>
                <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#091118" />
                <ArunActor x={width * 0.38} y={floorY} scale={s * 0.72} pose="idle" />
                <ArunActor x={width * 0.66} y={floorY} scale={s * 0.68} variant="null" pose={nullFall ? 'fall' : 'idle'} />
              </>
            ) : (
              <>
                {/* Hall of Mirrors + Independent Reflection */}
                {[0.12, 0.40, 0.68].map((mx, i) => (
                  <rect key={i} x={width * mx} y={height * 0.20} width={width * 0.22} height={height * 0.56} fill="#0B1E28" stroke="#38BDF8" strokeWidth="4" />
                ))}
                <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#091118" />
                <ArunActor x={width * 0.24} y={floorY} scale={s * 0.72} pose="idle" />
                <ArunActor x={width * 0.51} y={floorY - 30} scale={s * 0.65} pose={frame >= 510 ? 'reach' : 'idle'} />
              </>
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // ACT 3 (0:20-0:30 / F600-F900): Bridge Leap & Red ERROR Wave Chase -> findBug() Door
  if (frame < 900) {
    const waveY = interpolate(frame, [720, 880], [-200, height * 0.55], CLAMP);
    const runX = interpolate(frame, [600, 720], [width * 0.2, width * 0.78], CLAMP);
    return (
      <AbsoluteFill style={{ backgroundColor: '#0A0D14' }}>
        <Audio src={staticFile('audio/arun_loop60_sfx.wav')} />
        <CameraRig zoom={frame >= 780 ? 1.32 : 1.08} shake={frame >= 720 ? 0.55 : 0}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <rect width={width} height={height} fill="#08131A" />
            <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#0F172A" stroke="#00F5D4" strokeWidth="3" />
            {frame >= 780 && (
              <g>
                <rect x={width * 0.62} y={height * 0.42} width={width * 0.24} height={height * 0.36} fill="#2A080C" stroke="#FF2A3C" strokeWidth="5" />
                <text x={width * 0.74} y={height * 0.54} fontSize="22" fill="#FF2A3C" fontFamily="monospace" textAnchor="middle">findBug()</text>
              </g>
            )}
            <ArunActor x={frame < 720 ? runX : width * 0.35} y={floorY} scale={s * 0.78} pose={frame >= 750 ? 'duck' : frame >= 640 ? 'leap' : 'run'} />
            {frame >= 720 && (
              <rect x={0} y={waveY - 140} width={width} height="160" fill="#FF2A3C" opacity={0.78} />
            )}
          </svg>
        </CameraRig>
        {redFlash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,42,60,${redFlash})` }} />}
      </AbsoluteFill>
    );
  }

  // ACT 4 (0:30-0:40 / F900-F1200): Back in Office + Second Figure + Sticky Note
  if (frame < 1200) {
    const isNote = frame >= 1080 && frame < 1140;
    return (
      <AbsoluteFill style={{ backgroundColor: '#061016' }}>
        <Audio src={staticFile('audio/arun_loop60_sfx.wav')} />
        <CameraRig zoom={isNote ? 1.65 : 1.12}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <rect width={width} height={height} fill="#071921" />
            <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#0F172A" />
            {isNote ? (
              <g transform={`translate(${width * 0.5}, ${height * 0.48})`}>
                <rect x="-180" y="-130" width="360" height="260" fill="#FACC15" stroke="#111315" strokeWidth="6" />
                <text x="0" y="-20" fontSize="34" fontWeight="bold" fill="#111315" textAnchor="middle">LOOP</text>
                <text x="0" y="34" fontSize="24" fill="#111315" textAnchor="middle">3:07</text>
              </g>
            ) : (
              <>
                <ArunActor x={width * 0.62} y={floorY} scale={s * 0.82} pose="sit" />
                <ArunActor x={width * 0.34} y={floorY} scale={s * 0.85} pose={frame >= 1140 ? 'reach' : 'idle'} />
              </>
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // ACT 5 (0:40-0:50 / F1200-F1500): Second Arun Toast + Pixel Flicker + Infinite Recursion Tunnel
  const isRecursion = frame >= 1290 && frame < 1410;
  return (
    <AbsoluteFill style={{ backgroundColor: '#061016' }}>
      <Audio src={staticFile('audio/arun_loop60_sfx.wav')} />
      <CameraRig zoom={isRecursion ? 1.25 : 1.15}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <rect width={width} height={height} fill="#071921" />
          <rect x={0} y={floorY} width={width} height={height * 0.22} fill="#0F172A" />
          {isRecursion ? (
            <g>
              {[1, 2, 3, 4, 5].map((i) => (
                <rect
                  key={i}
                  x={width * (0.5 - 0.35 / i)}
                  y={height * (0.45 - 0.25 / i)}
                  width={width * (0.7 / i)}
                  height={height * (0.5 / i)}
                  fill="none"
                  stroke="#00F5D4"
                  strokeWidth={3}
                />
              ))}
              <text x={width * 0.5} y={height * 0.22} fontSize="32" fill="#00F5D4" fontFamily="monospace" textAnchor="middle">iteration: ∞</text>
            </g>
          ) : (
            <>
              <ArunActor x={width * 0.32} y={floorY} scale={s * 0.82} pixelFlicker={frame >= 1260} pose="idle" />
              <ArunActor x={width * 0.68} y={floorY} scale={s * 0.82} pose="toast" holdingMug flipX />
            </>
          )}
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
