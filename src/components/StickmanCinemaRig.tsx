import React from 'react';
import { carbonyxTheme } from '../theme/carbonyxTheme';
import { Pose } from '../lore/continuity_lock';

const { colors } = carbonyxTheme;
const degToRad = (d: number) => (d * Math.PI) / 180;
const limbEnd = (x: number, y: number, len: number, angleDeg: number) => ({
  x: x + Math.sin(degToRad(angleDeg)) * len,
  y: y + Math.cos(degToRad(angleDeg)) * len,
});

// Tapered polygon bone for pro silhouette weight (thicker at origin, narrower at joint)
const TaperedBone: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w1: number;
  w2: number;
  color: string;
}> = ({ x1, y1, x2, y2, w1, w2, color }) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const p1 = `${x1 + nx * w1},${y1 + ny * w1}`;
  const p2 = `${x2 + nx * w2},${y2 + ny * w2}`;
  const p3 = `${x2 - nx * w2},${y2 - ny * w2}`;
  const p4 = `${x1 - nx * w1},${y1 - ny * w1}`;
  return (
    <g>
      <polygon points={`${p1} ${p2} ${p3} ${p4}`} fill={color} />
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
  eyeColor?: string;
  auraGlow?: boolean;
  pose: Pose;
  scarf?: boolean;
  scarfWhip?: number;
  holdingEmber?: boolean;
  tremble?: number;
  smearArc?: boolean;
  opacity?: number;
  frame: number;
}> = ({
  x,
  y,
  scale = 1,
  squashX = 1,
  squashY = 1,
  color = colors.ink,
  eyeColor = 'transparent',
  auraGlow = false,
  pose,
  scarf = false,
  scarfWhip = 0,
  holdingEmber = false,
  tremble = 0,
  smearArc = false,
  opacity = 1,
  frame,
}) => {
  const jitter = tremble > 0 ? Math.sin(frame * 2.1) * tremble : 0;
  const hip = { x: 0, y: pose.hipY };
  const shoulder = limbEnd(hip.x, hip.y, -68, pose.torsoLean);
  const head = limbEnd(shoulder.x, shoulder.y, -27, pose.torsoLean * 0.6);

  const lElbow = limbEnd(shoulder.x, shoulder.y, 38, pose.lShoulder);
  const lHand = limbEnd(lElbow.x, lElbow.y, 36, pose.lShoulder + pose.lElbow);
  const rElbow = limbEnd(shoulder.x, shoulder.y, 38, pose.rShoulder);
  const rHand = limbEnd(rElbow.x, rElbow.y, 36, pose.rShoulder + pose.rElbow);

  const lKnee = limbEnd(hip.x, hip.y, 44, pose.lHip);
  const lFoot = limbEnd(lKnee.x, lKnee.y, 44, pose.lHip + pose.lKnee);
  const rKnee = limbEnd(hip.x, hip.y, 44, pose.rHip);
  const rFoot = limbEnd(rKnee.x, rKnee.y, 44, pose.rHip + pose.rKnee);

  const w1 = Math.sin(frame * 0.25) * 11;
  const w2 = Math.cos(frame * 0.21) * 17;
  const sLen = 95 + scarfWhip * 195;
  const sx = shoulder.x - 4;
  const sy = shoulder.y + 4;

  return (
    <g transform={`translate(${x + jitter}, ${y}) scale(${scale * squashX}, ${scale * squashY})`} opacity={opacity}>
      {auraGlow && <ellipse cx={0} cy={-65} rx={48} ry={85} fill={colors.heroCyan} opacity={0.12} />}
      {scarf && (
        <path
          d={`M ${sx} ${sy} C ${sx - sLen * 0.3} ${sy - 14 + w1}, ${sx - sLen * 0.65} ${sy + 18 + w2}, ${sx - sLen} ${sy + 6 - w1}`}
          fill="none"
          stroke={colors.heroCyan}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray="22 4 10 3"
        />
      )}
      {/* Back limbs */}
      <TaperedBone x1={hip.x} y1={hip.y} x2={lKnee.x} y2={lKnee.y} w1={6.5} w2={5.2} color={color} />
      <TaperedBone x1={lKnee.x} y1={lKnee.y} x2={lFoot.x} y2={lFoot.y} w1={5.2} w2={3.8} color={color} />
      <TaperedBone x1={shoulder.x} y1={shoulder.y} x2={lElbow.x} y2={lElbow.y} w1={5.8} w2={4.5} color={color} />
      <TaperedBone x1={lElbow.x} y1={lElbow.y} x2={lHand.x} y2={lHand.y} w1={4.5} w2={3.4} color={color} />
      {/* Spine */}
      <TaperedBone x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} w1={7} w2={8.5} color={color} />
      {/* Head */}
      <circle cx={head.x} cy={head.y} r={22} fill={color} stroke="#1E293B" strokeWidth={2.5} />
      {eyeColor !== 'transparent' && (
        <g>
          <ellipse cx={head.x - 6} cy={head.y - 2} rx={4.6} ry={2.8} fill={eyeColor} />
          <ellipse cx={head.x + 7} cy={head.y - 2} rx={4.6} ry={2.8} fill={eyeColor} />
        </g>
      )}
      {/* Front limbs */}
      <TaperedBone x1={hip.x} y1={hip.y} x2={rKnee.x} y2={rKnee.y} w1={6.8} w2={5.4} color={color} />
      <TaperedBone x1={rKnee.x} y1={rKnee.y} x2={rFoot.x} y2={rFoot.y} w1={5.4} w2={4} color={color} />
      <TaperedBone x1={shoulder.x} y1={shoulder.y} x2={rElbow.x} y2={rElbow.y} w1={6} w2={4.6} color={color} />
      <TaperedBone x1={rElbow.x} y1={rElbow.y} x2={rHand.x} y2={rHand.y} w1={4.6} w2={3.6} color={color} />
      {smearArc && (
        <path
          d={`M ${shoulder.x + 10} ${shoulder.y - 45} Q ${rHand.x + 36} ${rHand.y - 10} ${rHand.x + 12} ${rHand.y + 40}`}
          fill="none"
          stroke={colors.heroCyan}
          strokeWidth={11}
          strokeLinecap="round"
          opacity={0.78}
        />
      )}
      {holdingEmber && (
        <g>
          <circle cx={rHand.x} cy={rHand.y} r={18} fill={colors.amber} opacity={0.34} />
          <circle cx={rHand.x} cy={rHand.y} r={6} fill={colors.amber} />
        </g>
      )}
    </g>
  );
};
