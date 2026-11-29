import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CARBONYX_PALETTE } from '../lore/world_01_carbonyx';

interface CarbonyxWorldProps {
  width: number;
  height: number;
  nibSpireTiltDeg?: number;
  nibSpirePowered?: boolean;
  riftProgress?: number;
  lightningFlash?: boolean;
  warmInterior?: boolean;
  quakeCrack?: boolean;
  sootIntensity?: number;
  mode?: 'carbonyx' | 'holeVortex' | 'world02';
}

export const CarbonyxWorld: React.FC<CarbonyxWorldProps> = ({
  width,
  height,
  nibSpireTiltDeg = 0,
  nibSpirePowered = true,
  riftProgress = 0,
  lightningFlash = false,
  warmInterior = false,
  quakeCrack = false,
  sootIntensity = 1,
  mode = 'carbonyx',
}) => {
  const frame = useCurrentFrame();
  const vaneAngle = (frame * 6) % 360;

  // MODE 1: MULTIVERSE WARP TUNNEL (Flashing colours of Worlds #2-#10)
  if (mode === 'holeVortex') {
    const warpColors = ['#FF003C', '#7CF3FF', '#FFD700', '#00FF9C', '#FF33CC'];
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="holeGrad" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="40%" stopColor="#1B0426" />
            <stop offset="75%" stopColor="#FF003C" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#090B10" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#holeGrad)" />
        {Array.from({ length: 16 }).map((_, i) => {
          const r = 760 - ((frame * 28 + i * 48) % 740);
          return (
            <ellipse
              key={i}
              cx={width * 0.5}
              cy={height * 0.38}
              rx={r * 0.9}
              ry={r * 0.42}
              fill="none"
              stroke={warpColors[i % warpColors.length]}
              strokeWidth={4}
              opacity={0.6}
            />
          );
        })}
      </svg>
    );
  }

  // MODE 2: WORLD #2 FULL-COLOUR CLIFFHANGER CITYSCAPE
  if (mode === 'world02') {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="w2Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#120428" />
            <stop offset="50%" stopColor="#3B1066" />
            <stop offset="100%" stopColor="#FF3CAC" />
          </linearGradient>
          <radialGradient id="w2Sun" cx="50%" cy="62%" r="35%">
            <stop offset="0%" stopColor="#FFE66D" />
            <stop offset="60%" stopColor="#FF5E62" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FF3CAC" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#w2Sky)" />
        <circle cx={width * 0.5} cy={height * 0.58} r={width * 0.36} fill="url(#w2Sun)" />

        {/* Neon-Lush Distant Towers */}
        {[
          { x: 0.04, w: 0.14, h: 0.42, c: '#1E113A', neon: '#00F5D4' },
          { x: 0.2, w: 0.12, h: 0.32, c: '#29154D', neon: '#FF3CAC' },
          { x: 0.68, w: 0.13, h: 0.36, c: '#29154D', neon: '#FFE66D' },
          { x: 0.83, w: 0.15, h: 0.46, c: '#1E113A', neon: '#00F5D4' },
        ].map((b, i) => (
          <g key={i}>
            <rect
              x={width * b.x}
              y={height * (0.78 - b.h)}
              width={width * b.w}
              height={height * b.h}
              fill={b.c}
              stroke={b.neon}
              strokeWidth={3}
            />
            <line
              x1={width * (b.x + b.w * 0.5)}
              y1={height * (0.78 - b.h)}
              x2={width * (b.x + b.w * 0.5)}
              y2={height * (0.78 - b.h - 0.06)}
              stroke={b.neon}
              strokeWidth={3}
            />
          </g>
        ))}

        {/* Vibrant Ground + Monochrome Charcoal Crater around #05 */}
        <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill="#142B2E" />
        <line x1={0} y1={height * 0.78} x2={width} y2={height * 0.78} stroke="#00F5D4" strokeWidth={4} />
        {/* Contrast Shock: Charcoal Dust Crater */}
        <ellipse cx={width * 0.32} cy={height * 0.8} rx={width * 0.26} ry={height * 0.045} fill="#111315" stroke="#E5E8EC" strokeWidth={3} />
        <ellipse cx={width * 0.32} cy={height * 0.8} rx={width * 0.18} ry={height * 0.025} fill="#262930" />
      </svg>
    );
  }

  // MODE 3: SLATE-CUBE HOME INTERIOR (Dedicated Family Location)
  if (warmInterior) {
    const steamShift = (frame * 1.4) % 36;
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="intWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B1D22" />
            <stop offset="100%" stopColor="#2A2D34" />
          </linearGradient>
          <radialGradient id="lanternGlow" cx="50%" cy="32%" r="55%">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#FFF4D6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#intWall)" />

        {/* Panoramic Window overlooking Kohl-Spire */}
        <rect x={width * 0.08} y={height * 0.14} width={width * 0.84} height={height * 0.42} fill="#D8DCE2" stroke="#E5E8EC" strokeWidth={5} />
        <polygon points={`${width * 0.45},${height * 0.14} ${width * 0.55},${height * 0.14} ${width * 0.5},${height * 0.44}`} fill="#1C1E22" opacity={0.75} />
        <rect x={width * 0.12} y={height * 0.32} width={width * 0.12} height={height * 0.24} fill="#32363E" />
        <rect x={width * 0.76} y={height * 0.28} width={width * 0.12} height={height * 0.28} fill="#32363E" />
        <line x1={width * 0.08} y1={height * 0.46} x2={width * 0.92} y2={height * 0.46} stroke="#111315" strokeWidth={4} />

        {/* Hanging Friction-Lanterns */}
        {[0.24, 0.76].map((lx, i) => (
          <g key={i}>
            <line x1={width * lx} y1={0} x2={width * lx} y2={height * 0.18} stroke="#9AA1AC" strokeWidth={3} />
            <rect x={width * lx - 14} y={height * 0.18} width={28} height={46} rx={6} fill="#FFF4D6" stroke="#111315" strokeWidth={3} />
          </g>
        ))}
        <rect width={width} height={height} fill="url(#lanternGlow)" />

        {/* Origami Carbon Table + Steaming Quartz-Broth Bowl */}
        <polygon points={`${width * 0.62},${height * 0.78} ${width * 0.66},${height * 0.68} ${width * 0.88},${height * 0.68} ${width * 0.92},${height * 0.78}`} fill="#1C1E22" stroke="#E5E8EC" strokeWidth={2.5} />
        <path d={`M ${width * 0.72} ${height * 0.68} Q ${width * 0.77} ${height * 0.64} ${width * 0.82} ${height * 0.68} Z`} fill="#111315" stroke="#FFFFFF" strokeWidth={2} />
        <path d={`M ${width * 0.75} ${height * 0.65 - steamShift * 0.6} Q ${width * 0.77} ${height * 0.61 - steamShift * 0.6} ${width * 0.75} ${height * 0.58 - steamShift * 0.6}`} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={1 - steamShift / 36} />

        {/* Interior Slate Floor */}
        <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill="#111315" />
        <line x1={0} y1={height * 0.78} x2={width} y2={height * 0.78} stroke="#E5E8EC" strokeWidth={3} />
      </svg>
    );
  }

  // MODE 4: CARBONYX EXTERIOR (Kohl-Spire)
  const clockAngle = riftProgress > 0 ? -(frame * 14) % 360 : (frame * 0.5) % 360;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id="albaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lightningFlash ? '#FFFFFF' : CARBONYX_PALETTE.skyZenithMist.hex} />
          <stop offset="55%" stopColor={lightningFlash ? '#BCEFFF' : CARBONYX_PALETTE.skyMidAtmosphere.hex} />
          <stop offset="100%" stopColor={CARBONYX_PALETTE.skyHorizonCarbonHaze.hex} />
        </linearGradient>
      </defs>

      <rect width={width} height={height} fill="url(#albaSky)" />

      {/* Layer 1: Distant Crater Cliffs (Parallax Depth) */}
      <polygon
        points={`0,${height * 0.78} 0,${height * 0.38} ${width * 0.22},${height * 0.52} ${width * 0.36},${height * 0.62} ${width * 0.64},${height * 0.62} ${width * 0.78},${height * 0.5} ${width},${height * 0.36} ${width},${height * 0.78}`}
        fill="#6F7682"
        opacity={0.42}
      />

      {/* Great Charcoal Aqueducts */}
      {[0.65, 0.75, 0.85].map((scale, i) => (
        <path
          key={i}
          d={`M ${width * (0.5 - 0.52 * scale)} ${height * 0.78} A ${width * 0.52 * scale} ${height * 0.34 * scale} 0 0 1 ${width * (0.5 + 0.52 * scale)} ${height * 0.78}`}
          fill="none"
          stroke={CARBONYX_PALETTE.buildingsMidSlateFacades.hex}
          strokeWidth={6}
          opacity={0.58}
        />
      ))}

      {/* The 2km Nib-Spire with Magnetic Rings */}
      <g transform={`translate(${width * 0.5}, ${height * 0.52}) rotate(${nibSpireTiltDeg}) translate(${-width * 0.5}, ${-height * 0.52})`}>
        <polygon
          points={`${width * 0.42},${height * 0.06} ${width * 0.58},${height * 0.06} ${width * 0.5},${height * 0.56}`}
          fill={CARBONYX_PALETTE.buildingsPrimaryCharcoal.hex}
          stroke={CARBONYX_PALETTE.skyZenithMist.hex}
          strokeWidth={2.2}
        />
        <line x1={width * 0.5} y1={height * 0.06} x2={width * 0.5} y2={height * 0.56} stroke="#32363E" strokeWidth={2} />
        {nibSpirePowered && (
          <>
            <ellipse cx={width * 0.5} cy={height * 0.42} rx={width * 0.075} ry={10} fill="none" stroke="#7CF3FF" strokeWidth={2.5} opacity={0.8} />
            <path
              d={`M ${width * 0.5} ${height * 0.56} L ${width * 0.485} ${height * 0.61} L ${width * 0.515} ${height * 0.65} L ${width * 0.5} ${height * 0.7}`}
              stroke={CARBONYX_PALETTE.techRimElectrostaticIce.hex}
              strokeWidth={4}
              fill="none"
            />
          </>
        )}
      </g>

      {/* Layer 2: Brutalist Slanted Monoliths + Cantilevered Slate-Cubes + Dust-Vanes */}
      {[
        { x: 0.02, w: 0.16, h: 0.52, slant: 0.04 },
        { x: 0.19, w: 0.14, h: 0.44, slant: -0.03 },
        { x: 0.67, w: 0.15, h: 0.46, slant: 0.03 },
        { x: 0.83, w: 0.16, h: 0.56, slant: -0.04 },
      ].map((b, idx) => {
        const topY = height * (0.78 - b.h);
        const cx = width * (b.x + b.w * 0.5);
        return (
          <g key={idx}>
            <polygon
              points={`${width * b.x},${height * 0.78} ${width * b.x},${topY} ${width * (b.x + b.w)},${topY + height * b.slant} ${width * (b.x + b.w)},${height * 0.78}`}
              fill={CARBONYX_PALETTE.buildingsPrimaryCharcoal.hex}
              stroke={CARBONYX_PALETTE.skyZenithMist.hex}
              strokeWidth={2}
            />
            <rect
              x={width * (b.x + (idx % 2 === 0 ? b.w * 0.55 : -0.05))}
              y={topY + height * 0.12}
              width={width * 0.11}
              height={height * 0.06}
              fill={CARBONYX_PALETTE.buildingsMidSlateFacades.hex}
              stroke={CARBONYX_PALETTE.skyZenithMist.hex}
              strokeWidth={1.8}
            />
            <line x1={cx} y1={topY} x2={cx} y2={topY - 26} stroke="#F4F5F7" strokeWidth={2} />
            <g transform={`translate(${cx}, ${topY - 26}) rotate(${vaneAngle + idx * 45})`}>
              <line x1="-18" y1="0" x2="18" y2="0" stroke="#7CF3FF" strokeWidth={2.5} />
              <line x1="0" y1="-18" x2="0" y2="18" stroke="#F4F5F7" strokeWidth={2} />
            </g>
          </g>
        );
      })}

      {/* Thunder Forked Lightning */}
      {lightningFlash && (
        <path
          d={`M ${width * 0.35} 0 L ${width * 0.42} ${height * 0.18} L ${width * 0.37} ${height * 0.22} L ${width * 0.48} ${height * 0.48}`}
          stroke="#7CF3FF"
          strokeWidth={7}
          fill="none"
        />
      )}

      {/* Multi-tier Tension-Ribbons */}
      {riftProgress < 0.8 && (
        <>
          <line x1={0} y1={height * 0.66} x2={width} y2={height * 0.62} stroke={CARBONYX_PALETTE.roadsTensionRibbons.hex} strokeWidth={8} />
          <line x1={0} y1={height * 0.56} x2={width} y2={height * 0.59} stroke="#32363E" strokeWidth={4} opacity={0.7} />
        </>
      )}

      {/* Basalt Carbon Floor + Sundial Plaza (Clock spins backward during Rift!) */}
      <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill={CARBONYX_PALETTE.groundBasaltCarbonFloor.hex} />
      <line x1={0} y1={height * 0.78} x2={width} y2={height * 0.78} stroke={CARBONYX_PALETTE.skyZenithMist.hex} strokeWidth={2.5} />
      <ellipse cx={width * 0.5} cy={height * 0.86} rx={width * 0.32} ry={height * 0.04} fill="none" stroke="#F4F5F7" strokeWidth={2} opacity={0.35} />
      <g transform={`translate(${width * 0.5}, ${height * 0.86}) rotate(${clockAngle})`}>
        <line x1={0} y1={0} x2={width * 0.24} y2={0} stroke={riftProgress > 0 ? '#FF003C' : '#F4F5F7'} strokeWidth={3} opacity={0.65} />
      </g>

      {quakeCrack && (
        <path
          d={`M ${width * 0.42} ${height * 0.78} L ${width * 0.48} ${height * 0.85} L ${width * 0.44} ${height * 0.92} L ${width * 0.54} ${height}`}
          stroke="#FF003C"
          strokeWidth={5}
          fill="none"
        />
      )}

      {/* Reverse-Gravity Floating Debris when Rift opens */}
      {riftProgress > 0 &&
        Array.from({ length: 14 }).map((_, i) => {
          const dx = width * (0.1 + ((i * 19) % 80) / 100);
          const dy = height * 0.78 - ((frame * (3 + (i % 4)) + i * 45) % (height * 0.62));
          return (
            <polygon
              key={i}
              points={`${dx},${dy} ${dx + 12},${dy - 6} ${dx + 6},${dy + 10}`}
              fill="#1C1E22"
              stroke={i % 3 === 0 ? '#FF003C' : '#E5E8EC'}
              strokeWidth={1.5}
              opacity={0.8}
            />
          );
        })}

      {/* Dense Soot-Squalls (36 streaks) */}
      {sootIntensity > 0 &&
        Array.from({ length: 36 }).map((_, i) => {
          const sx = ((i * 97 + frame * 30) % (width + 220)) - 110;
          const sy = ((i * 151 + frame * 20) % (height + 220)) - 110;
          return <line key={i} x1={sx} y1={sy} x2={sx - 80} y2={sy + 115} stroke="#1C1E22" strokeWidth={1.6} opacity={0.22 * sootIntensity} />;
        })}

      {/* Shattered-Glass VOID-00 Rift (Jagged instead of smooth oval) */}
      {riftProgress > 0 && (
        <g transform={`translate(${width * 0.5}, ${height * 0.16}) scale(${riftProgress})`}>
          <polygon
            points={`0,${-height * 0.09} ${width * 0.22},${-height * 0.05} ${width * 0.42},0 ${width * 0.25},${height * 0.06} 0,${height * 0.1} ${-width * 0.24},${height * 0.05} ${-width * 0.42},-4 ${-width * 0.2},${-height * 0.06}`}
            fill="#000000"
            stroke="#FF003C"
            strokeWidth={7}
          />
        </g>
      )}
    </svg>
  );
};
