import React from 'react';
import { carbonyxTheme } from '../theme/carbonyxTheme';
import { Pose } from '../lore/continuity_lock';

const { colors } = carbonyxTheme;
const degToRad = (d: number) => (d * Math.PI) / 180;
const limbEnd = (x: number, y: number, len: number, angleDeg: number) => ({
  x: x + Math.sin(degToRad(angleDeg)) * len,
  y: y + Math.cos(degToRad(angleDeg)) * len,
});

const TaperedBone: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  w1: number; w2: number; color: string; rimColor?: string;
}> = ({ x1, y1, x2, y2, w1, w2, color, rimColor }) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts = `${x1 + nx * w1},${y1 + ny * w1} ${x2 + nx * w2},${y2 + ny * w2} ${x2 - nx * w2},${y2 - ny * w2} ${x1 - nx * w1},${y1 - ny * w1}`;
  return (
    <g>
      {rimColor && (
        <line x1={x1 - nx * 1.5} y1={y1 - ny * 1.5} x2={x2 - nx * 1.5} y2={y2 - ny * 1.5} stroke={rimColor} strokeWidth={w1 * 1.1} strokeLinecap="round" opacity={0.38} />
      )}
      <polygon points={pts} fill={color} />
      <circle cx={x1} cy={y1} r={w1} fill={color} />
      <circle cx={x2} cy={y2} r={w2} fill={color} />
    </g>
  );
};

export const StickmanCinemaRig: React.FC<{
  x: number;
  y: number;
  scale?: number;
  squashX?: number;
  squashY?: number;
  color?: string;
  rimColor?: string;
  eyeColor?: string;
  eyeDir?: 'center' | 'right' | 'left' | 'up';
  angryBrows?: boolean;
  isThreat?: boolean;
  isCivilian?: boolean;
  pose: Pose;
  scarf?: boolean;
  scarfWhip?: number;
  scarfAngleDeg?: number;
  holdingEmber?: boolean;
  tremble?: number;
  opacity?: number;
  frame: number;
}> = ({
  x,
  y,
  scale = 1,
  squashX = 1,
  squashY = 1,
  color = colors.ink,
  rimColor,
  eyeColor = 'transparent',
  eyeDir = 'center',
  angryBrows = false,
  isThreat = false,
  isCivilian = false,
  pose,
  scarf = false,
  scarfWhip = 0,
  scarfAngleDeg = 180,
  holdingEmber = false,
  tremble = 0,
  opacity = 1,
  frame,
}) => {
  const jitter = tremble > 0 ? Math.sin(frame * 2.1) * tremble : 0;
  const breath = Math.sin(frame * 0.08) * 1.2;
  const hip = { x: 0, y: pose.hipY };
  const shoulder = limbEnd(hip.x, hip.y, -66 + breath, pose.torsoLean);
  const neck = limbEnd(shoulder.x, shoulder.y, -9, pose.torsoLean * 0.7);
  const head = limbEnd(neck.x, neck.y, -19, pose.torsoLean * 0.5);

  const lElbow = limbEnd(shoulder.x, shoulder.y, 37, pose.lShoulder);
  const lHand = limbEnd(lElbow.x, lElbow.y, 35, pose.lShoulder + pose.lElbow);
  const rElbow = limbEnd(shoulder.x, shoulder.y, 37, pose.rShoulder);
  const rHand = limbEnd(rElbow.x, rElbow.y, 35, pose.rShoulder + pose.rElbow);

  const lKnee = limbEnd(hip.x, hip.y, 44, pose.lHip);
  const lFoot = limbEnd(lKnee.x, lKnee.y, 44, pose.lHip + pose.lKnee);
  const rKnee = limbEnd(hip.x, hip.y, 44, pose.rHip);
  const rFoot = limbEnd(rKnee.x, rKnee.y, 44, pose.rHip + pose.rKnee);

  // Gravity & velocity-driven scarf
  const rad = degToRad(scarfAngleDeg);
  const sLen = 78 + scarfWhip * 175;
  const w1 = Math.sin(frame * 0.25) * (5 + scarfWhip * 12);
  const w2 = Math.cos(frame * 0.21) * (8 + scarfWhip * 16);
  const sx = shoulder.x;
  const sy = shoulder.y + 3;
  const ex = sx + Math.cos(rad) * sLen;
  const ey = sy + Math.sin(rad) * sLen;
  const cx1 = sx + Math.cos(rad) * sLen * 0.35 + w1;
  const cy1 = sy + Math.sin(rad) * sLen * 0.35 + w2;
  const cx2 = sx + Math.cos(rad) * sLen * 0.7 - w1;
  const cy2 = sy + Math.sin(rad) * sLen * 0.7 + w1;

  const eyeShiftX = eyeDir === 'right' ? 7 : eyeDir === 'left' ? -7 : 0;
  const eyeShiftY = eyeDir === 'up' ? -7 : -2;

  return (
    <g transform={`translate(${x + jitter}, ${y}) scale(${scale * squashX}, ${scale * squashY})`} opacity={opacity}>
      {/* Ground Cast Shadow */}
      <ellipse cx={0} cy={4} rx={36} ry={8} fill="#020617" opacity={0.55} />

      {/* Scarf */}
      {scarf && (
        <path
          d={`M ${sx} ${sy} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${ex} ${ey}`}
          fill="none"
          stroke={colors.heroCyan}
          strokeWidth={8}
          strokeLinecap="round"
          filter="url(#glowCyan)"
        />
      )}

      {/* Back limbs + Foot/Hand caps */}
      <TaperedBone x1={hip.x} y1={hip.y} x2={lKnee.x} y2={lKnee.y} w1={6.8} w2={5.2} color={color} rimColor={rimColor} />
      <TaperedBone x1={lKnee.x} y1={lKnee.y} x2={lFoot.x} y2={lFoot.y} w1={5.2} w2={3.8} color={color} rimColor={rimColor} />
      <ellipse cx={lFoot.x + 4} cy={lFoot.y} rx={8} ry={4} fill={color} />
      <TaperedBone x1={shoulder.x} y1={shoulder.y} x2={lElbow.x} y2={lElbow.y} w1={isThreat ? 7.5 : 5.8} w2={4.5} color={color} rimColor={rimColor} />
      <TaperedBone x1={lElbow.x} y1={lElbow.y} x2={lHand.x} y2={lHand.y} w1={4.5} w2={3.4} color={color} rimColor={rimColor} />
      <circle cx={lHand.x} cy={lHand.y} r={5} fill={color} />

      {/* Spine & Neck */}
      <TaperedBone x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} w1={7} w2={isThreat ? 11.5 : 8.5} color={color} rimColor={rimColor} />
      <TaperedBone x1={shoulder.x} y1={shoulder.y} x2={neck.x} y2={neck.y} w1={4.5} w2={4.2} color={color} />

      {/* Civilian Satchel / Coat Cue */}
      {isCivilian && <ellipse cx={shoulder.x - 10} cy={shoulder.y + 28} rx={9} ry={16} fill="#475569" />}

      {/* Threat Spiked Shoulders & Static Arcs */}
      {isThreat && (
        <g>
          <polygon points={`${shoulder.x - 14},${shoulder.y} ${shoulder.x - 28},${shoulder.y - 18} ${shoulder.x - 4},${shoulder.y - 6}`} fill={colors.threatRed} />
          <polygon points={`${shoulder.x + 14},${shoulder.y} ${shoulder.x + 28},${shoulder.y - 18} ${shoulder.x + 4},${shoulder.y - 6}`} fill={colors.threatRed} />
          <path d={`M ${shoulder.x - 20} ${shoulder.y - 10} L ${shoulder.x - 32} ${shoulder.y + 8} L ${shoulder.x - 22} ${shoulder.y + 18}`} fill="none" stroke="#FCA5A5" strokeWidth={2} opacity={frame % 4 < 2 ? 0.8 : 0} />
        </g>
      )}

      {/* Head */}
      <circle cx={head.x} cy={head.y} r={21} fill={color} stroke={rimColor || '#1E293B'} strokeWidth={rimColor ? 2.2 : 2} />
      {eyeColor !== 'transparent' && (
        <g filter={eyeColor === colors.heroCyan ? 'url(#glowCyan)' : undefined}>
          <ellipse cx={head.x - 5 + eyeShiftX} cy={head.y + eyeShiftY} rx={4.4} ry={2.6} transform={angryBrows ? `rotate(14 ${head.x - 5 + eyeShiftX} ${head.y + eyeShiftY})` : undefined} fill={eyeColor} />
          <ellipse cx={head.x + 6 + eyeShiftX} cy={head.y + eyeShiftY} rx={4.4} ry={2.6} transform={angryBrows ? `rotate(-14 ${head.x + 6 + eyeShiftX} ${head.y + eyeShiftY})` : undefined} fill={eyeColor} />
        </g>
      )}

      {/* Front limbs + Foot/Hand caps */}
      <TaperedBone x1={hip.x} y1={hip.y} x2={rKnee.x} y2={rKnee.y} w1={7} w2={5.4} color={color} rimColor={rimColor} />
      <TaperedBone x1={rKnee.x} y1={rKnee.y} x2={rFoot.x} y2={rFoot.y} w1={5.4} w2={4} color={color} rimColor={rimColor} />
      <ellipse cx={rFoot.x + 4} cy={rFoot.y} rx={8.5} ry={4.2} fill={color} />
      <TaperedBone x1={shoulder.x} y1={shoulder.y} x2={rElbow.x} y2={rElbow.y} w1={isThreat ? 7.8 : 6} w2={4.6} color={color} rimColor={rimColor} />
      <TaperedBone x1={rElbow.x} y1={rElbow.y} x2={rHand.x} y2={rHand.y} w1={4.6} w2={3.6} color={color} rimColor={rimColor} />
      <circle cx={rHand.x} cy={rHand.y} r={5.4} fill={color} />

      {holdingEmber && (
        <g filter="url(#glowAmber)">
          <circle cx={rHand.x} cy={rHand.y} r={16} fill={colors.amber} opacity={0.45} />
          <circle cx={rHand.x} cy={rHand.y} r={6} fill="#FEF3C7" />
        </g>
      )}
    </g>
  );
};
