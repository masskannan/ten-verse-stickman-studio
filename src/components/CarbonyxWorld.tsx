import React from 'react';
import { useCurrentFrame } from 'remotion';

interface CarbonyxWorldProps {
  width: number;
  height: number;
  mode?: 'voidStreet' | 'voidSkyDebris' | 'warpTunnel' | 'carbonyx' | 'holeVortex' | 'world02';
  voidScale?: number;
  lightningFlash?: boolean;
  quakeCrack?: boolean;
  sootIntensity?: number;
  riftProgress?: number;
  nibSpireTiltDeg?: number;
  nibSpirePowered?: boolean;
  warmInterior?: boolean;
}

export const CarbonyxWorld: React.FC<CarbonyxWorldProps> = ({
  width,
  height,
  mode = 'voidStreet',
  voidScale,
  lightningFlash = false,
  quakeCrack = false,
  sootIntensity = 1,
  riftProgress,
}) => {
  const frame = useCurrentFrame();
  const activeVoidScale = voidScale ?? (riftProgress && riftProgress > 0 ? riftProgress : 1);

  // PLATE 3: HIGH-SPEED SEAMLESS LOOP WARP TUNNEL
  if (mode === 'warpTunnel' || mode === 'holeVortex') {
    const colors = ['#FF003C', '#7CF3FF', '#FFD700', '#00FF9C', '#FF33CC'];
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="warpBg" cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="38%" stopColor="#260418" />
            <stop offset="76%" stopColor="#FF003C" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#090B10" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#warpBg)" />
        {Array.from({ length: 20 }).map((_, i) => {
          const r = 820 - ((frame * 34 + i * 42) % 800);
          return (
            <ellipse
              key={i}
              cx={width * 0.5}
              cy={height * 0.46}
              rx={r * 0.92}
              ry={r * 0.55}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth={i % 3 === 0 ? 5 : 2.5}
              opacity={0.65}
            />
          );
        })}
        {Array.from({ length: 28 }).map((_, i) => {
          const ang = (i / 28) * Math.PI * 2;
          const r0 = 90 + ((frame * 24 + i * 31) % 240);
          const r1 = r0 + 260;
          return (
            <line
              key={i}
              x1={width * 0.5 + Math.cos(ang) * r0}
              y1={height * 0.46 + Math.sin(ang) * r0}
              x2={width * 0.5 + Math.cos(ang) * r1}
              y2={height * 0.46 + Math.sin(ang) * r1}
              stroke={i % 2 === 0 ? '#7CF3FF' : '#FF003C'}
              strokeWidth={3}
              opacity={0.72}
            />
          );
        })}
      </svg>
    );
  }

  // PLATE 2: MID-AIR VOID SKY & FLYING DEBRIS
  if (mode === 'voidSkyDebris') {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="skyDebris" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lightningFlash ? '#FFFFFF' : '#09070D'} />
            <stop offset="45%" stopColor={lightningFlash ? '#FFD6E0' : '#260814'} />
            <stop offset="100%" stopColor="#1B1E24" />
          </linearGradient>
        </defs>
        <rect width={width} height={height} fill="url(#skyDebris)" />

        <g transform={`translate(${width * 0.5}, ${height * 0.14}) scale(${1.25 * activeVoidScale})`}>
          <polygon
            points={`0,${-height * 0.1} ${width * 0.28},${-height * 0.05} ${width * 0.48},0 ${width * 0.3},${height * 0.07} 0,${height * 0.12} ${-width * 0.3},${height * 0.06} ${-width * 0.48},-4 ${-width * 0.25},${-height * 0.06}`}
            fill="#000000"
            stroke="#FF003C"
            strokeWidth={9}
          />
          <ellipse cx="0" cy="0" rx={width * 0.28} ry={height * 0.05} fill="none" stroke="#7CF3FF" strokeWidth={3} opacity={0.68} />
        </g>

        {Array.from({ length: 28 }).map((_, i) => {
          const lx = (i * 43 + 20) % width;
          const ly = height - ((frame * 28 + i * 79) % (height + 160));
          return (
            <line
              key={i}
              x1={lx}
              y1={ly}
              x2={lx + (width * 0.5 - lx) * 0.12}
              y2={ly - 120}
              stroke={i % 4 === 0 ? '#FF003C' : '#E5E8EC'}
              strokeWidth={2}
              opacity={0.36}
            />
          );
        })}

        {Array.from({ length: 16 }).map((_, i) => {
          const rx = width * (0.08 + ((i * 23) % 84) / 100);
          const ry = height - ((frame * (8 + (i % 6)) + i * 95) % (height * 0.95));
          const sz = 14 + (i % 4) * 9;
          return (
            <polygon
              key={i}
              points={`${rx},${ry} ${rx + sz},${ry - sz * 0.5} ${rx + sz * 0.6},${ry + sz * 0.8} ${rx - sz * 0.4},${ry + sz * 0.5}`}
              fill="#111315"
              stroke={i % 3 === 0 ? '#FF003C' : '#9AA1AC'}
              strokeWidth={2}
            />
          );
        })}

        {lightningFlash && (
          <path
            d={`M ${width * 0.5} ${height * 0.16} L ${width * 0.36} ${height * 0.38} L ${width * 0.46} ${height * 0.42} L ${width * 0.28} ${height * 0.72}`}
            stroke="#FF003C"
            strokeWidth={9}
            fill="none"
          />
        )}
      </svg>
    );
  }

  // PLATE 1: 3-LAYER CARBONYX VOID STREET + BACKWARD SUNDIAL CLOCK + LEFT SAFE-ZONE BUNKER
  const floorY = height * 0.78;
  const clockAngle = -(frame * 12) % 360;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lightningFlash ? '#FFFFFF' : '#18141E'} />
          <stop offset="35%" stopColor={lightningFlash ? '#FFD6E0' : '#3A232D'} />
          <stop offset="72%" stopColor="#9FA6B2" />
          <stop offset="100%" stopColor="#D8DCE2" />
        </linearGradient>
        <radialGradient id="voidAura" cx="50%" cy="16%" r="48%">
          <stop offset="0%" stopColor="#FF003C" stopOpacity="0.68" />
          <stop offset="55%" stopColor="#FF003C" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={width} height={height} fill="url(#cSky)" />
      <rect width={width} height={height} fill="url(#voidAura)" />

      {/* Layer 1: Distant Crater Cliffs & Spires */}
      <polygon
        points={`0,${floorY} 0,${height * 0.42} ${width * 0.14},${height * 0.34} ${width * 0.28},${height * 0.52} ${width * 0.46},${height * 0.28} ${width * 0.54},${height * 0.28} ${width * 0.72},${height * 0.50} ${width * 0.88},${height * 0.32} ${width},${height * 0.44} ${width},${floorY}`}
        fill="#5A616E"
        opacity={0.48}
      />

      {/* Layer 2: Brutalist Slanted Monoliths */}
      {[
        { x: 0.0, w: 0.16, h: 0.54, slant: 0.05 },
        { x: 0.17, w: 0.13, h: 0.40, slant: -0.03 },
        { x: 0.70, w: 0.13, h: 0.42, slant: 0.03 },
        { x: 0.84, w: 0.16, h: 0.56, slant: -0.05 },
      ].map((b, i) => {
        const topY = floorY - height * b.h;
        return (
          <g key={i}>
            <polygon
              points={`${width * b.x},${floorY} ${width * b.x},${topY} ${width * (b.x + b.w)},${topY + height * b.slant} ${width * (b.x + b.w)},${floorY}`}
              fill="#181A1F"
              stroke="#D8DCE2"
              strokeWidth={2}
            />
            <line
              x1={width * (b.x + b.w * 0.5)}
              y1={topY + height * 0.05}
              x2={width * (b.x + b.w * 0.5)}
              y2={floorY - height * 0.04}
              stroke="#7CF3FF"
              strokeWidth={2}
              opacity={0.45}
            />
          </g>
        );
      })}

      {/* Overhead Shattered-Glass Void Rift (OPEN AT FRAME 0 FOR TRUE LOOP) */}
      <g transform={`translate(${width * 0.5}, ${height * 0.16}) scale(${activeVoidScale})`}>
        <polygon
          points={`0,${-height * 0.085} ${width * 0.22},${-height * 0.045} ${width * 0.42},0 ${width * 0.24},${height * 0.055} 0,${height * 0.095} ${-width * 0.25},${height * 0.05} ${-width * 0.42},-4 ${-width * 0.21},${-height * 0.055}`}
          fill="#000000"
          stroke="#FF003C"
          strokeWidth={8}
        />
        <ellipse
          cx="0"
          cy="0"
          rx={width * (0.26 + Math.sin(frame * 0.25) * 0.02)}
          ry={height * 0.04}
          fill="none"
          stroke="#7CF3FF"
          strokeWidth={2.5}
          opacity={0.65}
        />
      </g>

      {/* Reverse-Gravity Debris Pulled into the Void */}
      {Array.from({ length: 14 }).map((_, i) => {
        const dx = width * (0.2 + ((i * 19) % 60) / 100);
        const dy = floorY - ((frame * (4 + (i % 4)) + i * 52) % (floorY - height * 0.18));
        return (
          <polygon
            key={i}
            points={`${dx},${dy} ${dx + 12},${dy - 7} ${dx + 6},${dy + 10}`}
            fill="#14161A"
            stroke={i % 3 === 0 ? '#FF003C' : '#E5E8EC'}
            strokeWidth={1.6}
          />
        );
      })}

      {/* Perspective Carbon Street + Backward-Spinning Sundial Plaza Clock */}
      <rect x={0} y={floorY} width={width} height={height - floorY} fill="#111315" />
      <polygon
        points={`${width * 0.36},${floorY} ${width * 0.64},${floorY} ${width * 0.92},${height} ${width * 0.08},${height}`}
        fill="#1B1E24"
        stroke="#464C58"
        strokeWidth={2}
      />
      <line x1={0} y1={floorY} x2={width} y2={floorY} stroke="#E5E8EC" strokeWidth={3} />
      <ellipse cx={width * 0.5} cy={height * 0.87} rx={width * 0.26} ry={height * 0.032} fill="none" stroke="#F4F5F7" strokeWidth={2} opacity={0.3} />
      <g transform={`translate(${width * 0.5}, ${height * 0.87}) rotate(${clockAngle})`}>
        <line x1={0} y1={0} x2={width * 0.2} y2={0} stroke="#FF003C" strokeWidth={3} opacity={0.65} />
      </g>

      {/* Left-Side Concrete Safe-Zone Bunker Wall */}
      <g>
        <polygon
          points={`0,${floorY - height * 0.12} ${width * 0.22},${floorY - height * 0.09} ${width * 0.24},${floorY + 12} 0,${floorY + 12}`}
          fill="#22262E"
          stroke="#7CF3FF"
          strokeWidth={2.5}
        />
        <line x1={width * 0.03} y1={floorY - height * 0.06} x2={width * 0.19} y2={floorY - height * 0.04} stroke="#7CF3FF" strokeWidth={3} opacity={0.75} />
      </g>

      {quakeCrack && (
        <path
          d={`M ${width * 0.44} ${floorY} L ${width * 0.50} ${floorY + 34} L ${width * 0.46} ${floorY + 72} L ${width * 0.56} ${height}`}
          stroke="#FF003C"
          strokeWidth={5}
          fill="none"
        />
      )}

      {sootIntensity > 0 &&
        Array.from({ length: 32 }).map((_, i) => {
          const sx = ((i * 97 + frame * 28) % (width + 200)) - 100;
          const sy = ((i * 151 + frame * 18) % (height + 200)) - 100;
          return <line key={i} x1={sx} y1={sy} x2={sx - 70} y2={sy + 105} stroke="#111315" strokeWidth={1.6} opacity={0.2 * sootIntensity} />;
        })}
    </svg>
  );
};
