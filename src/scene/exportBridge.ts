import * as THREE from 'three';

type FrameStepper = (timeSec: number, audioEnergy: number) => void;

interface RendererHandle {
  gl: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
}

let rendererHandle: RendererHandle | null = null;
const frameSteppers = new Set<FrameStepper>();

export function registerExportRenderer(handle: RendererHandle | null): void {
  rendererHandle = handle;
}

export function registerFrameStepper(stepper: FrameStepper): () => void {
  frameSteppers.add(stepper);
  return () => {
    frameSteppers.delete(stepper);
  };
}

export function getExportRenderer(): RendererHandle | null {
  return rendererHandle;
}

export function stepAndRenderFrame(timeSec: number, audioEnergy: number): void {
  if (!rendererHandle) {
    throw new Error('3D renderer is not ready for export.');
  }
  for (const step of frameSteppers) {
    step(timeSec, audioEnergy);
  }
  rendererHandle.gl.render(rendererHandle.scene, rendererHandle.camera);
}
