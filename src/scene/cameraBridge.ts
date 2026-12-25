import type { CameraKeyframe } from '../types/studio.ts';

interface CameraBridgeHandle {
  capture: () => CameraKeyframe;
  apply: (kf: CameraKeyframe) => void;
  reset: () => void;
}

let activeHandle: CameraBridgeHandle | null = null;

export const DEFAULT_CAMERA_KEYFRAME: CameraKeyframe = {
  position: [0, 0.6, 10.2],
  target: [0, 0, 0],
  fov: 42,
};

export function registerCameraBridge(handle: CameraBridgeHandle | null): void {
  activeHandle = handle;
}

export function captureCurrentCamera(): CameraKeyframe | null {
  return activeHandle ? activeHandle.capture() : null;
}

export function applyCameraKeyframe(kf: CameraKeyframe): void {
  activeHandle?.apply(kf);
}

export function resetCameraView(): void {
  activeHandle?.reset();
}
