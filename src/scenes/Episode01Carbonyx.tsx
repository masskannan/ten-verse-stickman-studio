import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { StickmanActor } from '../components/StickmanActor';

export const Episode01Carbonyx: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isReels = height > width;
  const floorY = height * 0.78;
  const heroScale = isReels ? 3.5 : 2.3;

  if (frame < 15) {
    const scratchW = interpolate(frame, [2, 13], [0, width], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <svg width={width} height={height}>
          <line x1={0} y1={height * 0.5} x2={scratchW} y2={height * 0.5} stroke="#F4F5F7" strokeWidth={5} />
        </svg>
      </AbsoluteFill>
    );
  }

  if (frame >= 1785) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      </AbsoluteFill>
    );
  }

  // Beat 2: 0.5-10.0s (15-300) Living Kohl-Spire City
  if (frame < 300) {
    const podX = interpolate(frame, [15, 300], [-150, width + 200]);
    const zoom = interpolate(frame, [15, 300], [1.0, 1.12]);
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={zoom}>
          <CarbonyxWorld width={width} height={height} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <line x1={podX - 240} y1={height * 0.64} x2={podX} y2={height * 0.63} stroke="#F4F5F7" strokeWidth={4} opacity={0.85} />
            <polygon points={`${podX},${height * 0.625} ${podX + 46},${height * 0.63} ${podX},${height * 0.635}`} fill="#111315" stroke="#F4F5F7" strokeWidth={2} />
            <StickmanActor x={width * 0.36} y={floorY} scale={heroScale * 0.68} variant="citizen" eyeMode="crescent" />
            <StickmanActor x={width * 0.64} y={floorY} scale={heroScale * 0.68} variant="citizen" eyeMode="crescent" flipX />
            {frame > 210 && frame < 250 && <circle cx={width * 0.5} cy={floorY - 120} r={18} fill="#7CF3FF" opacity={0.9} />}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 3: 10.0-20.0s (300-600) Warm Family Moment
  if (frame < 600) {
    const brotherX = interpolate(frame, [470, 580], [width * 0.92, width * 0.72], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.15}>
          <CarbonyxWorld width={width} height={height} warmInterior sootIntensity={0.25} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <StickmanActor x={width * 0.28} y={floorY} scale={heroScale * 0.85} eyeMode="crescent" />
            <StickmanActor x={width * 0.52} y={floorY} scale={heroScale * 0.88} variant="mother" eyeMode="crescent" flipX />
            <StickmanActor x={width * 0.75} y={floorY} scale={heroScale * 0.95} variant="father" eyeMode="crescent" flipX />
            <StickmanActor x={width * 0.14} y={floorY} scale={heroScale * 0.58} variant="sister" eyeMode="crescent" />
            <StickmanActor x={brotherX} y={floorY} scale={heroScale * 0.65} variant="brother" eyeMode="twin-sparks" flipX />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 4: 20.0-31.0s (600-930) Natural Earthquake Reaction: 20-23s Duck & Cover -> 23-31s Multi-Depth Escape Outward
  if (frame < 930) {
    const rift = interpolate(frame, [660, 760], [0.1, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const tilt = interpolate(frame, [720, 930], [0, 22], { extrapolateLeft: 'clamp' });
    const flash = (frame >= 660 && frame <= 665) || (frame >= 765 && frame <= 770) || (frame >= 855 && frame <= 860);
    const isDuckPhase = frame < 690;
    const escapeDist = isDuckPhase ? 0 : (frame - 690) * 8.5;

    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.12} shake={0.75} tiltDeg={Math.sin(frame * 0.8) * 2.5}>
          <CarbonyxWorld width={width} height={height} riftProgress={rift} nibSpireTiltDeg={tilt} nibSpirePowered={false} lightningFlash={flash} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {/* Background & Midground Citizens escaping cleanly OUTWARD (left & right) without overlapping #05 */}
            <StickmanActor x={width * 0.25 - escapeDist * 0.7} y={floorY - 12} scale={heroScale * 0.45} variant="citizen" pose={isDuckPhase ? 'duck' : 'panicRun'} flipX />
            <StickmanActor x={width * 0.75 + escapeDist * 0.7} y={floorY - 12} scale={heroScale * 0.45} variant="citizen" pose={isDuckPhase ? 'duck' : 'panicRun'} />
            <StickmanActor x={width * 0.16 - escapeDist} y={floorY} scale={heroScale * 0.64} variant="citizen" pose={isDuckPhase ? 'duck' : 'panicRun'} flipX />
            <StickmanActor x={width * 0.84 + escapeDist} y={floorY} scale={heroScale * 0.64} variant="citizen" pose={isDuckPhase ? 'duck' : 'panicRun'} />
            {/* #05 in center foreground standing firm */}
            <StickmanActor x={width * 0.5} y={floorY} scale={heroScale * 0.88} eyeMode="hollow-ring" scarfMode="spiky" />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 5: 31.0-42.0s (930-1260) THE SNAP -> Concept 1+2+3 Hybrid Tamil Warrior Suit + Guardian Aura
  if (frame < 1260) {
    const transformed = frame >= 954;
    const flash = frame >= 950 && frame <= 958;
    const vortexR = interpolate(frame, [930, 954], [260, 20], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={transformed ? 1.48 : 1.32} shake={transformed && frame < 995 ? 0.65 : 0.15}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={25} nibSpirePowered={false} lightningFlash={flash} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {!transformed && <circle cx={width * 0.5} cy={floorY - 260} r={vortexR} fill="none" stroke="#7CF3FF" strokeWidth={5} />}
            <StickmanActor
              x={width * 0.5}
              y={floorY}
              scale={heroScale * 0.92}
              pose={transformed ? 'landing' : 'snap'}
              eyeMode={transformed ? 'flare' : 'slit'}
              warriorSuit={transformed}
              guardianAura={transformed && frame < 1140}
              frictionIgnite={transformed}
            />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 6: 42.0-51.0s (1260-1530) Approaching The Hole & Gravity Tether Grab
  if (frame < 1530) {
    const rushY = interpolate(frame, [1260, 1400], [floorY, height * 0.42], { extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.26} tiltDeg={-5} shake={0.55}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={30} nibSpirePowered={false} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {frame > 1365 && <line x1={width * 0.5} y1={height * 0.16} x2={width * 0.5} y2={rushY - 120} stroke="#FF003C" strokeWidth={8} opacity={0.85} />}
            <StickmanActor x={width * 0.5} y={rushY} scale={heroScale * 0.9} pose={frame > 1365 ? 'pulled' : 'sprint'} eyeMode="hollow-ring" warriorSuit frictionIgnite />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 7: 51.0-59.5s (1530-1785) Endless Pull Into The Hole
  const sinkScale = interpolate(frame, [1530, 1785], [heroScale * 0.95, heroScale * 0.35]);
  const sinkY = interpolate(frame, [1530, 1785], [height * 0.68, height * 0.38]);
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      <CameraRig zoom={1.18} shake={0.4}>
        <CarbonyxWorld width={width} height={height} mode="holeVortex" />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <StickmanActor x={width * 0.5} y={sinkY} scale={sinkScale} pose="pulled" eyeMode="hollow-ring" warriorSuit frictionIgnite />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
