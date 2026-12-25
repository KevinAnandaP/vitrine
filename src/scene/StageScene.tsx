import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useStudioStore } from '../store/useStudioStore.ts';
import { SlideGroup } from './SlideGroup.tsx';

export function StageScene() {
  const { scene } = useThree();
  const stage = useStudioStore((s) => s.stage);

  useEffect(() => {
    if (stage.transparentBg) {
      scene.background = null;
    }
  }, [scene, stage.transparentBg]);

  return (
    <>
      {!stage.transparentBg && <color attach="background" args={[stage.backgroundColor]} />}
      <ambientLight intensity={0.8} />
      <directionalLight position={[6, 8, 6]} intensity={1.35} />
      <directionalLight position={[-6, -3, -5]} intensity={0.45} />
      <SlideGroup />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.07}
        minDistance={2.2}
        maxDistance={18}
      />
    </>
  );
}
