import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { colors, ease, spring: springCfg } = carbonyxTheme;

const BgMesh: React.FC<{ frame: number }> = ({ frame }) => {
  const d1 = Math.sin(frame / 55) * 50;
  const d2 = Math.cos(frame / 70) * 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${colors.steelBlue} 0%, ${colors.slateTeal} 55%, ${colors.bg} 100%)` }}>
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          borderRadius: '50%',
          top: -420,
          left: -280 + d1,
          filter: 'blur(60px)',
          background: `radial-gradient(circle, ${colors.steelBlue}55, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          bottom: -380,
          right: -240 - d2,
          filter: 'blur(75px)',
          background: `radial-gradient(circle, ${colors.heroCyan}22, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ backgroundColor: colors.steelBlue, mixBlendMode: 'soft-light', opacity: 0.2 }} />
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, rgba(0,0,0,0.12), transparent 26%, transparent 72%, rgba(0,0,0,0.28))',
      }}
    />
  </AbsoluteFill>
);

const Grain: React.FC<{ frame: number }> = ({ frame }) => {
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        backgroundImage: noise,
        backgroundSize: '220px',
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.055,
        mixBlendMode: 'overlay',
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: 'radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.34) 100%)',
    }}
  />
);

const Stickman: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  eyeColor?: string;
  scarf?: boolean;
  scarfWhip?: number;
  crouch?: number;
  lean?: number;
  opacity?: number;
  frame: number;
}> = ({
  x,
  y,
  scale = 1,
  color = colors.ink,
  eyeColor = 'transparent',
  scarf = false,
  scarfWhip = 0,
  crouch = 0,
  lean = 0,
  opacity = 1,
  frame,
}) => {
  const wave = Math.sin(frame * 0.26) * 14;
  const legSwing = Math.sin(frame * 0.21) * 18;
  const kneeBend = crouch * 26;
  const torsoTopY = -85 + crouch * 30;
  const scarfLen = 92 + scarfWhip * 165;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale}) rotate(${lean})`} opacity={opacity}>
      <circle cx={0} cy={torsoTopY - 24} r={24} fill={color} stroke="#1E293B" strokeWidth={2.5} />
      {eyeColor !== 'transparent' && (
        <g>
          <ellipse cx={-7} cy={torsoTopY - 25} rx={4.8} ry={2.9} fill={eyeColor} />
          <ellipse cx={7} cy={torsoTopY - 25} rx={4.8} ry={2.9} fill={eyeColor} />
        </g>
      )}
      <line x1={0} y1={torsoTopY} x2={0} y2={-15 + kneeBend * 0.4} stroke={color} strokeWidth={11} strokeLinecap="round" />
      <line x1={0} y1={torsoTopY + 14} x2={-34} y2={torsoTopY + 46 + wave * 0.4} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={torsoTopY + 14} x2={36} y2={torsoTopY + 40 - wave * 0.4} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={-15 + kneeBend * 0.4} x2={-22 - legSwing * 0.5} y2={58} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} y1={-15 + kneeBend * 0.4} x2={22 + legSwing * 0.5} y2={58} stroke={color} strokeWidth={10} strokeLinecap="round" />
      {scarf && (
        <path
          d={`M -6 ${torsoTopY + 4} Q ${-scarfLen * 0.45} ${torsoTopY - 12 + wave} ${-scarfLen} ${torsoTopY + 10 - wave * 0.8}`}
          fill="none"
          stroke={colors.heroCyan}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray="18 5 9 4"
        />
      )}
    </g>
  );
};

export const CarbonyxShortfilm60: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // All timings derived from fps (Rule 8)
  const t10 = 10 * fps;
  const t20 = 20 * fps;
  const t30 = 30 * fps;
  const t33 = 33 * fps;
  const t42 = 42 * fps;
  const t52 = 52 * fps;
  const t60 = 60 * fps;

  // Breath-like handheld camera float (Rule 3 of shortfilm-prompt + Rule 7 of remotion-motion-graphics)
  const floatX = Math.sin(frame * 0.043) * 4.5 + Math.cos(frame * 0.027) * 2.5;
  const floatY = Math.cos(frame * 0.039) * 4.0 + Math.sin(frame * 0.021) * 2.0;
  const floatRot = Math.sin(frame * 0.031) * 0.35;

  // 3D Z-Depth Fly-Through (0 -> 10s) with easeInOutQuint
  const diveZ = interpolate(frame, [0, t10], [-1800, 0], {
    easing: ease.inOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const diveTilt = interpolate(frame, [0, t10], [28, 0], {
    easing: ease.out,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Whip-pan blur into Sonic Flight at 42s
  const whipX =
    frame >= t42 - 6 && frame <= t42 + 6
      ? interpolate(frame, [t42 - 6, t42, t42 + 6], [0, -140, 0], {
          easing: ease.inOut,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const whipBlur = frame >= t42 - 5 && frame <= t42 + 5 ? 6 : 0;

  const streetFlicker = 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.47));

  const civilianX =
    frame < t20
      ? interpolate(frame, [t10, t20 - 15], [240, 520], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(frame, [t20 + 120, t20 + 250], [520, 120], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const threatX =
    frame < t33
      ? interpolate(frame, [t10 + 60, t10 + 220], [940, 720], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(frame, [t33, t33 + 130], [720, 1220], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Hero #05 spring entrance (fade + rise + scale)
  const heroSpring = spring({ frame: frame - (t20 + 10), fps, config: springCfg.smooth });
  const heroRise = interpolate(heroSpring, [0, 1], [48, 0], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const scarfWhip = interpolate(frame, [t20 + 90, t20 + 160, t20 + 230], [0, 1, 0.2], {
    easing: ease.out,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shockSpring = spring({ frame: frame - t33, fps, config: springCfg.snappy });
  const shockwaveR = interpolate(shockSpring, [0, 1], [12, 680], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shockwaveOp = interpolate(frame, [t33, t33 + 75], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Shot 5: Sonic Flight (42s - 52s)
  const flightP = interpolate(frame, [t42, t52 - 15], [0, 1], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroFlightY = interpolate(flightP, [0, 1], [1440, 360], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroFlightX = interpolate(flightP, [0, 1], [320, 800], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Shot 6: (?) Rift Cliffhanger (52s - 60s)
  const riftSpring = spring({ frame: frame - t52, fps, config: springCfg.smooth });
  const riftPulse = 0.84 + 0.16 * Math.sin((frame - t52) * 0.12);
  const fadeOut = interpolate(frame, [t60 - 15, t60], [1, 0.92], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden', perspective: '1000px' }}>
      <Audio src={staticFile('audio/carbonyx_shortfilm_sfx.wav')} />

      {/* Layer 1: Drifting Background Mesh */}
      <BgMesh frame={frame} />

      {/* Layer 2 & 3: 3D Camera + Action Stack */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${floatX + whipX}px, ${floatY}px, ${frame < t10 ? diveZ : 0}px) rotateX(${frame < t10 ? diveTilt : 0}deg) rotate(${floatRot}deg) scale(1.04)`,
          filter: whipBlur > 0 ? `blur(${whipBlur}px)` : undefined,
          opacity: fadeOut,
        }}
      >
        {frame < t42 && (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {/* Mid-ground Slate-Teal Towers (Parallax depth) */}
            <g transform={`translate(${floatX * 0.45}, ${floatY * 0.45})`}>
              <rect x={40} y={320} width={220} height={1320} fill={colors.towerDark} />
              <rect x={290} y={220} width={260} height={1420} fill={colors.slateTeal} />
              <rect x={600} y={280} width={240} height={1360} fill={colors.towerDark} />
              <rect x={860} y={380} width={200} height={1260} fill={colors.slateTeal} />
              <path d="M 290 220 Q 350 180 420 220 Q 480 190 550 220" fill="none" stroke={colors.emerald} strokeWidth={12} strokeLinecap="round" />
              <path d="M 600 280 Q 670 245 730 280 Q 790 250 840 280" fill="none" stroke={colors.emerald} strokeWidth={10} strokeLinecap="round" />
            </g>

            {/* Foreground Alley + Warm Amber Streetlamp */}
            <rect x={0} y={1560} width={width} height={360} fill={colors.asphalt} />
            <line x1={0} y1={1560} x2={width} y2={1560} stroke={colors.slateLine} strokeWidth={5} strokeDasharray="45 14 20 8" />
            <line x1={170} y1={1560} x2={170} y2={980} stroke={colors.slateLine} strokeWidth={14} />
            <line x1={170} y1={980} x2={275} y2={980} stroke={colors.slateLine} strokeWidth={10} />
            <circle cx={275} cy={992} r={22} fill={colors.amber} opacity={streetFlicker} />
            <polygon points="275,1005 90,1560 460,1560" fill={colors.amber} opacity={0.14 * streetFlicker} />

            {frame >= t10 - 20 && (
              <>
                <Stickman x={civilianX} y={1500} scale={1.1} color={colors.civilian} frame={frame} />
                <Stickman
                  x={threatX}
                  y={1485}
                  scale={1.45}
                  color={colors.threatRed}
                  eyeColor="#FFFFFF"
                  lean={frame > t33 ? 22 : -4}
                  frame={frame}
                />
              </>
            )}

            {frame >= t20 + 10 && (
              <Stickman
                x={frame < t30 ? 440 : 540}
                y={1495 + heroRise}
                scale={1.32 * interpolate(heroSpring, [0, 1], [0.9, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
                color={colors.ink}
                eyeColor={colors.heroCyan}
                scarf={true}
                scarfWhip={scarfWhip}
                crouch={frame >= t30 && frame < t33 + 30 ? 0.85 : 0}
                lean={frame >= t33 ? 12 : 0}
                opacity={heroSpring}
                frame={frame}
              />
            )}

            {frame >= t33 && frame < t33 + 90 && (
              <circle cx={580} cy={1420} r={shockwaveR} fill="none" stroke={colors.heroCyan} strokeWidth={14} opacity={shockwaveOp} />
            )}
          </svg>
        )}

        {/* Shot 5: Sonic Flight (42s - 52s) */}
        {frame >= t42 && frame < t52 && (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {Array.from({ length: 16 }).map((_, idx) => {
              const lx = (idx * 73 + (frame * 24) % 1080) % 1080;
              return <line key={idx} x1={lx} y1={0} x2={lx - 140} y2={height} stroke={colors.heroCyan} strokeWidth={3} opacity={0.28} />;
            })}
            {[3, 2, 1].map((ghost) => (
              <Stickman
                key={ghost}
                x={heroFlightX - ghost * 48}
                y={heroFlightY + ghost * 88}
                scale={1.25}
                color={colors.heroCyan}
                eyeColor={colors.heroCyan}
                scarf={true}
                scarfWhip={0.9}
                lean={28}
                opacity={0.22 / ghost}
                frame={frame - ghost * 2}
              />
            ))}
            <Stickman x={heroFlightX} y={heroFlightY} scale={1.3} color={colors.ink} eyeColor={colors.heroCyan} scarf={true} scarfWhip={1} lean={28} frame={frame} />
          </svg>
        )}

        {/* Shot 6: Restrained (?) Cliffhanger (52s - 60s) */}
        {frame >= t52 && (
          <AbsoluteFill style={{ opacity: riftSpring, transform: `scale(${interpolate(riftSpring, [0, 1], [0.94, 1], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
              <circle cx={540} cy={760} r={260 * riftPulse} fill="none" stroke={colors.heroCyan} strokeWidth={8} opacity={0.45} strokeDasharray="28 12" />
              <text x={540} y={845} textAnchor="middle" fill={colors.heroCyan} fontSize={360} fontWeight="900" fontFamily="sans-serif" opacity={riftPulse}>
                ?
              </text>
              <Stickman x={540} y={1280} scale={1.45} color={colors.ink} eyeColor={colors.heroCyan} scarf={true} scarfWhip={0.35} frame={frame} />
              <text x={540} y={1790} textAnchor="middle" fill={colors.civilian} fontSize={28} letterSpacing={6} fontFamily="monospace">
                @tech_with_kanna • DIM-01 CARBONYX
              </text>
            </svg>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* Layer 4: Color Grade */}
      <Grade />

      {/* Layer 5: Procedural Film Grain + Vignette */}
      <Grain frame={frame} />
      <Vignette />
    </AbsoluteFill>
  );
};
