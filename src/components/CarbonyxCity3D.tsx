import React from 'react';
import { AbsoluteFill } from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { colors } = carbonyxTheme;

export const BgMesh: React.FC<{ frame: number }> = ({ frame }) => {
  const d1 = Math.sin(frame / 55) * 50;
  const d2 = Math.cos(frame / 70) * 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${colors.steelBlue} 0%, ${colors.slateTeal} 55%, ${colors.bg} 100%)` }}>
      <div style={{ position: 'absolute', width: 1100, height: 1100, borderRadius: '50%', top: -420, left: -280 + d1, filter: 'blur(60px)', background: `radial-gradient(circle, ${colors.steelBlue}55, transparent 65%)` }} />
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', bottom: -380, right: -240 - d2, filter: 'blur(75px)', background: `radial-gradient(circle, ${colors.heroCyan}20, transparent 65%)` }} />
    </AbsoluteFill>
  );
};

export const LivingCarbonyxStreet: React.FC<{ floatX: number; floatY: number; frame: number; width: number; height: number }> = ({
  floatX,
  floatY,
  frame,
  width,
  height,
}) => {
  const steamOffset = (frame * 1.4) % 140;
  const trafficX = (frame * 14) % 1200;
  return (
    <g>
      <g transform={`translate(${floatX * 0.4}, ${floatY * 0.4})`}>
        <polygon points="0,120 340,420 340,1480 0,1620" fill={colors.towerDark} />
        <polygon points="1080,100 740,420 740,1480 1080,1620" fill={colors.slateTeal} />
        <rect x={360} y={380} width={160} height={1100} fill="#111A2E" />
        <rect x={540} y={320} width={180} height={1160} fill="#162238" />
        {/* Neon Signage */}
        <rect x={380} y={540} width={120} height={36} rx={6} fill={colors.bg} stroke={colors.heroCyan} strokeWidth={2.5} opacity={0.7} />
        <text x={440} y={565} textAnchor="middle" fill={colors.heroCyan} fontSize={18} fontFamily="monospace" opacity={0.85}>DIM-01</text>
        {Array.from({ length: 7 }).map((_, r) => (
          <g key={r}>
            <rect x={390} y={620 + r * 115} width={34} height={44} rx={3} fill={r % 2 === 0 ? colors.amber : '#334155'} opacity={0.35} />
            <rect x={575} y={390 + r * 125} width={38} height={48} rx={3} fill={r % 3 === 0 ? colors.amber : '#334155'} opacity={0.32} />
          </g>
        ))}
        {/* Neon-Emerald Rooftop Vines */}
        <path d="M 360 380 Q 410 345 455 385 Q 490 355 520 380" fill="none" stroke={colors.emerald} strokeWidth={10} strokeLinecap="round" />
        <path d="M 540 320 Q 600 280 650 325 Q 690 295 720 320" fill="none" stroke={colors.emerald} strokeWidth={10} strokeLinecap="round" />
      </g>
      {/* Distant Highway Traffic Streaks */}
      <line x1={trafficX - 180} y1={1420} x2={trafficX - 80} y2={1420} stroke={colors.amber} strokeWidth={4} opacity={0.45} />
      <line x1={1200 - trafficX} y1={1440} x2={1280 - trafficX} y2={1440} stroke={colors.threatRed} strokeWidth={4} opacity={0.38} />
      {/* Wet Asphalt + Puddle Mirror */}
      <rect x={0} y={1480} width={width} height={height - 1480} fill={colors.asphalt} />
      <ellipse cx={540} cy={1620} rx={340} ry={45} fill="#1E293B" opacity={0.55} />
      {/* Rising Alley Steam Vent */}
      <circle cx={190} cy={1470 - steamOffset} r={26 + steamOffset * 0.2} fill="#94A3B8" opacity={Math.max(0, 0.14 - steamOffset * 0.001)} />
      {/* Rain */}
      <g opacity={0.28}>
        {Array.from({ length: 30 }).map((_, i) => {
          const rx = (i * 39 + frame * 5) % width;
          const ry = (i * 93 + frame * 36) % height;
          return <line key={i} x1={rx} y1={ry} x2={rx - 10} y2={ry + 46} stroke="#94A3B8" strokeWidth={2} strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
};

export const CinemaOverlays: React.FC<{ frame: number }> = ({ frame }) => {
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <AbsoluteFill style={{ backgroundColor: colors.steelBlue, mixBlendMode: 'soft-light', opacity: 0.22 }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.14), transparent 24%, transparent 72%, rgba(0,0,0,0.34))' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: 'none', backgroundImage: noise, backgroundSize: '220px', backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity: 0.055, mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.44) 100%)' }} />
    </>
  );
};
