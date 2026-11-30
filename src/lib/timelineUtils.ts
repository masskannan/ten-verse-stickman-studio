export interface ShotSpec {
  id: string;
  durSec: number;
  camera: string;
}

export interface ComputedShot extends ShotSpec {
  fromFrame: number;
  durationInFrames: number;
}

export function computeShotOffsets(shots: ShotSpec[], fps: number): ComputedShot[] {
  let cursor = 0;
  return shots.map((s) => {
    const durationInFrames = Math.round(s.durSec * fps);
    const out: ComputedShot = { ...s, fromFrame: cursor, durationInFrames };
    cursor += durationInFrames;
    return out;
  });
}
