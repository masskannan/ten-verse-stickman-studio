import React from 'react';
import { AbsoluteFill } from 'remotion';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { colors } = carbonyxTheme;

export const SvgCinemaDefs: React.FC = () => (
  <defs>
    <filter id="glowCyan" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="glowAmber" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="7" result="blur" />
      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="cloudBlur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="24" />
    </filter>
    <radialGradient id="lampSoftCone" cx="50%" cy="0%" r="100%">
      <stop offset="0%" stopColor={colors.amber} stopOpacity="0.34" />
      <stop offset="65%" stopColor={colors.amber} stopOpacity="0.08" />
      <stop offset="100%" stopColor={colors.amber} stopOpacity="0" />
    </radialGradient>
    <linearGradient id="horizonHaze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={colors.steelBlue} stopOpacity="0" />
      <stop offset="100%" stopColor={colors.steelBlue} stopOpacity="0.32" />
    </linearGradient>
  </defs>
);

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

export const LivingCarbonyxStreet: React.FC<{
  floatX: number; floatY: number; frame: number; width: number; height: number; scrollY?: number;
}> = ({ floatX, floatY, frame, width, height, scrollY = 0 }) => {
  const steamOffset = (frame * 1.4) % 140;
  const sway = Math.sin(frame * 0.05) * 6;
  const lampFlicker = 0.8 + 0.2 * Math.abs(Math.sin(frame * 0.43));
  const sy = scrollY % 1800;

  return (
    <g>
      <SvgCinemaDefs />
      {/* Asymmetric Skyline + Overhead Power Cables + Hanging Vines */}
      <g transform={`translate(${floatX * 0.4}, ${floatY * 0.4 + sy})`}>
        <polygon points="0,120 340,420 340,1460 0,1600" fill={colors.towerDark} />
        <polygon points="1080,100 740,420 740,1460 1080,1600" fill={colors.slateTeal} />
        <rect x={355} y={420} width={165} height={1040} fill="#111A2E" />
        <rect x={540} y={280} width={185} height={1180} fill="#162238" />
        {/* Rooftop Antennas */}
        <line x1={435} y1={420} x2={435} y2={340} stroke="#475569" strokeWidth={4} />
        <circle cx={435} cy={340} r={4} fill={colors.threatRed} opacity={frame % 30 < 15 ? 0.9 : 0.2} />
        {/* Overhead Power Cables */}
        <path d="M 180 580 Q 450 640 760 540" fill="none" stroke="#0F172A" strokeWidth={3} opacity={0.75} />
        <path d="M 180 610 Q 450 680 760 570" fill="none" stroke="#0F172A" strokeWidth={2.5} opacity={0.65} />
        {/* Perspective-Aligned DIM-01 Neon Sign */}
        <g transform="translate(382, 540) skewY(-4)">
          <rect x={0} y={0} width={116} height={34} rx={5} fill={colors.bg} stroke={colors.heroCyan} strokeWidth={2.2} filter="url(#glowCyan)" />
          <text x={58} y={23} textAnchor="middle" fill={colors.heroCyan} fontSize={18} fontFamily="monospace">DIM-01</text>
        </g>
        {Array.from({ length: 6 }).map((_, r) => (
          <g key={r}>
            <rect x={390} y={620 + r * 115} width={34} height={44} rx={3} fill={r % 2 === 0 ? colors.amber : '#334155'} opacity={r % 2 === 0 ? 0.42 : 0.22} />
            <rect x={575} y={360 + r * 125} width={38} height={48} rx={3} fill={r % 3 === 0 ? colors.amber : '#334155'} opacity={r % 3 === 0 ? 0.38 : 0.22} />
          </g>
        ))}
        {/* Organic Hanging Creepers */}
        <path d={`M 360 420 Q ${405 + sway} 495 395 570`} fill="none" stroke={colors.emerald} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        <circle cx={395} cy={570} r={5} fill={colors.emerald} />
        <path d={`M 545 280 Q ${580 - sway} 375 568 465`} fill="none" stroke={colors.emerald} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        <circle cx={568} cy={465} r={5} fill={colors.emerald} />
        {/* Horizon Depth Fog */}
        <rect x={0} y={1080} width={width} height={380} fill="url(#horizonHaze)" />
      </g>

      {/* Branched Sidewalk Trees (only when grounded) */}
      {scrollY === 0 && (
        <>
          <g>
            <path d="M 110 1480 L 116 1255 M 114 1330 L 82 1275 M 115 1300 L 146 1245" stroke="#1E293B" strokeWidth={12} strokeLinecap="round" />
            <circle cx={116 + sway} cy={1210} r={46} fill={colors.emerald} opacity={0.45} />
            <circle cx={82 + sway * 0.7} cy={1245} r={34} fill="#047857" opacity={0.55} />
            <circle cx={146 + sway * 0.8} cy={1228} r={32} fill="#059669" opacity={0.5} />
            <path d="M 965 1480 L 958 1265 M 960 1335 L 928 1280" stroke="#1E293B" strokeWidth={11} strokeLinecap="round" />
            <circle cx={958 - sway} cy={1220} r={44} fill={colors.emerald} opacity={0.42} />
            <circle cx={928 - sway * 0.7} cy={1255} r={30} fill="#047857" opacity={0.52} />
          </g>

          {/* Streetlamp with Pedestal + Soft Radial Cone + Anamorphic Streak */}
          <g>
            <rect x={198} y={1460} width={24} height={22} rx={3} fill="#1E293B" />
            <line x1={210} y1={1462} x2={210} y2={1060} stroke="#334155" strokeWidth={11} />
            <line x1={210} y1={1060} x2={285} y2={1060} stroke="#334155" strokeWidth={8} />
            <polygon points="285,1072 130,1520 440,1520" fill="url(#lampSoftCone)" opacity={lampFlicker} />
            <circle cx={285} cy={1070} r={14} fill={colors.amber} opacity={lampFlicker} filter="url(#glowAmber)" />
            <line x1={210} y1={1070} x2={360} y2={1070} stroke={colors.amber} strokeWidth={2.5} opacity={0.38 * lampFlicker} />
          </g>

          {/* Sidewalk Curb + Wet Asphalt + Puddle Mirror Reflection */}
          <rect x={0} y={1460} width={width} height={24} fill="#1E293B" />
          <rect x={0} y={1484} width={width} height={height - 1484} fill={colors.asphalt} />
          {[-220, -110, 0, 110, 220].map((dx, i) => (
            <polygon key={i} points={`${520 + dx * 0.5},1500 ${560 + dx * 0.5},1500 ${575 + dx},1660 ${505 + dx},1660`} fill="#334155" opacity={0.32} />
          ))}
          <ellipse cx={540} cy={1620} rx={360} ry={48} fill="#0F172A" stroke="#334155" strokeWidth={2} opacity={0.8} />
          {/* Reflected Streetlamp & DIM-01 Glow inside Puddle */}
          <ellipse cx={300} cy={1618} rx={48} ry={12} fill={colors.amber} opacity={0.18 * lampFlicker} />
          <ellipse cx={450} cy={1626} rx={52} ry={9} fill={colors.heroCyan} opacity={0.14} />

          {/* Multi-puff Steam Vent */}
          {[0, 1, 2].map((p) => {
            const sOff = (steamOffset + p * 45) % 140;
            return <circle key={p} cx={190 + p * 6} cy={1470 - sOff} r={18 + sOff * 0.2} fill="#94A3B8" opacity={Math.max(0, 0.14 - sOff * 0.001)} />;
          })}
        </>
      )}

      {/* Rain + Ground Splash V-Marks */}
      <g opacity={0.32}>
        {Array.from({ length: 30 }).map((_, i) => {
          const rx = (i * 39 + frame * 5) % width;
          const ry = (i * 93 + frame * 36) % height;
          return (
            <g key={i}>
              <line x1={rx} y1={ry} x2={rx - 10} y2={ry + 44} stroke="#94A3B8" strokeWidth={1.8} strokeLinecap="round" />
              {scrollY === 0 && ry > 1475 && ry < 1560 && (
                <path d={`M ${rx - 8} ${ry + 38} L ${rx} ${ry + 44} L ${rx + 8} ${ry + 38}`} fill="none" stroke="#94A3B8" strokeWidth={1.5} opacity={0.45} />
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};

export const CinemaOverlays: React.FC<{ frame: number; rgbSplit?: boolean }> = ({ frame, rgbSplit = false }) => {
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`;
  return (
    <>
      {rgbSplit && (
        <AbsoluteFill style={{ pointerEvents: 'none', boxShadow: 'inset 8px 0 0 rgba(255,0,60,0.35), inset -8px 0 0 rgba(0,245,212,0.35)' }} />
      )}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <AbsoluteFill style={{ backgroundColor: colors.steelBlue, mixBlendMode: 'soft-light', opacity: 0.2 }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.12), transparent 24%, transparent 74%, rgba(0,0,0,0.3))' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: 'none', backgroundImage: noise, backgroundSize: '220px', backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity: 0.075, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.36) 100%)' }} />
    </>
  );
};
