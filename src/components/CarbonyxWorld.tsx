import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CARBONYX_PALETTE } from '../lore/world_01_carbonyx';

interface CarbonyxWorldProps {
  width: number;
  height: number;
  nibSpireTiltDeg?: number;
  nibSpirePowered?: boolean;
  riftProgress?: number;
  whiteOutWave?: number;
  sootIntensity?: number;
  worldMode?: 'carbonyx' | 'warp' | 'world2';
}

export const CarbonyxWorld: React.FC<CarbonyxWorldProps> = ({
  width,
  height,
  nibSpireTiltDeg = 0,
  nibSpirePowered = true,
  riftProgress = 0,
  whiteOutWave = 0,
  sootIntensity = 1,
  worldMode = 'carbonyx',
}) => {
  const frame = useCurrentFrame();
  const vaneAngle = (frame * 6) % 360;

  if (worldMode === 'warp') {
    const colors = ['#FF007F', '#FFD166', '#06D6A0', '#118AB2', '#9B5DE5'];
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <rect width={width} height={height} fill="#05050A" />
        {Array.from({ length: 14 }).map((_, i) => {
          const r = ((frame * 26 + i * 95) % (Math.max(width, height) * 0.9)) + 30;
          return (
            <circle
              key={i}
              cx={width / 2}
              cy={height / 2}
              r={r}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth={8}
              opacity={0.78}
            />
          );
        })}
      </svg>
    );
  }

  if (worldMode === 'world2') {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="w2sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1A0B3B" />
            <stop offset="55%" stopColor="#FF007F" />
            <stop offset="100%" stopColor="#FFD166" />
          </linearGradient>
        </defs>
        <rect width={width} height={height} fill="url(#w2sky)" />
        <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill="#140826" />
        {[0.08, 0.25, 0.52, 0.74, 0.88].map((px, idx) => (
          <rect
            key={idx}
            x={width * px}
            y={height * (0.28 + (idx % 3) * 0.08)}
            width={width * 0.14}
            height={height * 0.52}
            fill="#24124D"
            stroke="#00F5D4"
            strokeWidth={3}
          />
        ))}
      </svg>
    );
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id="albaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CARBONYX_PALETTE.skyZenithMist.hex} />
          <stop offset="55%" stopColor={CARBONYX_PALETTE.skyMidAtmosphere.hex} />
          <stop offset="100%" stopColor={CARBONYX_PALETTE.skyHorizonCarbonHaze.hex} />
        </linearGradient>
      </defs>

      <rect width={width} height={height} fill="url(#albaSky)" />

      {/* Great Charcoal Aqueducts */}
      {[0.65, 0.75, 0.85].map((scale, i) => (
        <path
          key={i}
          d={`M ${width * (0.5 - 0.52 * scale)} ${height * 0.78} A ${width * 0.52 * scale} ${height * 0.34 * scale} 0 0 1 ${width * (0.5 + 0.52 * scale)} ${height * 0.78}`}
          fill="none"
          stroke={CARBONYX_PALETTE.buildingsMidSlateFacades.hex}
          strokeWidth={6}
          opacity={0.62}
        />
      ))}

      {/* The 2km Nib-Spire */}
      <g transform={`translate(${width * 0.5}, ${height * 0.52}) rotate(${nibSpireTiltDeg}) translate(${-width * 0.5}, ${-height * 0.52})`}>
        <polygon
          points={`${width * 0.42},${height * 0.06} ${width * 0.58},${height * 0.06} ${width * 0.5},${height * 0.56}`}
          fill={CARBONYX_PALETTE.buildingsPrimaryCharcoal.hex}
          stroke={CARBONYX_PALETTE.skyZenithMist.hex}
          strokeWidth={2}
        />
        {nibSpirePowered && (
          <path
            d={`M ${width * 0.5} ${height * 0.56} L ${width * 0.485} ${height * 0.61} L ${width * 0.515} ${height * 0.65} L ${width * 0.5} ${height * 0.7}`}
            stroke={CARBONYX_PALETTE.techRimElectrostaticIce.hex}
            strokeWidth={4}
            fill="none"
          />
        )}
      </g>

      {/* Kohl-Spire Brutalist Monoliths + Cantilevered Slate-Cubes + Dust-Vanes */}
      {[
        { x: 0.02, w: 0.16, h: 0.52 },
        { x: 0.19, w: 0.14, h: 0.44 },
        { x: 0.67, w: 0.15, h: 0.46 },
        { x: 0.83, w: 0.16, h: 0.56 },
      ].map((b, idx) => {
        const topY = height * (0.78 - b.h);
        const cx = width * (b.x + b.w * 0.5);
        return (
          <g key={idx}>
            <rect
              x={width * b.x}
              y={topY}
              width={width * b.w}
              height={height * b.h}
              fill={CARBONYX_PALETTE.buildingsPrimaryCharcoal.hex}
              stroke={CARBONYX_PALETTE.skyZenithMist.hex}
              strokeWidth={2}
            />
            {/* Cantilevered Slate-Cube + Friction-Lantern window */}
            <rect
              x={width * (b.x + (idx % 2 === 0 ? b.w * 0.55 : -0.05))}
              y={topY + height * 0.12}
              width={width * 0.11}
              height={height * 0.06}
              fill={CARBONYX_PALETTE.buildingsMidSlateFacades.hex}
              stroke={CARBONYX_PALETTE.skyZenithMist.hex}
              strokeWidth={1.8}
            />
            <rect
              x={width * (b.x + (idx % 2 === 0 ? b.w * 0.7 : -0.02))}
              y={topY + height * 0.135}
              width={width * 0.04}
              height={height * 0.025}
              fill="#F4F5F7"
              opacity={0.85}
            />
            {/* Spinning Rooftop Dust-Vane */}
            <line x1={cx} y1={topY} x2={cx} y2={topY - 26} stroke="#F4F5F7" strokeWidth={2} />
            <g transform={`translate(${cx}, ${topY - 26}) rotate(${vaneAngle + idx * 45})`}>
              <line x1="-18" y1="0" x2="18" y2="0" stroke="#7CF3FF" strokeWidth={2.5} />
              <line x1="0" y1="-18" x2="0" y2="18" stroke="#F4F5F7" strokeWidth={2} />
            </g>
          </g>
        );
      })}

      {/* Wind-Harp Bridges & Tension-Ribbons */}
      <line x1={0} y1={height * 0.66} x2={width} y2={height * 0.62} stroke={CARBONYX_PALETTE.roadsTensionRibbons.hex} strokeWidth={8} />
      <line x1={0} y1={height * 0.72} x2={width} y2={height * 0.74} stroke={CARBONYX_PALETTE.roadsTensionRibbons.hex} strokeWidth={6} />

      {/* Basalt Carbon Floor */}
      <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill={CARBONYX_PALETTE.groundBasaltCarbonFloor.hex} />
      <line x1={0} y1={height * 0.78} x2={width} y2={height * 0.78} stroke={CARBONYX_PALETTE.skyZenithMist.hex} strokeWidth={2.5} />

      {/* Diagonal Soot-Squalls */}
      {sootIntensity > 0 &&
        Array.from({ length: 18 }).map((_, i) => {
          const sx = ((i * 137 + frame * 26) % (width + 200)) - 100;
          const sy = ((i * 211 + frame * 18) % (height + 200)) - 100;
          return (
            <line
              key={i}
              x1={sx}
              y1={sy}
              x2={sx - 75}
              y2={sy + 110}
              stroke="#1C1E22"
              strokeWidth={1.6}
              opacity={0.22 * sootIntensity}
            />
          );
        })}

      {riftProgress > 0 && (
        <ellipse
          cx={width * 0.5}
          cy={height * 0.16}
          rx={width * 0.38 * riftProgress}
          ry={height * 0.09 * riftProgress}
          fill="#000000"
          stroke="#FF003C"
          strokeWidth={7}
        />
      )}

      {whiteOutWave > 0 && (
        <rect width={width} height={height} fill="#FFFFFF" opacity={Math.min(0.88, whiteOutWave)} />
      )}
    </svg>
  );
};
