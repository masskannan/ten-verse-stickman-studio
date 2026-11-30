import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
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
  globalOffset: number; durFrames: number; camZoom: number; shake?: number; hero: ActorSpec; other: ActorSpec;
}> = ({ globalOffset, durFrames, camZoom, shake = 0, hero, other }) => {
  const localFrame = useCurrentFrame();
  const globalFrame = globalOffset + localFrame;
  const { width, height } = useVideoConfig();
  const zoom = interpolate(localFrame, [0, durFrames], [camZoom * 0.94, camZoom], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hx = interpolate(localFrame, [0, durFrames], [hero.fromX ?? hero.x, hero.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hy = interpolate(localFrame, [0, durFrames], [hero.fromY ?? hero.y, hero.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ox = interpolate(localFrame, [0, durFrames], [other.fromX ?? other.x, other.x], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const oy = interpolate(localFrame, [0, durFrames], [other.fromY ?? other.y, other.y], { easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const damp = shake > 0 ? Math.max(0, 1 - localFrame / 18) : 0;
  const sx = shake * damp * Math.sin(localFrame * 2.1);
  const sy = shake * damp * Math.cos(localFrame * 2.7);
  const isFlight = hy < 1200;
  const scrollY = isFlight ? (localFrame * 26) % 1920 : 0;

  return (
    <AbsoluteFill>
      <div style={{ width, height, transform: `translate(${sx}px, ${sy}px) scale(${zoom})`, transformOrigin: '50% 62%' }}>
        <svg viewBox="0 0 1080 1920" width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <LivingCarbonyxStreet floatX={Math.sin(globalFrame * 0.02) * 8} floatY={Math.cos(globalFrame * 0.015) * 5} frame={globalFrame} width={width} height={height} scrollY={scrollY} />
          {hx < 1300 && hy >= 1300 && <ellipse cx={hx} cy={1495} rx={64} ry={12} fill="rgba(0,0,0,0.45)" />}
          {ox < 1300 && oy >= 1300 && <ellipse cx={ox} cy={1495} rx={60} ry={11} fill="rgba(0,0,0,0.42)" />}
          <BoneStickman x={hx} y={hy} pose={hero.pose} eyeMode={hero.eye} scarfMood={hero.scarf ?? 'flow'} variant={hero.variant ?? 'hero05'} flipX={hero.flipX} holdingBall={hero.ball} />
          {ox < 1300 && (
            <BoneStickman x={ox} y={oy} pose={other.pose} eyeMode={other.eye} scarfMood={other.scarf ?? 'droop'} variant={other.variant ?? 'citizen'} flipX={other.flipX} holdingBall={other.ball} />
          )}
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
    const offset = acc;
    acc += dur;
    return { ...sh, offset, dur };
  });
  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <SvgCinemaDefs />
      <BgMesh frame={frame} />
      <Audio src={staticFile('audio/broken_lantern_sfx.wav')} />
      {shots.map((sh) => (
        <Sequence key={sh.id} from={sh.offset} durationInFrames={sh.dur}>
          <ShotRenderer globalOffset={sh.offset} durFrames={sh.dur} camZoom={sh.camZoom} shake={sh.shake} hero={sh.hero} other={sh.other} />
        </Sequence>
      ))}
      <CinemaOverlays frame={frame} />
      <div style={{ position: 'absolute', top: 150, left: 48, color: colors.heroCyan, fontFamily: 'sans-serif', fontSize: 24, fontWeight: 700, letterSpacing: 2, background: 'rgba(11,19,43,0.65)', padding: '6px 14px', borderRadius: 4 }}>
        DIM-01 · CARBONYX · EP.01
      </div>
      {frame > durationInFrames - 60 && (
        <div style={{ position: 'absolute', bottom: 310, width: '100%', textAlign: 'center', color: '#FF003C', fontFamily: 'sans-serif', fontSize: 38, fontWeight: 800, letterSpacing: 3 }}>
          EP.02? · @tech_with_kanna
        </div>
      )}
    </AbsoluteFill>
  );
};
