import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import type { LightingPresetId } from '../types/studio.ts';

interface LightingRigProps {
  preset: LightingPresetId;
  backgroundColor: string;
  transparentBg: boolean;
  enableFloorReflection: boolean;
}

export function LightingRig({
  preset,
  backgroundColor,
  transparentBg,
  enableFloorReflection,
}: LightingRigProps) {
  const isDarkChrome = preset === 'dark-chrome';
  const isWarm = preset === 'warm-studio';
  const isGlossy = preset === 'glossy-floor';

  return (
    <>
      <ambientLight
        intensity={isDarkChrome ? 0.35 : isWarm ? 0.65 : 0.85}
        color={isWarm ? '#fff4e6' : '#ffffff'}
      />
      <directionalLight
        position={[6, 8, 6]}
        intensity={isDarkChrome ? 1.8 : isWarm ? 1.55 : 1.25}
        color={isWarm ? '#ffe4c4' : '#ffffff'}
      />
      <directionalLight
        position={[-6, 3, -6]}
        intensity={isDarkChrome ? 1.35 : 0.55}
        color={isDarkChrome ? '#d9e6ff' : isWarm ? '#cfe0ff' : '#f4f3ee'}
      />
      {isDarkChrome && <pointLight position={[0, -2.5, 4]} intensity={1.1} color="#f5f3ee" />}

      <Environment resolution={256} frames={1} environmentIntensity={isDarkChrome ? 0.85 : 0.55}>
        <Lightformer
          form="rect"
          intensity={isDarkChrome ? 2.6 : 1.8}
          color={isWarm ? '#fff0d8' : '#ffffff'}
          scale={[12, 6, 1]}
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDarkChrome ? 2.2 : 1.1}
          color={isWarm ? '#ffdfb0' : '#f7f6f2'}
          scale={[4, 10, 1]}
          position={[7, 1, 3]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDarkChrome ? 2.8 : 0.9}
          color={isDarkChrome ? '#c9dcff' : '#eef2f6'}
          scale={[3, 10, 1]}
          position={[-7, 1, -2]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
      </Environment>

      {!transparentBg && isGlossy && enableFloorReflection && (
        <mesh position={[0, -2.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[42, 42]} />
          <MeshReflectorMaterial
            mirror={0.38}
            blur={[260, 100]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={0.75}
            roughness={0.82}
            depthScale={0.6}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.25}
            color={backgroundColor}
            metalness={0.12}
          />
        </mesh>
      )}

      {!transparentBg && !(isGlossy && enableFloorReflection) && (
        <ContactShadows
          position={[0, -2.15, 0]}
          opacity={isDarkChrome ? 0.52 : 0.28}
          scale={18}
          blur={2.4}
          far={6}
          resolution={256}
          color="#171614"
        />
      )}
    </>
  );
}
