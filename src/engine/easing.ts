import type { CameraKeyframe, EasingId } from '../types/studio.ts';

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function applyEasing(t: number, easing: EasingId): number {
  const x = clamp01(t);
  switch (easing) {
    case 'linear':
      return x;
    case 'ease-in-out':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'cubic-out':
      return 1 - Math.pow(1 - x, 3);
    case 'smooth-step':
      return x * x * (3 - 2 * x);
  }
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function interpolateCameraKeyframe(
  start: CameraKeyframe,
  end: CameraKeyframe,
  progress: number,
  easing: EasingId,
): CameraKeyframe {
  const e = applyEasing(progress, easing);
  return {
    position: [
      lerp(start.position[0], end.position[0], e),
      lerp(start.position[1], end.position[1], e),
      lerp(start.position[2], end.position[2], e),
    ],
    target: [
      lerp(start.target[0], end.target[0], e),
      lerp(start.target[1], end.target[1], e),
      lerp(start.target[2], end.target[2], e),
    ],
    fov: lerp(start.fov, end.fov, e),
  };
}
