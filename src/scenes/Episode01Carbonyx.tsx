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

  // Beat 1: 0.0-0.5s (0-15) Blackout Scratch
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

  // Beat 10: 59.5-60.0s (1785-1800) Blackout + Boom
  if (frame >= 1785) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      </AbsoluteFill>
    );
  }

  // Beat 2: 0.5-5.0s (15-150) Vertical Sprint & Skimmer Kick Hook
  if (frame < 150) {
    const landProgress = interpolate(frame, [85, 115], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const heroY = interpolate(landProgress, [0, 1], [height * 0.38, floorY]);
    const zoom = interpolate(frame, [15, 110, 150], [1.25, 1.55, 1.35]);
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={zoom} shake={frame > 108 && frame < 130 ? 0.5 : 0.1}>
          <CarbonyxWorld width={width} height={height} sootIntensity={1.4} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {/* Air-Glyph Warning Triangle */}
            {frame > 45 && frame < 75 && (
              <polygon
                points={`${width * 0.5},${height * 0.24} ${width * 0.44},${height * 0.32} ${width * 0.56},${height * 0.32}`}
                fill="none"
                stroke="#7CF3FF"
                strokeWidth={5}
              />
            )}
            <StickmanActor
              x={width * 0.5}
              y={heroY}
              scale={heroScale}
              pose={frame < 95 ? 'sprint' : 'landing'}
              eyeMode="slit"
              smearTrails={frame < 100}
            />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 3: 5.0-12.0s (150-360) Kohl-Spire & Tech Showcase
  if (frame < 360) {
    const podX = interpolate(frame, [150, 360], [-150, width + 200]);
    const zoom = interpolate(frame, [150, 360], [1.0, 1.08]);
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={zoom}>
          <CarbonyxWorld width={width} height={height} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {/* Supersonic Needle-Pod + Chalk Trail */}
            <line x1={podX - 240} y1={height * 0.64} x2={podX} y2={height * 0.63} stroke="#F4F5F7" strokeWidth={4} opacity={0.85} />
            <polygon points={`${podX},${height * 0.625} ${podX + 46},${height * 0.63} ${podX},${height * 0.635}`} fill="#111315" stroke="#F4F5F7" strokeWidth={2} />
            {/* Wrist-Tap Payment Citizens */}
            <StickmanActor x={width * 0.38} y={floorY} scale={heroScale * 0.65} variant="citizen" pose="idle" eyeMode="crescent" />
            <StickmanActor x={width * 0.62} y={floorY} scale={heroScale * 0.65} variant="citizen" pose="idle" eyeMode="crescent" flipX />
            {frame > 270 && frame < 305 && (
              <circle cx={width * 0.5} cy={floorY - 120} r={16} fill="#7CF3FF" opacity={0.9} />
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 4: 12.0-25.0s (360-750) Family & Daily Life
  if (frame < 750) {
    const isSnag = frame < 440;
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.15}>
          <CarbonyxWorld width={width} height={height} sootIntensity={0.3} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <StickmanActor
              x={width * 0.32}
              y={floorY}
              scale={heroScale * 0.85}
              pose={isSnag ? 'snag' : 'idle'}
              scarfMode={isSnag ? 'spiky' : 'flowing'}
              eyeMode={isSnag ? 'slit' : 'crescent'}
            />
            <StickmanActor x={width * 0.56} y={floorY} scale={heroScale * 0.88} variant="mother" eyeMode="crescent" flipX />
            <StickmanActor x={width * 0.78} y={floorY} scale={heroScale * 0.95} variant="father" eyeMode="crescent" flipX />
            <StickmanActor x={width * 0.16} y={floorY} scale={heroScale * 0.58} variant="sister" eyeMode="crescent" />
            <StickmanActor x={width * 0.88} y={floorY} scale={heroScale * 0.65} variant="brother" eyeMode="twin-sparks" flipX />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 5: 25.0-31.0s (750-930) The Sky Un-Draws (VOID-00)
  if (frame < 930) {
    const rift = interpolate(frame, [750, 830], [0.1, 1.0], { extrapolateRight: 'clamp' });
    const tilt = interpolate(frame, [810, 930], [0, 22], { extrapolateLeft: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.1} shake={0.45}>
          <CarbonyxWorld width={width} height={height} riftProgress={rift} nibSpireTiltDeg={tilt} nibSpirePowered={false} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <StickmanActor x={width * 0.5} y={height * 0.32} scale={heroScale * 0.95} variant="void00" eyeMode="slit" />
            <StickmanActor x={width * 0.42} y={floorY} scale={heroScale * 0.8} eyeMode="hollow-ring" scarfMode="spiky" />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 6: 31.0-41.0s (930-1230) White-Out Wave & Stasis-Silhouettes
  if (frame < 1230) {
    const wave = interpolate(frame, [930, 1020, 1180], [0, 0.85, 0.25]);
    const frozen = frame > 1010;
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.22} shake={frozen ? 0.05 : 0.35}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={28} nibSpirePowered={false} whiteOutWave={wave} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <StickmanActor x={width * 0.35} y={floorY} scale={heroScale * 0.88} variant="father" pose="shield" stasisWireframe={frozen} />
            <StickmanActor x={width * 0.52} y={floorY} scale={heroScale * 0.85} variant="mother" stasisWireframe={frozen} flipX />
            <StickmanActor x={width * 0.66} y={floorY} scale={heroScale * 0.64} variant="brother" stasisWireframe={frozen} flipX />
            <StickmanActor x={width * 0.78} y={floorY} scale={heroScale * 0.56} variant="sister" stasisWireframe={frozen} flipX />
            {/* Interlocking Rings Family Air-Glyph */}
            {frame < 1030 && (
              <g opacity={0.9}>
                <circle cx={width * 0.48} cy={floorY - 290} r={26} fill="none" stroke="#7CF3FF" strokeWidth={4} />
                <circle cx={width * 0.52} cy={floorY - 290} r={26} fill="none" stroke="#7CF3FF" strokeWidth={4} />
              </g>
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 7: 41.0-48.0s (1230-1440) Friction-Ignite 10-Hit Counterattack & Rift Throw
  if (frame < 1440) {
    const rushY = interpolate(frame, [1230, 1340], [floorY, height * 0.44], { extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.32} shake={0.7}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpirePowered={false} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <StickmanActor x={width * 0.62} y={height * 0.42} scale={heroScale * 1.05} variant="void00" flipX />
            <StickmanActor
              x={width * 0.38}
              y={rushY}
              scale={heroScale * 0.92}
              pose="punch"
              eyeMode="flare"
              scarfMode="spiky"
              frictionIgnite
              smearTrails
            />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 8: 48.0-54.0s (1440-1620) Multiverse Warp Tunnel
  if (frame < 1620) {
    const rot = (frame - 1440) * 8;
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={1.25} shake={0.5}>
          <CarbonyxWorld width={width} height={height} worldMode="warp" />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <g transform={`translate(${width * 0.5}, ${height * 0.5}) rotate(${rot}) translate(${-width * 0.5}, ${-height * 0.5})`}>
              <StickmanActor x={width * 0.5} y={height * 0.55} scale={heroScale * 0.9} pose="tumble" eyeMode="hollow-ring" scarfMode="spiky" />
            </g>
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Beat 9: 54.0-59.5s (1620-1785) Crash into World #2 & Eye-Lock Cliffhanger
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      <CameraRig zoom={1.35} shake={frame < 1655 ? 0.65 : 0}>
        <CarbonyxWorld width={width} height={height} worldMode="world2" />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <StickmanActor x={width * 0.3} y={floorY} scale={heroScale * 0.9} pose="landing" eyeMode="hollow-ring" scarfMode="drooping" />
          <StickmanActor x={width * 0.7} y={floorY} scale={heroScale * 0.9} variant="world2hero" pose="weaponReady" eyeMode="slit" flipX />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
