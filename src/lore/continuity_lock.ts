export interface Pose {
  torsoLean: number;
  hipY: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
}

export const SEAM_30S = {
  floorY: 1545,
  heroX: 520,
  threatX: 690,
  heroScale: 1.36,
  threatScale: 1.45,
  heroCrouchPose: {
    torsoLean: 32,
    hipY: -54,
    lShoulder: -48,
    lElbow: -35,
    rShoulder: 28,
    rElbow: -15,
    lHip: -55,
    lKnee: 85,
    rHip: 42,
    rKnee: 25,
  } as Pose,
  threatStaggerPose: {
    torsoLean: -10,
    hipY: -86,
    lShoulder: -32,
    lElbow: -40,
    rShoulder: 22,
    rElbow: -35,
    lHip: -18,
    lKnee: 24,
    rHip: 20,
    rKnee: 18,
  } as Pose,
} as const;
