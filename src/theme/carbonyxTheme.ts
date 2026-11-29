import { Easing } from 'remotion';

export const carbonyxTheme = {
  colors: {
    bg: '#0D1321',
    steelBlue: '#415A77',
    slateTeal: '#1B263B',
    towerDark: '#14213D',
    emerald: '#06D6A0',
    amber: '#FFB703',
    heroCyan: '#00F5D4',
    threatRed: '#FF003C',
    ink: '#07090F',
    civilian: '#94A3B8',
    asphalt: '#090D16',
    slateLine: '#334155',
    glow: 'rgba(0, 245, 212, 0.45)',
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
