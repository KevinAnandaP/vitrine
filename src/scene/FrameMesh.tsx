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

interface FrameGeometrySpec {
  artW: number;
  artH: number;
  bodyW: number;
  bodyH: number;
  depth: number;
  artOffsetY: number;
  artOffsetZ: number;
}

function getFrameSpec(style: FrameStyleId): FrameGeometrySpec {
  switch (style) {
    case 'flat':
      return {
        artW: 1.6,
        artH: 2.0,
        bodyW: 1.62,
        bodyH: 2.02,
        depth: 0.032,
        artOffsetY: 0,
        artOffsetZ: 0.018,
      };
    case 'glass-slab':
      return {
        artW: 1.54,
        artH: 1.94,
        bodyW: 1.74,
        bodyH: 2.14,
        depth: 0.14,
        artOffsetY: 0,
        artOffsetZ: 0.02,
      };
    case 'browser':
      return {
        artW: 2.1,
        artH: 1.32,
        bodyW: 2.22,
        bodyH: 1.56,
        depth: 0.06,
        artOffsetY: -0.075,
        artOffsetZ: 0.034,
      };
    case 'phone':
      return {
        artW: 1.06,
        artH: 2.18,
        bodyW: 1.18,
        bodyH: 2.34,
        depth: 0.1,
        artOffsetY: -0.01,
        artOffsetZ: 0.054,
      };
    case 'polaroid':
      return {
        artW: 1.48,
        artH: 1.52,
        bodyW: 1.74,
        bodyH: 2.16,
        depth: 0.04,
        artOffsetY: 0.18,
        artOffsetZ: 0.023,
      };
  }
}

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

  const spec = getFrameSpec(frameStyle);

  // Use UV crop for 'cover' and true inner plane sizing for 'contain' to prevent edge smearing.
  const { fittedTexture, planeW, planeH } = useMemo(() => {
    if (!loaded) {
      return { fittedTexture: null, planeW: spec.artW, planeH: spec.artH };
    }
    const tex = loaded.texture.clone();
    tex.needsUpdate = true;

    if (frameFit === 'cover') {
      const { repeat, offset } = computeAspectFitUV(
        loaded.width,
        loaded.height,
        spec.artW,
        spec.artH,
        'cover',
      );
      tex.repeat.set(repeat[0], repeat[1]);
      tex.offset.set(offset[0], offset[1]);
      return { fittedTexture: tex, planeW: spec.artW, planeH: spec.artH };
    }

    const imgAspect = Math.max(1, loaded.width) / Math.max(1, loaded.height);
    const frameAspect = spec.artW / spec.artH;
    let w = spec.artW;
    let h = spec.artH;
    if (imgAspect > frameAspect) {
      h = spec.artW / imgAspect;
    } else {
      w = spec.artH * imgAspect;
    }
    tex.repeat.set(1, 1);
    tex.offset.set(0, 0);
    return { fittedTexture: tex, planeW: w, planeH: h };
  }, [loaded, spec.artW, spec.artH, frameFit]);

  useEffect(() => {
    return () => {
      if (fittedTexture) {
        fittedTexture.dispose();
      }
    };
  }, [fittedTexture]);

  const safeRadius = Math.max(
    0.01,
    Math.min(
      frameStyle === 'phone' ? 0.16 : frameStyle === 'polaroid' ? 0.025 : 0.18,
      frameStyle === 'phone' ? Math.max(0.11, frameRadius) : frameRadius,
    ),
  );

  const renderArtwork = (zOffset: number, flipBack = false) => (
    <group position={[0, spec.artOffsetY, zOffset]} rotation={[0, flipBack ? Math.PI : 0, 0]}>
      {frameFit === 'contain' && (
        <mesh position={[0, 0, -0.002]}>
          <planeGeometry args={[spec.artW, spec.artH]} />
          <meshStandardMaterial
            color={frameStyle === 'polaroid' ? '#f2efe7' : '#1b1a18'}
            roughness={0.85}
            metalness={0}
          />
        </mesh>
      )}
      <mesh>
        <planeGeometry args={[planeW, planeH]} />
        {fittedTexture ? (
          <meshStandardMaterial
            key={`textured-${fittedTexture.uuid}`}
            color="#ffffff"
            map={fittedTexture}
            roughness={frameStyle === 'polaroid' ? 0.52 : 0.34}
            metalness={0.02}
            toneMapped={false}
          />
        ) : (
          <meshStandardMaterial
            key={hasError ? 'error' : 'loading'}
            color={hasError ? '#a61f1f' : '#d8d5cc'}
            roughness={0.75}
            metalness={0}
          />
        )}
      </mesh>
    </group>
  );

  if (frameStyle === 'glass-slab') {
    return (
      <group>
        {/* Solid thin inner backing prevents bevel expansion from occluding the artwork planes. */}
        <mesh renderOrder={0}>
          <boxGeometry args={[spec.artW + 0.03, spec.artH + 0.03, 0.016]} />
          <meshStandardMaterial color="#2a2926" roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Front and rear artwork planes clear of the backing core. */}
        <group renderOrder={1}>
          {renderArtwork(0.015, false)}
          {renderArtwork(-0.015, true)}
        </group>
        {/* Translucent outer museum glass casing */}
        <RoundedBox
          args={[spec.bodyW, spec.bodyH, spec.depth]}
          radius={Math.min(0.08, Math.max(0.03, safeRadius))}
          smoothness={4}
          renderOrder={2}
        >
          <meshPhysicalMaterial
            color="#f7f7f4"
            roughness={0.08}
            metalness={0.04}
            transparent
            opacity={0.18}
            clearcoat={1}
            clearcoatRoughness={0.06}
            ior={1.45}
            depthWrite={false}
          />
        </RoundedBox>
      </group>
    );
  }

  if (frameStyle === 'browser') {
    return (
      <group>
        <RoundedBox
          args={[spec.bodyW, spec.bodyH, spec.depth]}
          radius={Math.min(0.08, safeRadius)}
          smoothness={4}
        >
          <meshStandardMaterial color="#22211f" roughness={0.42} metalness={0.35} />
        </RoundedBox>
        {/* Browser chrome header bar */}
        <mesh position={[0, spec.bodyH * 0.5 - 0.09, spec.depth * 0.5 + 0.002]}>
          <planeGeometry args={[spec.bodyW - 0.08, 0.12]} />
          <meshStandardMaterial color="#302f2b" roughness={0.5} metalness={0.15} />
        </mesh>
        {[-0.96, -0.87, -0.78].map((x, idx) => (
          <mesh key={idx} position={[x, spec.bodyH * 0.5 - 0.09, spec.depth * 0.5 + 0.005]}>
            <circleGeometry args={[0.022, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? '#d95a3f' : idx === 1 ? '#d4a64c' : '#5ea67c'}
              roughness={0.4}
            />
          </mesh>
        ))}
        {/* Minimal URL pill bar */}
        <mesh position={[0.06, spec.bodyH * 0.5 - 0.09, spec.depth * 0.5 + 0.004]}>
          <planeGeometry args={[1.15, 0.055]} />
          <meshStandardMaterial color="#1d1c1a" roughness={0.6} />
        </mesh>
        {renderArtwork(spec.artOffsetZ, false)}
        {renderArtwork(-spec.artOffsetZ, true)}
      </group>
    );
  }

  if (frameStyle === 'phone') {
    return (
      <group>
        {/* Metallic chassis */}
        <RoundedBox
          args={[spec.bodyW, spec.bodyH, spec.depth]}
          radius={safeRadius}
          smoothness={6}
        >
          <meshStandardMaterial color="#383633" roughness={0.28} metalness={0.78} />
        </RoundedBox>
        {/* Dark front glass bezel */}
        <RoundedBox
          args={[spec.bodyW - 0.05, spec.bodyH - 0.05, 0.016]}
          radius={Math.max(0.06, safeRadius - 0.02)}
          smoothness={4}
          position={[0, 0, spec.depth * 0.5 - 0.004]}
        >
          <meshStandardMaterial color="#111110" roughness={0.2} metalness={0.2} />
        </RoundedBox>
        {/* Subtle camera pill cutout */}
        <RoundedBox
          args={[0.24, 0.048, 0.012]}
          radius={0.02}
          smoothness={2}
          position={[0, spec.bodyH * 0.5 - 0.13, spec.depth * 0.5 + 0.006]}
        >
          <meshStandardMaterial color="#0b0b0a" roughness={0.1} metalness={0.4} />
        </RoundedBox>
        {/* Side power button accent */}
        <mesh position={[spec.bodyW * 0.5 + 0.008, 0.35, 0]}>
          <boxGeometry args={[0.016, 0.24, 0.026]} />
          <meshStandardMaterial color="#514e48" roughness={0.3} metalness={0.8} />
        </mesh>
        {renderArtwork(spec.artOffsetZ, false)}
        {/* Minimal rear camera bump */}
        <RoundedBox
          args={[0.38, 0.38, 0.032]}
          radius={0.06}
          smoothness={4}
          position={[-0.28, spec.bodyH * 0.5 - 0.34, -spec.depth * 0.5 - 0.012]}
        >
          <meshStandardMaterial color="#2a2926" roughness={0.3} metalness={0.7} />
        </RoundedBox>
      </group>
    );
  }

  if (frameStyle === 'polaroid') {
    return (
      <group>
        <RoundedBox
          args={[spec.bodyW, spec.bodyH, spec.depth]}
          radius={safeRadius}
          smoothness={2}
        >
          <meshStandardMaterial color="#f6f4ee" roughness={0.88} metalness={0} />
        </RoundedBox>
        {renderArtwork(spec.artOffsetZ, false)}
        {/* Matte cardboard back */}
        <mesh position={[0, 0, -spec.depth * 0.5 - 0.002]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[spec.bodyW - 0.06, spec.bodyH - 0.06]} />
          <meshStandardMaterial color="#dedad0" roughness={0.94} metalness={0} />
        </mesh>
      </group>
    );
  }

  // Default: flat clean print
  return (
    <group>
      <RoundedBox
        args={[spec.bodyW, spec.bodyH, spec.depth]}
        radius={safeRadius}
        smoothness={3}
      >
        <meshStandardMaterial color="#e6e4dd" roughness={0.55} metalness={0.05} />
      </RoundedBox>
      {renderArtwork(spec.artOffsetZ, false)}
      {renderArtwork(-spec.artOffsetZ, true)}
    </group>
  );
}
