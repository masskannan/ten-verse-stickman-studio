import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import manifest from '../lore/reel_manifest.json';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface ClipItem {
  src: string;
  type: 'image' | 'video';
  durationSec: number;
  zoomFrom?: number;
  zoomTo?: number;
  shake?: number;
  flashOnEnter?: boolean;
}

const ClipBeat: React.FC<{ clip: ClipItem; durFrames: number }> = ({ clip, durFrames }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, durFrames], [clip.zoomFrom ?? 1.0, clip.zoomTo ?? 1.12], CLAMP);
  const flash = clip.flashOnEnter ? interpolate(frame, [0, 3, 10], [0.75, 0.25, 0], CLAMP) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <CameraRig zoom={zoom} shake={frame < 15 ? (clip.shake ?? 0.2) : 0}>
        {clip.type === 'video' ? (
          <OffthreadVideo src={staticFile(clip.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Img src={staticFile(clip.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
      </CameraRig>
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.62) 100%)' }} />
      {flash > 0.01 && <AbsoluteFill style={{ pointerEvents: 'none', backgroundColor: `rgba(124,243,255,${flash})` }} />}
    </AbsoluteFill>
  );
};

export const ReelAssembler: React.FC = () => {
  const { fps } = useVideoConfig();
  let cursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Audio src={staticFile('audio/reel_master_sfx.wav')} />
      {(manifest.clips as ClipItem[]).map((clip, idx) => {
        const durFrames = Math.max(15, Math.round(clip.durationSec * fps));
        const from = cursor;
        cursor += durFrames;
        return (
          <Sequence key={idx} from={from} durationInFrames={durFrames}>
            <ClipBeat clip={clip} durFrames={durFrames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
