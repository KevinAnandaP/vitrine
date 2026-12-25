import { useCallback, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { getNormalizedProgress, playbackClock } from '../engine/clock.ts';
import { interpolateCameraKeyframe } from '../engine/easing.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import { DEFAULT_CAMERA_KEYFRAME, registerCameraBridge } from './cameraBridge.ts';
import { registerFrameStepper } from './exportBridge.ts';

interface CameraRigProps {
  interactive?: boolean;
}

export function CameraRig({ interactive = true }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const cameraState = useStudioStore((s) => s.camera);
  const updateCamera = useStudioStore((s) => s.updateCamera);

  useEffect(() => {
    registerCameraBridge({
      capture: () => {
        const ctrl = controlsRef.current;
        const persp = camera as THREE.PerspectiveCamera;
        return {
          position: [
            Number(camera.position.x.toFixed(3)),
            Number(camera.position.y.toFixed(3)),
            Number(camera.position.z.toFixed(3)),
          ],
          target: ctrl
            ? [
                Number(ctrl.target.x.toFixed(3)),
                Number(ctrl.target.y.toFixed(3)),
                Number(ctrl.target.z.toFixed(3)),
              ]
            : [0, 0, 0],
          fov: persp.fov ?? 42,
        };
      },
      apply: (kf) => {
        camera.position.set(kf.position[0], kf.position[1], kf.position[2]);
        const persp = camera as THREE.PerspectiveCamera;
        if (typeof persp.fov === 'number' && persp.fov !== kf.fov) {
          persp.fov = kf.fov;
          persp.updateProjectionMatrix();
        }
        const ctrl = controlsRef.current;
        if (ctrl) {
          ctrl.target.set(kf.target[0], kf.target[1], kf.target[2]);
          ctrl.update();
        } else {
          camera.lookAt(kf.target[0], kf.target[1], kf.target[2]);
        }
      },
      reset: () => {
        const kf = DEFAULT_CAMERA_KEYFRAME;
        camera.position.set(kf.position[0], kf.position[1], kf.position[2]);
        const persp = camera as THREE.PerspectiveCamera;
        if (typeof persp.fov === 'number') {
          persp.fov = kf.fov;
          persp.updateProjectionMatrix();
        }
        const ctrl = controlsRef.current;
        if (ctrl) {
          ctrl.target.set(kf.target[0], kf.target[1], kf.target[2]);
          ctrl.update();
        } else {
          camera.lookAt(0, 0, 0);
        }
      },
    });
    return () => registerCameraBridge(null);
  }, [camera]);

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    if (
      !cameraState.animatePath &&
      typeof persp.fov === 'number' &&
      Math.abs(persp.fov - cameraState.fov) > 0.01
    ) {
      persp.fov = cameraState.fov;
      persp.updateProjectionMatrix();
    }
  }, [camera, cameraState.animatePath, cameraState.fov]);

  const applyPathAtTime = useCallback(
    (timeSec: number) => {
      const progress = getNormalizedProgress(timeSec, playbackClock.durationSec);

      if (cameraState.animatePath && cameraState.start && cameraState.end) {
        const kf = interpolateCameraKeyframe(
          cameraState.start,
          cameraState.end,
          progress,
          cameraState.easing,
        );
        camera.position.set(kf.position[0], kf.position[1], kf.position[2]);
        const persp = camera as THREE.PerspectiveCamera;
        if (typeof persp.fov === 'number' && Math.abs(persp.fov - kf.fov) > 0.01) {
          persp.fov = kf.fov;
          persp.updateProjectionMatrix();
        }
        const ctrl = controlsRef.current;
        if (ctrl) {
          ctrl.target.set(kf.target[0], kf.target[1], kf.target[2]);
          ctrl.update();
        } else {
          camera.lookAt(kf.target[0], kf.target[1], kf.target[2]);
        }
        return;
      }

      if (cameraState.autoOrbit) {
        const angle = progress * Math.PI * 2;
        const dist = Math.max(4.5, Math.hypot(DEFAULT_CAMERA_KEYFRAME.position[0], DEFAULT_CAMERA_KEYFRAME.position[2]));
        camera.position.set(Math.sin(angle) * dist, DEFAULT_CAMERA_KEYFRAME.position[1], Math.cos(angle) * dist);
        const ctrl = controlsRef.current;
        if (ctrl) {
          ctrl.target.set(0, 0, 0);
          ctrl.update();
        } else {
          camera.lookAt(0, 0, 0);
        }
      }
    },
    [
      camera,
      cameraState.animatePath,
      cameraState.autoOrbit,
      cameraState.start,
      cameraState.end,
      cameraState.easing,
    ],
  );

  useEffect(() => {
    return registerFrameStepper((timeSec) => {
      applyPathAtTime(timeSec);
    });
  }, [applyPathAtTime]);

  useFrame(() => {
    applyPathAtTime(playbackClock.timeSec);
  });

  if (!interactive) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={2.2}
      maxDistance={20}
      onStart={() => {
        const cur = useStudioStore.getState().camera;
        if (cur.animatePath || cur.autoOrbit) {
          updateCamera({ animatePath: false, autoOrbit: false }, false);
        }
      }}
    />
  );
}
