import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { computeAspectFitUV, textureCache } from './TextureManager.ts';
import type { FrameStyleId, SlideItem } from '../types/studio.ts';

interface FrameMeshProps {
  slide: SlideItem;
  frameStyle: FrameStyleId;
  frameFit: 'cover' | 'contain';
  frameRadius: number;
}

const BASE_W = 1.6;
const BASE_H = 2.0;

export function FrameMesh({ slide, frameStyle, frameFit, frameRadius }: FrameMeshProps) {
  const [loaded, setLoaded] = useState<{
    texture: THREE.Texture;
    width: number;
    height: number;
  } | null>(() => textureCache.getCached(slide.src) ?? null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = textureCache.getCached(slide.src);
    if (cached) {
      setLoaded(cached);
      setHasError(false);
      return;
    }

    setHasError(false);
    textureCache
      .load(slide.src)
      .then((entry) => {
        if (active) setLoaded(entry);
      })
      .catch(() => {
        if (active) setHasError(true);
      });

    return () => {
      active = false;
    };
  }, [slide.src]);

  // Clone lightweight texture view per slide so UV repeat/offset doesn't clash across reused sources.
  const fittedTexture = useMemo(() => {
    if (!loaded) return null;
    const tex = loaded.texture.clone();
    tex.needsUpdate = true;
    const frameW = frameStyle === 'phone' ? 1.15 : frameStyle === 'browser' ? 2.15 : BASE_W;
    const frameH = frameStyle === 'phone' ? 2.3 : frameStyle === 'browser' ? 1.4 : BASE_H;
    const { repeat, offset } = computeAspectFitUV(
      loaded.width,
      loaded.height,
      frameW,
      frameH,
      frameFit,
    );
    tex.repeat.set(repeat[0], repeat[1]);
    tex.offset.set(offset[0], offset[1]);
    return tex;
  }, [loaded, frameStyle, frameFit]);

  useEffect(() => {
    return () => {
      if (fittedTexture) {
        fittedTexture.dispose();
      }
    };
  }, [fittedTexture]);

  const safeRadius = Math.max(0.01, Math.min(0.18, frameRadius));

  return (
    <group>
      <RoundedBox args={[BASE_W + 0.08, BASE_H + 0.08, 0.06]} radius={safeRadius} smoothness={4}>
        <meshStandardMaterial color="#e6e4dd" roughness={0.5} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[BASE_W, BASE_H]} />
        {fittedTexture ? (
          <meshStandardMaterial
            map={fittedTexture}
            roughness={0.38}
            metalness={0.02}
            toneMapped={false}
          />
        ) : (
          <meshStandardMaterial
            color={hasError ? '#a61f1f' : '#c9c6bc'}
            roughness={0.75}
            metalness={0}
          />
        )}
      </mesh>
    </group>
  );
}
