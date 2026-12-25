import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { BackgroundMode, LightingPresetId } from '../types/studio.ts';

interface LightingRigProps {
  preset: LightingPresetId;
  bgMode: BackgroundMode;
  backgroundColor: string;
  backgroundColorEnd: string;
  transparentBg: boolean;
  enableFloorReflection: boolean;
}

function GradientBackdrop({ topColor, bottomColor }: { topColor: string; bottomColor: string }) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(topColor) },
        uBottom: { value: new THREE.Color(bottomColor) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uBottom;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp((normalize(vWorldPos).y + 0.45) / 1.15, 0.0, 1.0);
          gl_FragColor = vec4(mix(uBottom, uTop, smoothstep(0.0, 1.0, h)), 1.0);
        }
      `,
    });
  }, [topColor, bottomColor]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh material={material} scale={[46, 46, 46]}>
      <sphereGeometry args={[1, 24, 24]} />
    </mesh>
  );
}

export function LightingRig({
  preset,
  bgMode,
  backgroundColor,
  backgroundColorEnd,
  transparentBg,
  enableFloorReflection,
}: LightingRigProps) {
  const isDarkChrome = preset === 'dark-chrome';
  const isWarm = preset === 'warm-studio';
  const isGlossy = preset === 'glossy-floor';
  const isGolden = preset === 'golden-hour';
  const isBlueprint = preset === 'blueprint-studio';

  return (
    <>
      {!transparentBg && bgMode === 'gradient' && (
        <GradientBackdrop topColor={backgroundColor} bottomColor={backgroundColorEnd} />
      )}

      <ambientLight
        intensity={isDarkChrome ? 0.35 : isGolden ? 0.52 : isWarm ? 0.65 : isBlueprint ? 0.72 : 0.85}
        color={isGolden ? '#ffe0bd' : isWarm ? '#fff4e6' : isBlueprint ? '#e6f2ff' : '#ffffff'}
      />
      <directionalLight
        position={isGolden ? [10, 4, 5] : [6, 8, 6]}
        intensity={isDarkChrome ? 1.8 : isGolden ? 2.0 : isWarm ? 1.55 : isBlueprint ? 1.65 : 1.25}
        color={isGolden ? '#ffbc7a' : isWarm ? '#ffe4c4' : isBlueprint ? '#cfe6ff' : '#ffffff'}
      />
      <directionalLight
        position={[-6, 3, -6]}
        intensity={isDarkChrome ? 1.35 : isBlueprint ? 1.15 : isGolden ? 0.75 : 0.55}
        color={isDarkChrome ? '#d9e6ff' : isGolden ? '#b8b6ff' : isBlueprint ? '#ffffff' : isWarm ? '#cfe0ff' : '#f4f3ee'}
      />
      {isDarkChrome && <pointLight position={[0, -2.5, 4]} intensity={1.1} color="#f5f3ee" />}

      <Environment
        resolution={256}
        frames={1}
        environmentIntensity={isDarkChrome ? 0.85 : isGolden ? 0.7 : 0.55}
      >
        <Lightformer
          form="rect"
          intensity={isDarkChrome ? 2.6 : isGolden ? 2.0 : 1.8}
          color={isGolden ? '#ffd1a3' : isWarm ? '#fff0d8' : isBlueprint ? '#e4f0ff' : '#ffffff'}
          scale={[12, 6, 1]}
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDarkChrome ? 2.2 : 1.1}
          color={isGolden ? '#ffa963' : isWarm ? '#ffdfb0' : '#f7f6f2'}
          scale={[4, 10, 1]}
          position={[7, 1, 3]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDarkChrome ? 2.8 : isBlueprint ? 1.6 : 0.9}
          color={isDarkChrome || isBlueprint ? '#c9dcff' : isGolden ? '#c7c2ff' : '#eef2f6'}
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
