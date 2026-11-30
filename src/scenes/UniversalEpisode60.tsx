import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import episodeData from '../lore/universal_episode.json';
import { BoneStickman, BonePose, EyeMode, ScarfMood, ActorVariant } from '../components/BoneStickman';
import { SvgCinemaDefs, BgMesh, LivingCarbonyxStreet, CinemaOverlays } from '../components/CarbonyxCity3D';
import { carbonyxTheme } from '../theme/carbonyxTheme';

const { colors, ease } = carbonyxTheme;
interface ActorSpec {
  variant?: ActorVariant; fromX?: number; fromY?: number; x: number; y: number;
  pose: BonePose; eye: EyeMode; scarf?: ScarfMood; flipX?: boolean; ball?: boolean;
}

const ShotRenderer: React.FC<{
  shotId: number; globalOffset: number; durFrames: number; camZoom: number; shake?: number; hero: ActorSpec; other: ActorSpec;
}> = ({ shotId, globalOffset, durFrames, camZoom, shake = 0, hero, other }) => {
  const localFrame = useCurrentFrame();
  const globalFrame = globalOffset + localFrame;
  const { width, height } = useVideoConfig();
  const zoom = interpolate(localFrame, [0, durFrames], [camZoom * 0.94, camZoom], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hx = interpolate(localFrame, [0, durFrames], [hero.fromX ?? hero.x, hero.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hy = interpolate(localFrame, [0, durFrames], [hero.fromY ?? hero.y, hero.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ox = interpolate(localFrame, [0, durFrames], [other.fromX ?? other.x, other.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const oy = interpolate(localFrame, [0, durFrames], [other.fromY ?? other.y, other.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const damp = shake > 0 ? Math.max(0, 1 - localFrame / 15) : 0;
  const sx = shake * damp * Math.sin(localFrame * 2.4);
  const sy = shake * damp * Math.cos(localFrame * 3.1);
  const isFlight = shotId >= 15 && shotId <= 18;
  const scrollY = isFlight ? ((globalFrame * 28) % 1920) : 0;
  const showBrokenDrone = shotId >= 6 && shotId <= 14;
  const showRift = shotId >= 19 && shotId <= 21;

  return (
    <AbsoluteFill>
      <div style={{ width, height, transform: `translate(${sx}px, ${sy}px) scale(${zoom})`, transformOrigin: '50% 66%' }}>
        <svg viewBox="0 0 1080 1920" width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          {isFlight ? (
            <>
              {[0, -1920].map((off) => (
                <g key={off} transform={`translate(0, ${scrollY + off})`}>
                  <rect x={140} y={0} width={220} height={1920} fill="#14213D" />
                  <rect x={410} y={0} width={260} height={1920} fill="#1B263B" />
                  <rect x={720} y={0} width={210} height={1920} fill="#14213D" />
                  {[180, 480, 780, 1080, 1380, 1680].map((wy) => (
                    <g key={wy}>
                      <rect x={210} y={wy} width={28} height={42} fill="#FFB703" opacity={0.75} />
                      <rect x={510} y={wy + 90} width={32} height={44} fill="#06D6A0" opacity={0.65} />
                      <rect x={790} y={wy + 40} width={26} height={40} fill="#FFB703" opacity={0.7} />
                    </g>
                  ))}
                </g>
              ))}
              {Array.from({ length: 28 }).map((_, i) => {
                const lx = random(`slx-${i}`) * 1080;
                const ly = ((random(`sly-${i}`) * 1920 + globalFrame * 55) % 1920);
                return <line key={i} x1={lx} y1={ly} x2={lx} y2={ly + 140} stroke="rgba(0,245,212,0.38)" strokeWidth={3} strokeLinecap="round" />;
              })}
            </>
          ) : (
            <LivingCarbonyxStreet floatX={Math.sin(globalFrame * 0.02) * 8} floatY={Math.cos(globalFrame * 0.015) * 5} frame={globalFrame} width={width} height={height} scrollY={0} />
          )}
          {showRift && (
            <g opacity={0.85}>
              <ellipse cx={740} cy={1490} rx={95 + Math.sin(globalFrame * 0.2) * 12} ry={210} fill="rgba(255,0,60,0.16)" stroke="#FF003C" strokeWidth={5} />
              <ellipse cx={740} cy={1490} rx={52} ry={145} fill="rgba(13,19,33,0.9)" stroke="#FF6B8B" strokeWidth={3} />
            </g>
          )}
          {showBrokenDrone && (
            <g>
              <circle cx={490} cy={1685} r={16} fill="#334155" stroke="#FFB703" strokeWidth={3} strokeDasharray="8 6" />
              <line x1={465} y1={1692} x2={518} y2={1678} stroke="#FF003C" strokeWidth={3} />
            </g>
          )}
          {hx < 1300 && hy >= 1450 && <ellipse cx={hx} cy={hy + 115} rx={58} ry={11} fill="rgba(0,0,0,0.52)" />}
          {ox < 1300 && oy >= 1450 && <ellipse cx={ox} cy={oy + 115} rx={54} ry={10} fill="rgba(0,0,0,0.48)" />}
          <BoneStickman x={hx} y={hy} pose={hero.pose} eyeMode={hero.eye} scarfMood={hero.scarf ?? 'flow'} variant={hero.variant ?? 'hero05'} flipX={hero.flipX} holdingBall={hero.ball} />
          {ox < 1300 && <BoneStickman x={ox} y={oy} pose={other.pose} eyeMode={other.eye} scarfMood={other.scarf ?? 'droop'} variant={other.variant ?? 'citizen'} flipX={other.flipX} holdingBall={other.ball} />}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const UniversalEpisode60: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const rawShots = (episodeData as { shots: Array<{ id: number; durFrames: number; camZoom: number; shake?: number; hero: ActorSpec; other: ActorSpec }> }).shots;
  const rawTotal = rawShots.reduce((s, sh) => s + sh.durFrames, 0) || 1;
  const scale = durationInFrames / rawTotal;
  let acc = 0;
  const shots = rawShots.map((sh, idx) => {
    const dur = idx === rawShots.length - 1 ? Math.max(1, durationInFrames - acc) : Math.max(1, Math.round(sh.durFrames * scale));
    const offset = acc; acc += dur;
    return { ...sh, offset, dur };
  });
  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <SvgCinemaDefs /><BgMesh frame={frame} />
      <Audio src={staticFile('audio/broken_lantern_sfx.wav')} />
      {shots.map((sh) => (
        <Sequence key={sh.id} from={sh.offset} durationInFrames={sh.dur}>
          <ShotRenderer shotId={sh.id} globalOffset={sh.offset} durFrames={sh.dur} camZoom={sh.camZoom} shake={sh.shake} hero={sh.hero} other={sh.other} />
        </Sequence>
      ))}
      <CinemaOverlays frame={frame} />
      <div style={{ position: 'absolute', top: 150, left: 48, color: colors.heroCyan, fontFamily: 'sans-serif', fontSize: 24, fontWeight: 700, letterSpacing: 2, background: 'rgba(11,19,43,0.72)', padding: '6px 14px', borderRadius: 4 }}>
        DIM-01 · CARBONYX · EP.01
      </div>
      {frame > durationInFrames - 75 && (
        <div style={{ position: 'absolute', bottom: 320, left: '50%', transform: 'translateX(-50%)', color: '#FFFFFF', fontFamily: 'sans-serif', fontSize: 36, fontWeight: 800, letterSpacing: 3, background: 'rgba(255,0,60,0.85)', padding: '10px 24px', borderRadius: 6, whiteSpace: 'nowrap' }}>
          EP.02? · @tech_with_kanna
        </div>
      )}
    </AbsoluteFill>
  );
};
