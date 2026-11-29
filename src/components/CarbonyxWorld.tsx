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
  mode?: 'carbonyx' | 'holeVortex';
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

  if (mode === 'holeVortex') {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="holeGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="45%" stopColor="#260318" />
            <stop offset="78%" stopColor="#FF003C" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#111315" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#holeGrad)" />
        {Array.from({ length: 12 }).map((_, i) => {
          const r = 680 - ((frame * 24 + i * 55) % 660);
          return (
            <ellipse
              key={i}
              cx={width * 0.5}
              cy={height * 0.34}
              rx={r * 0.85}
              ry={r * 0.35}
              fill="none"
              stroke={i % 2 === 0 ? '#FF003C' : '#7CF3FF'}
              strokeWidth={4}
              opacity={0.55}
            />
          );
        })}
      </svg>
    );
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id="albaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lightningFlash ? '#FFFFFF' : warmInterior ? '#F6EFE2' : CARBONYX_PALETTE.skyZenithMist.hex} />
          <stop offset="55%" stopColor={lightningFlash ? '#BCEFFF' : warmInterior ? '#E5DDD0' : CARBONYX_PALETTE.skyMidAtmosphere.hex} />
          <stop offset="100%" stopColor={CARBONYX_PALETTE.skyHorizonCarbonHaze.hex} />
        </linearGradient>
        <radialGradient id="lanternGlow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFF4D6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={width} height={height} fill="url(#albaSky)" />
      {warmInterior && <rect width={width} height={height} fill="url(#lanternGlow)" />}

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

      {/* Monoliths + Cantilevered Slate-Cubes + Dust-Vanes */}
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
              fill={warmInterior ? '#FFE8B3' : '#F4F5F7'}
              opacity={0.9}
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

      {/* Tension-Ribbons */}
      {riftProgress < 0.8 && <line x1={0} y1={height * 0.66} x2={width} y2={height * 0.62} stroke={CARBONYX_PALETTE.roadsTensionRibbons.hex} strokeWidth={8} />}

      {/* Basalt Carbon Floor + Quake Cracks */}
      <rect x={0} y={height * 0.78} width={width} height={height * 0.22} fill={CARBONYX_PALETTE.groundBasaltCarbonFloor.hex} />
      <line x1={0} y1={height * 0.78} x2={width} y2={height * 0.78} stroke={CARBONYX_PALETTE.skyZenithMist.hex} strokeWidth={2.5} />
      {quakeCrack && (
        <path
          d={`M ${width * 0.42} ${height * 0.78} L ${width * 0.48} ${height * 0.85} L ${width * 0.44} ${height * 0.92} L ${width * 0.54} ${height}`}
          stroke="#FF003C"
          strokeWidth={5}
          fill="none"
        />
      )}

      {/* Soot-Squalls */}
      {sootIntensity > 0 &&
        Array.from({ length: 18 }).map((_, i) => {
          const sx = ((i * 137 + frame * 26) % (width + 200)) - 100;
          const sy = ((i * 211 + frame * 18) % (height + 200)) - 100;
          return <line key={i} x1={sx} y1={sy} x2={sx - 75} y2={sy + 110} stroke="#1C1E22" strokeWidth={1.6} opacity={0.22 * sootIntensity} />;
        })}

      {/* VOID-00 Rift Hole */}
      {riftProgress > 0 && (
        <ellipse
          cx={width * 0.5}
          cy={height * 0.16}
          rx={width * 0.4 * riftProgress}
          ry={height * 0.1 * riftProgress}
          fill="#000000"
          stroke="#FF003C"
          strokeWidth={8}
        />
      )}
    </svg>
  );
};
