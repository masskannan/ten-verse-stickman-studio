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
          background: `radial-gradient(circle, ${colors.heroCyan}20, transparent 65%)`,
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
        background: 'linear-gradient(180deg, rgba(0,0,0,0.12), transparent 26%, transparent 72%, rgba(0,0,0,0.3))',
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
      background: 'radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.36) 100%)',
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
  tremble?: number;
  holdingEmber?: boolean;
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
  tremble = 0,
  holdingEmber = false,
  opacity = 1,
  frame,
}) => {
  const wave = Math.sin(frame * 0.25) * 14;
  const legSwing = Math.sin(frame * 0.2) * 16;
  const kneeBend = crouch * 26;
  const torsoTopY = -85 + crouch * 30;
  const scarfLen = 94 + scarfWhip * 170;
  const jitter = tremble > 0 ? Math.sin(frame * 1.9) * tremble : 0;

  return (
    <g transform={`translate(${x + jitter}, ${y}) scale(${scale}) rotate(${lean})`} opacity={opacity}>
      <circle cx={0} cy={torsoTopY - 24} r={24} fill={color} stroke="#1E293B" strokeWidth={2.5} />
      {eyeColor !== 'transparent' && (
        <g>
          <ellipse cx={-7} cy={torsoTopY - 25} rx={4.8} ry={2.9} fill={eyeColor} />
          <ellipse cx={7} cy={torsoTopY - 25} rx={4.8} ry={2.9} fill={eyeColor} />
        </g>
      )}
      <line x1={0} y1={torsoTopY} x2={0} y2={-15 + kneeBend * 0.4} stroke={color} strokeWidth={11} strokeLinecap="round" />
      <line x1={0} y1={torsoTopY + 14} x2={-34} y2={torsoTopY + 46 + wave * 0.35} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={torsoTopY + 14} x2={40} y2={holdingEmber ? torsoTopY - 4 : torsoTopY + 40 - wave * 0.35} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={-15 + kneeBend * 0.4} x2={-22 - legSwing * 0.45} y2={58} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} y1={-15 + kneeBend * 0.4} x2={22 + legSwing * 0.45} y2={58} stroke={color} strokeWidth={10} strokeLinecap="round" />
      {holdingEmber && (
        <g>
          <circle cx={44} cy={torsoTopY - 8} r={14} fill={colors.amber} opacity={0.3} />
          <circle cx={44} cy={torsoTopY - 8} r={6} fill={colors.amber} />
        </g>
      )}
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

export const BrokenLantern60: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Timings derived from fps
  const f3 = 3 * fps;     // 90
  const f12 = 12 * fps;   // 360 (lantern shatter)
  const f15 = 15 * fps;   // 450 (15-frame still hold starts)
  const f15h = f15 + 15;  // 465 (still hold ends)
  const f17 = 17 * fps;   // 510 (eyes ignite)
  const f25 = 25 * fps;   // 750 (whip-pan rescue)
  const f30 = 30 * fps;   // 900 (10-frame pre-impact hold)
  const f32 = 32 * fps;   // 960 (shockwave)
  const f40 = 40 * fps;   // 1200 (ember pickup)
  const f42 = 42 * fps;   // 1260 (sonic flight)
  const f52 = 52 * fps;   // 1560 (rift cliffhanger)
  const f60 = 60 * fps;   // 1800

  const inStillHold = (frame >= 68 && frame <= 83) || (frame >= f15 && frame <= f15h) || (frame >= f30 && frame <= f30 + 10);

  // Breath-like camera float (pauses during dramatic still holds for maximum contrast)
  const floatScale = inStillHold ? 0 : 1;
  const floatX = (Math.sin(frame * 0.043) * 4.5 + Math.cos(frame * 0.027) * 2.5) * floatScale;
  const floatY = (Math.cos(frame * 0.039) * 4.0 + Math.sin(frame * 0.021) * 2.0) * floatScale;
  const floatRot = Math.sin(frame * 0.031) * 0.35 * floatScale;

  // 0-3s HOOK: Spark plunge from orbit into puddle
  const sparkY = interpolate(frame, [0, 68], [-80, 1555], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const diveZ = interpolate(frame, [0, f3], [-1600, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const puddleR = interpolate(frame, [68, 90], [6, 130], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const puddleOp = interpolate(frame, [68, 90], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Whip-pan motion blur at 25.5s & 42s
  const whip25 = frame >= f25 && frame <= f25 + 12
    ? interpolate(frame, [f25, f25 + 6, f25 + 12], [0, -110, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const whip42 = frame >= f42 - 6 && frame <= f42 + 6
    ? interpolate(frame, [f42 - 6, f42, f42 + 6], [0, -140, 0], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const blurActive = (frame >= f25 + 1 && frame <= f25 + 11) || (frame >= f42 - 5 && frame <= f42 + 5);

  const lanternFlicker = frame < f12 ? 0.75 + 0.25 * Math.abs(Math.sin(frame * 0.5)) : 0;
  const civilianX =
    frame < f25
      ? interpolate(frame, [f3, f12 - 15], [220, 490], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(frame, [f25, f25 + 45], [490, 130], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const threatX =
    frame < f32
      ? interpolate(frame, [f3 + 90, f12], [960, 680], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(frame, [f32, f32 + 120], [680, 1240], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const heroSpring = spring({ frame: frame - f17, fps, config: springCfg.smooth });
  const scarfWhip = interpolate(frame, [f25, f25 + 24, f25 + 60], [0, 1, 0.2], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const shockSpring = spring({ frame: frame - f32, fps, config: springCfg.snappy });
  const shockR = interpolate(shockSpring, [0, 1], [12, 720], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shockOp = interpolate(frame, [f32, f32 + 75], [0.95, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Sonic Flight (42s - 52s)
  const flightP = interpolate(frame, [f42, f52 - 15], [0, 1], { easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroFlightY = interpolate(flightP, [0, 1], [1460, 350], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const heroFlightX = interpolate(flightP, [0, 1], [340, 780], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Rift Cliffhanger (52s - 60s)
  const riftSpring = spring({ frame: frame - f52, fps, config: springCfg.smooth });
  const riftPulse = 0.84 + 0.16 * Math.sin((frame - f52) * 0.12);
  const endingFade = interpolate(frame, [f60 - 25, f60], [1, 0], { easing: ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg, overflow: 'hidden', perspective: '1000px' }}>
      <Audio src={staticFile('audio/broken_lantern_sfx.wav')} />
      <BgMesh frame={frame} />

      <AbsoluteFill
        style={{
          transform: `translate3d(${floatX + whip25 + whip42}px, ${floatY}px, ${frame < f3 ? diveZ : 0}px) rotate(${floatRot}deg) scale(1.04)`,
          filter: blurActive ? 'blur(6px)' : undefined,
          opacity: endingFade,
        }}
      >
        {frame < f42 && (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {/* Mid-ground Slate-Teal Towers + Neon-Emerald Vines */}
            <g transform={`translate(${floatX * 0.45}, ${floatY * 0.45})`}>
              <rect x={40} y={320} width={220} height={1320} fill={colors.towerDark} />
              <rect x={290} y={220} width={260} height={1420} fill={colors.slateTeal} />
              <rect x={600} y={280} width={240} height={1360} fill={colors.towerDark} />
              <rect x={860} y={380} width={200} height={1260} fill={colors.slateTeal} />
              <path d="M 290 220 Q 350 180 420 220 Q 480 190 550 220" fill="none" stroke={colors.emerald} strokeWidth={12} strokeLinecap="round" />
              <path d="M 600 280 Q 670 245 730 280 Q 790 250 840 280" fill="none" stroke={colors.emerald} strokeWidth={10} strokeLinecap="round" />
            </g>

            {/* Wet Asphalt Street */}
            <rect x={0} y={1560} width={width} height={360} fill={colors.asphalt} />
            <line x1={0} y1={1560} x2={width} y2={1560} stroke={colors.slateLine} strokeWidth={5} strokeDasharray="45 14 20 8" />

            {/* Hook Spark Drop (0-3s) */}
            {frame < f3 && (
              <>
                {frame < 68 && <circle cx={540} cy={sparkY} r={11} fill={colors.heroCyan} />}
                {frame >= 68 && <ellipse cx={540} cy={1565} rx={puddleR} ry={puddleR * 0.25} fill="none" stroke={colors.heroCyan} strokeWidth={5} opacity={puddleOp} />}
              </>
            )}

            {/* Street Scenes (3s - 42s) */}
            {frame >= f3 && (
              <>
                {/* Civilian + Cracked Glass Amber Lantern */}
                <Stickman x={civilianX} y={1500} scale={1.1} color={colors.civilian} tremble={frame >= f12 && frame < f25 ? 3.5 : 0} frame={frame} />
                {frame < f12 && (
                  <g transform={`translate(${civilianX + 46}, 1465)`} opacity={lanternFlicker}>
                    <rect x={-12} y={-16} width={24} height={32} rx={4} fill={colors.amber} stroke="#FFFFFF" strokeWidth={2} />
                    <line x1={-8} y1={-12} x2={8} y2={12} stroke={colors.ink} strokeWidth={2} />
                    <circle cx={0} cy={0} r={46} fill={colors.amber} opacity={0.18} />
                  </g>
                )}

                {/* Shattered Lantern Shards + 1 Surviving Amber Ember */}
                {frame >= f12 && frame < f40 && (
                  <g transform="translate(535, 1555)">
                    <polygon points="-24,0 -10,-12 0,2" fill={colors.amber} opacity={0.75} />
                    <polygon points="14,4 28,-8 34,6" fill={colors.amber} opacity={0.55} />
                    <circle cx={4} cy={-2} r={8} fill={colors.amber} opacity={0.85} />
                  </g>
                )}

                {/* Crimson Threat */}
                <Stickman x={threatX} y={1485} scale={1.45} color={colors.threatRed} eyeColor="#FFFFFF" lean={frame > f32 ? 22 : -4} frame={frame} />

                {/* Pure Hero #05 (No Snap, No Suit) */}
                {frame >= f17 && (
                  <Stickman
                    x={frame < f30 ? 440 : 540}
                    y={1495}
                    scale={1.32}
                    color={colors.ink}
                    eyeColor={colors.heroCyan}
                    scarf={true}
                    scarfWhip={scarfWhip}
                    crouch={frame >= f30 && frame < f32 + 25 ? 0.88 : 0}
                    lean={frame >= f32 ? 12 : 0}
                    holdingEmber={frame >= f40}
                    opacity={heroSpring}
                    frame={frame}
                  />
                )}

                {/* Shockwave */}
                {frame >= f32 && frame < f32 + 80 && (
                  <circle cx={580} cy={1420} r={shockR} fill="none" stroke={colors.heroCyan} strokeWidth={14} opacity={shockOp} />
                )}
              </>
            )}
          </svg>
        )}

        {/* Shot 5: Sonic Flight with Amber Ember (42s - 52s) */}
        {frame >= f42 && frame < f52 && (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {Array.from({ length: 16 }).map((_, idx) => {
              const lx = (idx * 73 + (frame * 24) % 1080) % 1080;
              return <line key={idx} x1={lx} y1={0} x2={lx - 140} y2={height} stroke={colors.heroCyan} strokeWidth={3} opacity={0.28} />;
            })}
            {[4, 3, 2, 1].map((ghost) => (
              <Stickman
                key={ghost}
                x={heroFlightX - ghost * 44}
                y={heroFlightY + ghost * 82}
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
            <Stickman x={heroFlightX} y={heroFlightY} scale={1.3} color={colors.ink} eyeColor={colors.heroCyan} scarf={true} scarfWhip={1} lean={28} holdingEmber={true} frame={frame} />
          </svg>
        )}

        {/* Shot 6: Restrained (?) Cliffhanger + Amber Ember (52s - 60s) */}
        {frame >= f52 && (
          <AbsoluteFill style={{ opacity: riftSpring }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
              <circle cx={540} cy={760} r={260 * riftPulse} fill="none" stroke={colors.heroCyan} strokeWidth={8} opacity={0.45} strokeDasharray="28 12" />
              <text x={540} y={845} textAnchor="middle" fill={colors.heroCyan} fontSize={360} fontWeight="900" fontFamily="sans-serif" opacity={riftPulse}>
                ?
              </text>
              <Stickman x={540} y={1280} scale={1.45} color={colors.ink} eyeColor={colors.heroCyan} scarf={true} scarfWhip={0.35} holdingEmber={true} frame={frame} />
              <text x={540} y={1790} textAnchor="middle" fill={colors.civilian} fontSize={26} letterSpacing={5} fontFamily="monospace">
                @tech_with_kanna • THE BROKEN LANTERN
              </text>
            </svg>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      <Grade />
      <Grain frame={frame} />
      <Vignette />
    </AbsoluteFill>
  );
};
