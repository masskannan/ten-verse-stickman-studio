import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { CarbonyxWorld } from '../components/CarbonyxWorld';
import { BoneStickman } from '../components/BoneStickman';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CYAN = '#7CF3FF';
const TAMIL_FONT = "'Noto Sans Tamil','Noto Serif Tamil','Latha',sans-serif";
const SHOW_CAPTIONS = false;

// deterministic pseudo-random (same result every render)
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- Tamil captions (timed to the existing shot map) ----------
const CAPTIONS = [
  { from: 20, to: 130, text: 'கார்பனிக்ஸ் நகரம்… அமைதியான காலை.' },
  { from: 305, to: 420, text: 'அவன் குடும்பமே அவன் உலகம்.' },
  { from: 610, to: 740, text: 'திடீரென்று… நிலம் நடுங்கியது!' },
  { from: 760, to: 900, text: 'வானமே பிளந்தது!' },
  { from: 935, to: 1025, text: 'அந்த ஒரு நொடியில்…' },
  { from: 1040, to: 1140, text: 'அவன் ஹீரோவாக மாறினான்!' },
  { from: 1270, to: 1410, text: 'குடும்பத்தைக் காப்பாற்ற…' },
  { from: 1550, to: 1740, text: 'ஆனால் அந்த ஓட்டை அவனையும் இழுத்தது…' },
  { from: 1755, to: 1800, text: 'தொடரும்…' },
];

const Captions: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  if (!SHOW_CAPTIONS) return null;
  const c = CAPTIONS.find((k) => frame >= k.from && frame < k.to);
  if (!c) return null;
  const outStart = c.to >= 1800 ? 1801 : c.to - 8;
  const a = interpolate(frame, [c.from, c.from + 8, outStart, outStart + 1], [0, 1, 1, 0], CLAMP);
  const dy = interpolate(frame, [c.from, c.from + 10], [26, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: width * 0.06,
          right: width * 0.06,
          top: height * 0.17,
          textAlign: 'center',
          opacity: a,
          transform: `translateY(${dy}px)`,
          fontFamily: TAMIL_FONT,
          fontWeight: 800,
          fontSize: width * 0.062,
          lineHeight: 1.25,
          color: '#FFFFFF',
          WebkitTextStroke: `${width * 0.008}px #000000`,
          paintOrder: 'stroke fill',
          textShadow: '0 6px 24px rgba(0,0,0,0.65)',
        }}
      >
        {c.text}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Overlay: vignette + impact flashes ----------
const Overlay: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const flashA = Math.max(
    interpolate(frame, [952, 953, 961], [0, 0.55, 0], CLAMP),
    interpolate(frame, [1031, 1034, 1048], [0, 1, 0], CLAMP),
    interpolate(frame, [755, 756, 763], [0, 0.4, 0], CLAMP),
  );
  return (
    <>
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      {flashA > 0.001 && (
        <AbsoluteFill style={{ pointerEvents: 'none', backgroundColor: `rgba(220,252,255,${flashA})` }} />
      )}
      <Captions frame={frame} width={width} height={height} />
    </>
  );
};

// ---------- FX building blocks ----------
const GlowDefs: React.FC = () => (
  <defs>
    <filter id="cglow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="7" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

// Suit armor shards fly in from all sides and snap onto the hero (frames 985-1035)
const SuitShards: React.FC<{ frame: number; width: number; height: number; cx: number; cy: number }> = ({ frame, width, height, cx, cy }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const start = 985 + i * 2.5;
    const p = interpolate(frame, [start, start + 26], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
    if (p <= 0 || p >= 1) continue;
    const ang = rnd(i + 1) * Math.PI * 2;
    const dist = (0.55 + rnd(i + 9) * 0.5) * Math.max(width, height) * 0.6;
    const sx = cx + Math.cos(ang) * dist;
    const sy = cy + Math.sin(ang) * dist * 0.8;
    const x = sx + (cx - sx) * p;
    const y = sy + (cy - sy) * p;
    const px = sx + (cx - sx) * Math.max(0, p - 0.12);
    const py = sy + (cy - sy) * Math.max(0, p - 0.12);
    const rot = p * 360 * (rnd(i + 3) > 0.5 ? 1 : -1);
    out.push(
      <g key={i}>
        <line x1={px} y1={py} x2={x} y2={y} stroke={CYAN} strokeWidth={3} opacity={0.6} />
        <g transform={`translate(${x}, ${y}) rotate(${rot})`} opacity={0.4 + 0.6 * p}>
          <polygon points="-28,-10 28,-10 19,10 -19,10" fill="#0B1114" stroke={CYAN} strokeWidth={3} />
        </g>
      </g>,
    );
  }
  return <g filter="url(#cglow)">{out}</g>;
};

// Rising cyan sparks after the landing
const Sparks: React.FC<{ frame: number; start: number; width: number; floorY: number }> = ({ frame, start, width, floorY }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 30; i++) {
    const t = frame - start - i * 1.4;
    if (t < 0 || t > 70) continue;
    const x = width * 0.5 + (rnd(i) - 0.5) * width * 0.75;
    const y = floorY - t * 6 * (0.6 + rnd(i + 5));
    out.push(<circle key={i} cx={x} cy={y} r={3 + rnd(i + 2) * 5} fill={CYAN} opacity={1 - t / 70} />);
  }
  return <g filter="url(#cglow)">{out}</g>;
};

// Radial speed lines for the leap
const SpeedLines: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const a = interpolate(frame, [1262, 1275, 1380, 1400], [0, 0.45, 0.45, 0], CLAMP);
  if (a <= 0) return null;
  const cx = width * 0.5;
  const cy = height * 0.55;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < 30; i++) {
    const ang = (i / 30) * Math.PI * 2 + rnd(i) * 0.1;
    const r0 = Math.min(width, height) * (0.28 + rnd(i + 20) * 0.1);
    const r1 = Math.max(width, height) * 0.95;
    const jitter = (frame % 2) * 0.012;
    lines.push(
      <line
        key={i}
        x1={cx + Math.cos(ang + jitter) * r0}
        y1={cy + Math.sin(ang + jitter) * r0}
        x2={cx + Math.cos(ang + jitter) * r1}
        y2={cy + Math.sin(ang + jitter) * r1}
        stroke="#FFFFFF"
        strokeWidth={2 + rnd(i + 40) * 3}
        opacity={a}
      />,
    );
  }
  return <g>{lines}</g>;
};

// Particles spiralling into the hole
const VortexDust: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const t = frame - 1545;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 36; i++) {
    const phase = (t * 0.018 + rnd(i)) % 1;
    const radius = (1 - phase) * width * 0.6;
    const ang = rnd(i + 4) * Math.PI * 2 + phase * 6;
    out.push(
      <circle
        key={i}
        cx={width * 0.5 + Math.cos(ang) * radius}
        cy={height * 0.38 + Math.sin(ang) * radius * 0.45}
        r={2 + rnd(i + 8) * 4}
        fill={i % 3 === 0 ? CYAN : '#FF003C'}
        opacity={phase * 0.9}
      />,
    );
  }
  return <g>{out}</g>;
};

// ---------- The scene ----------
const Scene: React.FC<{ frame: number; width: number; height: number }> = ({ frame, width, height }) => {
  const isReels = height > width;
  const floorY = height * 0.78;
  const s = isReels ? 3.5 : 2.3;

  // Shot 1 (0-15): Blackout Scratch
  if (frame < 15) {
    const w = interpolate(frame, [2, 13], [0, width], CLAMP);
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <svg width={width} height={height}>
          <line x1={0} y1={height * 0.5} x2={w} y2={height * 0.5} stroke="#F4F5F7" strokeWidth={5} />
        </svg>
      </AbsoluteFill>
    );
  }

  // Shot 19 (1785-1800): Blackout + 10-Dot Multiverse Outro (Dot #1 cracks, Dot #2 glows)
  if (frame >= 1785) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#000000' }}>
        <svg width={width} height={height}>
          {Array.from({ length: 10 }).map((_, i) => {
            const dx = width * 0.14 + (i * width * 0.72) / 9;
            const isW1 = i === 0;
            const isW2 = i === 1;
            return (
              <circle
                key={i}
                cx={dx}
                cy={height * 0.5}
                r={isW2 ? 12 : 7}
                fill={isW1 ? 'none' : isW2 ? '#FF3CAC' : '#FFFFFF'}
                stroke={isW1 ? '#FF003C' : isW2 ? '#00F5D4' : '#FFFFFF'}
                strokeWidth={isW1 || isW2 ? 3 : 1}
                opacity={isW1 ? 0.5 : isW2 ? 1 : 0.35}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // Shots 2-4 (15-300)
  if (frame < 300) {
    const isTwoShot = frame >= 195;
    const podX = interpolate(frame, [105, 195], [-120, width + 180], CLAMP);
    const zoom = isTwoShot ? 1.48 : interpolate(frame, [15, 195], [1.0, 1.12], CLAMP);
    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom}>
          <CarbonyxWorld width={width} height={height} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />
            {frame >= 105 && frame < 195 && (
              <g filter="url(#cglow)">
                <line x1={podX - 240} y1={height * 0.64} x2={podX} y2={height * 0.63} stroke="#F4F5F7" strokeWidth={4} />
                <polygon points={`${podX},${height * 0.625} ${podX + 46},${height * 0.63} ${podX},${height * 0.635}`} fill="#111315" stroke="#F4F5F7" strokeWidth={2} />
              </g>
            )}
            {isTwoShot && (
              <>
                <BoneStickman x={width * 0.36} y={floorY} scale={s * 0.72} variant="citizen" pose="walk" eyeMode="crescent" />
                <BoneStickman x={width * 0.64} y={floorY} scale={s * 0.72} variant="citizen" pose="walk" eyeMode="crescent" flipX />
              </>
            )}
            {frame > 220 && frame < 260 && <circle cx={width * 0.5} cy={floorY - 125} r={18} fill={CYAN} filter="url(#cglow)" />}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 5-8 (300-600)
  if (frame < 600) {
    const isMotherCU = frame >= 390 && frame < 465;
    const motherX = interpolate(frame, [390, 440], [width * 0.62, width * 0.44], CLAMP);
    const brotherX = interpolate(frame, [465, 540], [width * 0.92, width * 0.65], CLAMP);
    const zoom = isMotherCU ? 1.52 : interpolate(frame, [300, 600], [1.1, 1.22], CLAMP);
    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom}>
          <CarbonyxWorld width={width} height={height} warmInterior sootIntensity={0.25} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <BoneStickman x={width * 0.30} y={floorY} scale={s * 0.85} eyeMode={isMotherCU && frame < 432 ? "slit" : "crescent"} scarfMood={isMotherCU && frame < 432 ? "bristle" : "flow"} />
            {/* ForeheadTapRipple */}
            {isMotherCU && frame >= 432 && frame < 462 && (
              <circle cx={width * 0.30} cy={floorY - 195 * s * 0.85} r={(frame - 432) * 3} fill="none" stroke="#7CF3FF" strokeWidth={3} opacity={1 - (frame - 432) / 30} />
            )}
            <BoneStickman x={isMotherCU ? motherX : width * 0.54} y={floorY} scale={s * 0.88} variant="mother" pose={isMotherCU ? (frame > 425 ? 'foreheadTap' : 'walk') : 'idle'} eyeMode="crescent" flipX />
            {!isMotherCU && (
              <>
                <BoneStickman x={width * 0.78} y={floorY} scale={s * 0.94} variant="father" pose={frame >= 320 && frame < 390 ? "chestThud" : "idle"} eyeMode="crescent" flipX />
                <BoneStickman x={width * 0.14} y={floorY} scale={s * 0.58} variant="sister" eyeMode="crescent" />
                <BoneStickman x={brotherX} y={floorY} scale={s * 0.65} variant="brother" pose="run" eyeMode="twin-sparks" flipX />
                {/* Echo-Puck 10cm Shadow-Puppet */}
                {frame >= 485 && frame < 545 && (
                  <g>
                    <polygon points={`${brotherX - 24},${floorY - 340} ${brotherX - 50},${floorY - 395} ${brotherX + 2},${floorY - 395}`} fill="#7CF3FF" opacity={0.45} />
                    <circle cx={brotherX - 24} cy={floorY - 415} r={11} fill="#111315" stroke="#7CF3FF" strokeWidth={2} />
                  </g>
                )}
              </>
            )}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 9-12 (600-930)
  if (frame < 930) {
    const rift = interpolate(frame, [750, 840], [0.1, 1.0], CLAMP);
    const tilt = interpolate(frame, [750, 930], [0, 22], { extrapolateLeft: 'clamp' });
    const flash = (frame >= 755 && frame <= 760) || (frame >= 855 && frame <= 860);
    const isDuck = frame >= 675 && frame < 750;
    const isEscape = frame >= 840;
    const tripProg = interpolate(frame, [845, 905], [0, 1], CLAMP);
    const runDist = isEscape ? (frame - 840) * 10 : 0;

    return (
      <AbsoluteFill>
        <CameraRig zoom={frame < 750 ? 1.32 : 1.12} shake={0.75} tiltDeg={frame < 675 ? -5 : Math.sin(frame * 0.8) * 2.5}>
          <CarbonyxWorld width={width} height={height} riftProgress={rift} nibSpireTiltDeg={tilt} nibSpirePowered={false} lightningFlash={flash} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <BoneStickman x={width * 0.22 - runDist} y={floorY - 10} scale={s * 0.48} variant="citizen" pose={isDuck ? 'duck' : isEscape ? 'run' : 'idle'} flipX />
            <BoneStickman x={width * 0.85 + runDist * 0.65} y={floorY + 12} scale={s * 0.72} variant="citizen" pose={isDuck ? 'duck' : isEscape ? 'tripFall' : 'idle'} tripProgress={tripProg} eyeMode="hollow-ring" />
            {frame >= 780 && <BoneStickman x={width * 0.5} y={height * 0.46} scale={s * 1.15} variant="void00" eyeMode="slit" />}
            {/* HuddledFamily */}
            {frame >= 750 && (
              <g opacity={0.85}>
                <BoneStickman x={width * 0.14} y={floorY} scale={s * 0.50} variant="sister" pose="duck" />
                <BoneStickman x={width * 0.25} y={floorY} scale={s * 0.68} variant="mother" pose="duck" />
              </g>
            )}
            <BoneStickman x={width * 0.44} y={floorY} scale={s * 0.88} pose={frame < 675 ? "duck" : frame < 840 ? "idle" : "landing"} eyeMode="hollow-ring" />
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 13-15 (930-1260): Snap -> Suit Assembly -> Landing
  if (frame < 1260) {
    const isECU = frame < 990;
    const assembling = frame >= 990 && frame < 1035;
    const transformed = frame >= 1035;
    const t = frame - 1035;
    const flash = frame >= 1031 && frame <= 1038;
    const shockR = frame >= 952 ? (frame - 952) * 16 : 0;
    const shockR2 = frame >= 960 ? (frame - 960) * 16 : 0;
    const impactR = transformed ? t * 18 : 0;
    const impactR2 = transformed && t > 6 ? (t - 6) * 18 : 0;
    const punch = transformed ? 0.3 * Math.exp(-t / 9) : 0;
    const pop = transformed ? 1 + 0.14 * Math.exp(-t / 7) : 1;
    const shake = transformed && frame < 1075 ? 1.2 : transformed && frame < 1140 ? 0.6 : 0.12;
    const panY = isECU ? 240 : 0;
    const zoom = isECU ? interpolate(frame, [930, 990], [1.7, 1.82], CLAMP) : transformed ? 1.44 + punch : 1.28;

    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom} panY={panY} shake={shake}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={25} nibSpirePowered={false} lightningFlash={flash} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />
            {isECU && frame >= 952 && (
              <g filter="url(#cglow)">
                <circle cx={width * 0.5 + 85} cy={floorY - 560} r={shockR} fill="none" stroke={CYAN} strokeWidth={6} opacity={Math.max(0, 1 - shockR / 420)} />
                {frame >= 960 && <circle cx={width * 0.5 + 85} cy={floorY - 560} r={shockR2} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={Math.max(0, 1 - shockR2 / 420)} />}
              </g>
            )}
            {assembling && (
              <g opacity={0.9} filter="url(#cglow)">
                <line x1={width * 0.5} y1={height * 0.48} x2={width * 0.5} y2={floorY - 220} stroke={CYAN} strokeWidth={8} />
                <line x1={width * 0.15} y1={height * 0.25} x2={width * 0.5} y2={floorY - 220} stroke={CYAN} strokeWidth={4} />
                <line x1={width * 0.85} y1={height * 0.25} x2={width * 0.5} y2={floorY - 220} stroke={CYAN} strokeWidth={4} />
              </g>
            )}
            {frame >= 985 && frame < 1035 && <SuitShards frame={frame} width={width} height={height} cx={width * 0.5} cy={floorY - 220} />}
            {transformed && impactR < 480 && (
              <g filter="url(#cglow)">
                <ellipse cx={width * 0.5} cy={floorY} rx={impactR} ry={impactR * 0.22} fill="none" stroke={CYAN} strokeWidth={5} opacity={1 - impactR / 480} />
                {impactR2 > 0 && impactR2 < 480 && (
                  <ellipse cx={width * 0.5} cy={floorY} rx={impactR2} ry={impactR2 * 0.22} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - impactR2 / 480} />
                )}
              </g>
            )}
            <g filter={transformed ? 'url(#cglow)' : undefined}>
              <BoneStickman
                x={width * 0.5}
                y={floorY}
                scale={s * 0.92 * pop}
                pose={transformed ? 'landing' : 'snap'}
                eyeMode={transformed ? 'flare' : 'slit'}
                warriorSuit={transformed || (assembling && frame > 1015)}
                guardianAura={transformed && frame >= 1110}
                frictionIgnite={assembling || transformed}
              />
            </g>
            {transformed && <Sparks frame={frame} start={1035} width={width} floorY={floorY} />}
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shots 16-17 (1260-1545): Leap + Gravity Tether + Frozen Family
  if (frame < 1545) {
    const yAt = (f: number) => interpolate(f, [1260, 1395], [floorY, height * 0.49], CLAMP);
    const rushY = yAt(frame);
    const pose = frame >= 1330 ? 'pulled' : frame >= 1290 ? 'punchCombo' : 'run';
    return (
      <AbsoluteFill>
        <CameraRig zoom={frame >= 1395 ? 1.14 : 1.18} tiltDeg={-5} shake={0.55}>
          <CarbonyxWorld width={width} height={height} riftProgress={1} nibSpireTiltDeg={30} nibSpirePowered={false} quakeCrack />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />
            <SpeedLines frame={frame} width={width} height={height} />
            {frame >= 1395 && (
              <g opacity={0.72}>
                <BoneStickman x={width * 0.20} y={floorY} scale={s * 0.55} variant="father" pose="shield" stasisWireframe />
                <BoneStickman x={width * 0.34} y={floorY} scale={s * 0.52} variant="mother" stasisWireframe flipX />
                <BoneStickman x={width * 0.68} y={floorY} scale={s * 0.42} variant="brother" stasisWireframe flipX />
                <BoneStickman x={width * 0.80} y={floorY} scale={s * 0.38} variant="sister" stasisWireframe flipX />
              </g>
            )}
            {frame >= 1330 && (
              <g filter="url(#cglow)">
                <line x1={width * 0.5} y1={height * 0.16} x2={width * 0.5} y2={rushY - 120} stroke="#FF003C" strokeWidth={8} opacity={0.85} />
              </g>
            )}
            {frame >= 1263 && frame < 1400 &&
              [9, 6, 3].map((d, i) => (
                <g key={d} opacity={[0.1, 0.18, 0.28][i]}>
                  <BoneStickman x={width * 0.5} y={yAt(frame - d)} scale={s * 0.9} pose={pose} eyeMode="hollow-ring" warriorSuit frictionIgnite />
                </g>
              ))}
            <g filter="url(#cglow)">
              <BoneStickman x={width * 0.5} y={rushY} scale={s * 0.9} pose={pose} eyeMode="hollow-ring" warriorSuit frictionIgnite />
            </g>
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shot 18A (1545-1650): High-Speed Multiverse Warp Tunnel
  if (frame < 1650) {
    const sinkScale = interpolate(frame, [1545, 1650], [s * 0.92, s * 0.42], CLAMP);
    const sinkY = interpolate(frame, [1545, 1650], [height * 0.68, height * 0.42], CLAMP);
    const spin = Math.sin((frame - 1545) * 0.12) * 16;
    return (
      <AbsoluteFill>
        <CameraRig zoom={1.16} shake={0.45}>
          <CarbonyxWorld width={width} height={height} mode="holeVortex" />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />
            <VortexDust frame={frame} width={width} height={height} />
            <g transform={`rotate(${spin} ${width * 0.5} ${sinkY - sinkScale * 60})`} filter="url(#cglow)">
              <BoneStickman x={width * 0.5} y={sinkY} scale={sinkScale} pose="pulled" eyeMode="hollow-ring" warriorSuit frictionIgnite />
            </g>
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shot 18B (1650-1740): World #2 Full-Colour Crash Landing + New Neon Hero Face-Off
  if (frame < 1740) {
    const crashShake = frame < 1665 ? 1.1 : 0.08;
    const zoom = interpolate(frame, [1650, 1740], [1.05, 1.24], CLAMP);
    return (
      <AbsoluteFill>
        <CameraRig zoom={zoom} shake={crashShake}>
          <CarbonyxWorld width={width} height={height} mode="world02" />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <GlowDefs />
            {/* #05 Bruised in Charcoal Crater */}
            <BoneStickman x={width * 0.30} y={floorY} scale={s * 0.86} pose="landing" eyeMode="slit" warriorSuit />
            {/* World #2 Neon Stickman Hero with Energy Blade (Cleanly spaced, no face overlap) */}
            <g filter="url(#cglow)">
              <BoneStickman x={width * 0.74} y={floorY} scale={s * 0.88} pose="shield" eyeMode="flare" flipX />
              <line x1={width * 0.66} y1={floorY - 125 * s * 0.5} x2={width * 0.48} y2={floorY - 115 * s * 0.5} stroke="#00F5D4" strokeWidth={8} strokeLinecap="round" />
              <line x1={width * 0.66} y1={floorY - 125 * s * 0.5} x2={width * 0.48} y2={floorY - 115 * s * 0.5} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
            </g>
          </svg>
        </CameraRig>
      </AbsoluteFill>
    );
  }

  // Shot 18C (1740-1785): Extreme Split-Screen Eye-Lock Cliffhanger
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <svg width={width} height={height}>
        <GlowDefs />
        {/* Top Half: #05 Monochrome Eyes */}
        <rect x={0} y={0} width={width} height={height * 0.49} fill="#111315" />
        <g transform={`translate(${width * 0.5}, ${height * 0.245}) scale(4.2)`} filter="url(#cglow)">
          <polygon points="-22,-6 -4,0 -18,6" fill="#FFFFFF" />
          <polygon points="22,-6 4,0 18,6" fill="#FFFFFF" />
          <line x1="-30" y1="0" x2="30" y2="0" stroke="#7CF3FF" strokeWidth="2" />
        </g>
        {/* Center Divider */}
        <line x1={0} y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#FFFFFF" strokeWidth={6} />
        {/* Bottom Half: World #2 Hero Neon Eyes */}
        <rect x={0} y={height * 0.51} width={width} height={height * 0.49} fill="#1B0426" />
        <g transform={`translate(${width * 0.5}, ${height * 0.755}) scale(4.2)`} filter="url(#cglow)">
          <polygon points="-22,-6 -4,0 -18,6" fill="#00F5D4" />
          <polygon points="22,-6 4,0 18,6" fill="#00F5D4" />
          <line x1="-30" y1="0" x2="30" y2="0" stroke="#FF3CAC" strokeWidth="2.5" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Episode01Carbonyx: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Colour grade: muted world -> hero colour pop at the transformation
  const sat = interpolate(frame, [0, 1030, 1040, 1545, 1560], [0.82, 0.82, 1.3, 1.3, 1.1], CLAMP);
  const inv = frame >= 1035 && frame <= 1036; // 2-frame impact "invert"
  const filter = `${inv ? 'invert(1) hue-rotate(180deg) ' : ''}saturate(${sat}) contrast(1.06)`;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Audio src={staticFile('audio/ep01_cinema_sfx.wav')} />
      <AbsoluteFill style={{ filter }}>
        <Scene frame={frame} width={width} height={height} />
      </AbsoluteFill>
      <Overlay frame={frame} width={width} height={height} />
    </AbsoluteFill>
  );
};
