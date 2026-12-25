import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useStudioStore } from '../store/useStudioStore.ts';
import { CameraRig } from './CameraRig.tsx';
import { registerExportRenderer } from './exportBridge.ts';
import { LightingRig } from './LightingRig.tsx';
import { SlideGroup } from './SlideGroup.tsx';

interface StageSceneProps {
  interactive?: boolean;
}

export function StageScene({ interactive = true }: StageSceneProps) {
  const { gl, scene, camera } = useThree();
  const stage = useStudioStore((s) => s.stage);

  useEffect(() => {
    registerExportRenderer({ gl, scene, camera });
    return () => registerExportRenderer(null);
  }, [gl, scene, camera]);

  useEffect(() => {
    if (stage.transparentBg) {
      scene.background = null;
    }
  }, [scene, stage.transparentBg]);

  return (
    <>
      {!stage.transparentBg && <color attach="background" args={[stage.backgroundColor]} />}
      <LightingRig
        preset={stage.lighting}
        bgMode={stage.bgMode}
        backgroundColor={stage.backgroundColor}
        backgroundColorEnd={stage.backgroundColorEnd}
        transparentBg={stage.transparentBg}
        enableFloorReflection={stage.enableFloorReflection}
      />
      <SlideGroup />
      <CameraRig interactive={interactive} />
    </>
  );
}
