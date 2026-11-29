import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { BoneStickman } from '../components/BoneStickman';

export const Episode01Carbonyx: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isReels = height > width;
  const floorY = height * 0.78;
  const s = isReels ? 3.5 : 2.3;

  // Shot 1 (0-15): Blackout Scratch
  if (frame < 15) {
    const w = interpolate(frame, [2, 13], [0, width], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <svg width={width} height={height}><line x1={0} y1={height * 0.5} x2={w} y2={height * 0.5} stroke="#F4F5F7" strokeWidth={5} /></svg>
      </AbsoluteFill>
    );
  }

  // Shot 19 (1785-1800): Blackout + Boom
  if (frame >= 1785) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      </AbsoluteFill>
    );
  }

  // Shots 2-4 (15-300): Kohl-Spire -> Needle-Pod -> 2-Shot Wrist-Tap
  if (frame < 300) {
    const isTwoShot = frame >= 195;
    const podX = interpolate(frame, [105, 195], [-120, width + 180], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={isTwoShot ? 1.48 : 1.05}>
          <CarbonyxWorld width={width} height={height} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {frame >= 105 && frame < 195 && (
              <>
                <line x1={podX - 240} y1={height * 0.64} x2={podX} y2={height * 0.63} stroke="#F4F5F7" strokeWidth={4} />
                <polygon points={`${podX},${height * 0.625} ${podX + 46},${height * 0.63} ${podX},${height * 0.635}`} fill="#111315" stroke="#F4F5F7" strokeWidth={2} />
              </>
            )}
            <BoneStickman x={width * 0.36} y={floorY} scale={s * 0.72} variant="citizen" pose={isTwoShot ? 'walk' : 'idle'} eyeMode="crescent" />
            <BoneStickman x={width * 0.64} y={floorY} scale={s * 0.72} variant="citizen" pose={isTwoShot ? 'walk' : 'idle'} eyeMode="crescent" flipX />
            {frame > 220 && frame < 260 && <circle cx={width * 0.5} cy={floorY - 125} r={18} fill="#7CF3FF" />}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 5-8 (300-600): Warm Family -> Mother 2-Shot CU -> Father/Brother -> Sister
  if (frame < 600) {
    const isMotherCU = frame >= 390 && frame < 465;
    const motherX = interpolate(frame, [390, 440], [width * 0.62, width * 0.44], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const brotherX = interpolate(frame, [465, 540], [width * 0.9, width * 0.7], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={isMotherCU ? 1.52 : 1.15}>
          <CarbonyxWorld width={width} height={height} warmInterior sootIntensity={0.25} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <BoneStickman x={width * 0.30} y={floorY} scale={s * 0.85} eyeMode="crescent" />
            <BoneStickman x={isMotherCU ? motherX : width * 0.54} y={floorY} scale={s * 0.88} variant="mother" pose={isMotherCU ? 'walk' : 'idle'} eyeMode="crescent" flipX />
            {!isMotherCU && (
              <>
                <BoneStickman x={width * 0.78} y={floorY} scale={s * 0.94} variant="father" eyeMode="crescent" flipX />
                <BoneStickman x={width * 0.14} y={floorY} scale={s * 0.58} variant="sister" eyeMode="crescent" />
                <BoneStickman x={brotherX} y={floorY} scale={s * 0.65} variant="brother" pose="run" eyeMode="twin-sparks" flipX />
              </>
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 9-12 (600-930): Quake -> Duck & Cover -> Sky Rift -> Clean Single Trip-Fall-Exit
  if (frame < 930) {
    const rift = interpolate(frame, [750, 840], [0.1, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const tilt = interpolate(frame, [750, 930], [0, 22], { extrapolateLeft: 'clamp' });
    const flash = (frame >= 755 && frame <= 760) || (frame >= 855 && frame <= 860);
    const isDuck = frame >= 675 && frame < 750;
    const isEscape = frame >= 840;
    const tripProg = interpolate(frame, [845, 905], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const runDist = isEscape ? (frame - 840) * 10 : 0;

    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={frame < 750 ? 1.32 : 1.12} shake={0.75} tiltDeg={frame < 675 ? -5 : Math.sin(frame * 0.8) * 2.5}>
          <CarbonyxWorld width={width} height={height} riftProgress={rift} nibSpireTiltDeg={tilt} nibSpirePowered={false} lightningFlash={flash} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <BoneStickman x={width * 0.22 - runDist} y={floorY - 10} scale={s * 0.48} variant="citizen" pose={isDuck ? 'duck' : isEscape ? 'run' : 'idle'} flipX />
            <BoneStickman x={width * 0.78 + runDist * 0.55} y={floorY + 12} scale={s * 0.72} variant="citizen" pose={isDuck ? 'duck' : isEscape ? 'tripFall' : 'idle'} tripProgress={tripProg} eyeMode="hollow-ring" />
            <BoneStickman x={width * 0.46} y={floorY} scale={s * 0.88} pose="shield" eyeMode="hollow-ring" />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 13-15 (930-1260): ECU Snap Shockwave -> Smooth 30-frame Suit Assembly -> Low-Hero Warrior Landing + Aura
  if (frame < 1260) {
    const isECU = frame < 990;
    const assembling = frame >= 990 && frame < 1035;
    const transformed = frame >= 1035;
    const flash = frame >= 1031 && frame <= 1038;
    const shockR = frame >= 952 ? (frame - 952) * 16 : 0;
    const impactR = transformed ? ((frame - 1035) * 18) : 0;

    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={isECU ? 1.82 : transformed ? 1.44 : 1.28} shake={transformed && frame < 1140 ? 0.65 : 0.12}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={25} nibSpirePowered={false} lightningFlash={flash} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {/* Snap Fingertip Shockwave */}
            {isECU && frame >= 952 && (
              <circle cx={width * 0.5 + 85} cy={floorY - 295} r={shockR} fill="none" stroke="#7CF3FF" strokeWidth={6} opacity={Math.max(0, 1 - shockR / 420)} />
            )}
            {/* Energy Source Beams during Suit Assembly */}
            {assembling && (
              <g opacity={0.9}>
                <line x1={width * 0.5} y1={height * 0.48} x2={width * 0.5} y2={floorY - 220} stroke="#7CF3FF" strokeWidth={8} />
                <line x1={width * 0.15} y1={height * 0.25} x2={width * 0.5} y2={floorY - 220} stroke="#7CF3FF" strokeWidth={4} />
                <line x1={width * 0.85} y1={height * 0.25} x2={width * 0.5} y2={floorY - 220} stroke="#7CF3FF" strokeWidth={4} />
              </g>
            )}
            {/* Landing Impact Shockwave */}
            {transformed && impactR < 480 && (
              <ellipse cx={width * 0.5} cy={floorY} rx={impactR} ry={impactR * 0.22} fill="none" stroke="#7CF3FF" strokeWidth={5} opacity={1 - impactR / 480} />
            )}
            <BoneStickman
              x={width * 0.5}
              y={floorY}
              scale={s * 0.92}
              pose={transformed ? 'landing' : 'snap'}
              eyeMode={transformed ? 'flare' : 'slit'}
              warriorSuit={transformed || (assembling && frame > 1015)}
              guardianAura={transformed && frame >= 1110}
              frictionIgnite={assembling || transformed}
            />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 16-17 (1260-1545): Leap Up + Gravity Tether Grab + Outstretched Hand with Frozen Family
  if (frame < 1545) {
    const rushY = interpolate(frame, [1260, 1395], [floorY, height * 0.42], { extrapolateRight: 'clamp' });
    return (
      <AbsoluteFill>
        <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
        <CameraRig zoom={frame >= 1395 ? 1.48 : 1.25} tiltDeg={-5} shake={0.55}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={30} nibSpirePowered={false} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {frame >= 1395 && (
              <g opacity={0.72}>
                <BoneStickman x={width * 0.20} y={floorY} scale={s * 0.55} variant="father" pose="shield" stasisWireframe />
                <BoneStickman x={width * 0.34} y={floorY} scale={s * 0.52} variant="mother" stasisWireframe flipX />
                <BoneStickman x={width * 0.68} y={floorY} scale={s * 0.42} variant="brother" stasisWireframe flipX />
                <BoneStickman x={width * 0.80} y={floorY} scale={s * 0.38} variant="sister" stasisWireframe flipX />
              </g>
            )}
            {frame >= 1330 && <line x1={width * 0.5} y1={height * 0.16} x2={width * 0.5} y2={rushY - 120} stroke="#FF003C" strokeWidth={8} opacity={0.85} />}
            <BoneStickman x={width * 0.5} y={rushY} scale={s * 0.9} pose={frame >= 1330 ? 'pulled' : 'run'} eyeMode="hollow-ring" warriorSuit frictionIgnite />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shot 18 (1545-1785): Overhead Hole Vortex Pull
  const sinkScale = interpolate(frame, [1545, 1785], [s * 0.95, s * 0.34]);
  const sinkY = interpolate(frame, [1545, 1785], [height * 0.68, height * 0.38]);
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      <CameraRig zoom={1.18} shake={0.4}>
        <CarbonyxWorld width={width} height={height} mode="holeVortex" />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <BoneStickman x={width * 0.5} y={sinkY} scale={sinkScale} pose="pulled" eyeMode="hollow-ring" warriorSuit frictionIgnite />
        </svg>
      </CameraRig>
    </AbsoluteFill>
  );
};
