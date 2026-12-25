import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { computeAspectFitUV, textureCache } from './TextureManager.ts';
import type { FrameStyleId, SlideItem } from '../types/studio.ts';

interface FrameMeshProps {
  slide: SlideItem;
  frameStyle: FrameStyleId;
  frameFit: 'cover' | 'contain';
  frameRadius: number;
  frameTint?: string;
}

interface FrameGeometrySpec {
  artW: number;
  artH: number;
  bodyW: number;
  bodyH: number;
  depth: number;
  artOffsetX: number;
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
        artOffsetX: 0,
        artOffsetY: 0,
        artOffsetZ: 0.022,
      };
    case 'glass-slab':
      return {
        artW: 1.54,
        artH: 1.94,
        bodyW: 1.74,
        bodyH: 2.14,
        depth: 0.14,
        artOffsetX: 0,
        artOffsetY: 0,
        artOffsetZ: 0.015,
      };
    case 'browser':
      return {
        artW: 2.1,
        artH: 1.32,
        bodyW: 2.22,
        bodyH: 1.56,
        depth: 0.06,
        artOffsetX: 0,
        artOffsetY: -0.075,
        artOffsetZ: 0.038,
      };
    case 'phone':
      return {
        artW: 1.04,
        artH: 2.16,
        bodyW: 1.18,
        bodyH: 2.34,
        depth: 0.11,
        artOffsetX: 0,
        artOffsetY: 0,
        // Chassis front = +0.055, bezel front = +0.061, screen = +0.068, camera island = +0.073
        artOffsetZ: 0.068,
      };
    case 'polaroid':
      return {
        artW: 1.48,
        artH: 1.52,
        bodyW: 1.74,
        bodyH: 2.16,
        depth: 0.04,
        artOffsetX: 0,
        artOffsetY: 0.18,
        artOffsetZ: 0.026,
      };
    case 'tablet':
      return {
        artW: 2.06,
        artH: 1.38,
        bodyW: 2.26,
        bodyH: 1.58,
        depth: 0.072,
        artOffsetX: 0,
        artOffsetY: 0,
        // Chassis front = +0.036, bezel front = +0.042, screen = +0.049
        artOffsetZ: 0.049,
      };
    case 'vinyl-sleeve':
      return {
        artW: 1.76,
        artH: 1.76,
        bodyW: 1.82,
        bodyH: 1.82,
        depth: 0.056,
        artOffsetX: -0.18,
        artOffsetY: 0,
        artOffsetZ: 0.034,
      };
    case 'framed-poster':
      return {
        artW: 1.34,
        artH: 1.74,
        bodyW: 1.84,
        bodyH: 2.24,
        depth: 0.088,
        artOffsetX: 0,
        artOffsetY: 0,
        artOffsetZ: 0.054,
      };
  }
}

function createRoundedRectGeometry(
  width: number,
  height: number,
  radius: number,
  depth: number,
): THREE.ExtrudeGeometry {
  // Three.js r175 drops front/back cap triangles when bevelEnabled is false; use a 1mm bevel compensated into dimensions.
  const bevel = Math.min(0.0015, depth * 0.15);
  const innerW = Math.max(0.01, width - bevel * 2);
  const innerH = Math.max(0.01, height - bevel * 2);
  const innerD = Math.max(0.001, depth - bevel * 2);
  const hw = innerW / 2;
  const hh = innerH / 2;
  const r = Math.max(0.004, Math.min(radius, hw - 0.004, hh - 0.004));

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: innerD,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 12,
  });
  // Center strictly along Z so front face is exactly +depth/2 and back face is -depth/2.
  geom.translate(0, 0, -innerD / 2);
  geom.computeVertexNormals();
  return geom;
}

interface RoundedSlabProps {
  width: number;
  height: number;
  depth: number;
  radius: number;
  position?: [number, number, number];
  renderOrder?: number;
  children: React.ReactNode;
}

function RoundedSlab({
  width,
  height,
  depth,
  radius,
  position = [0, 0, 0],
  renderOrder,
  children,
}: RoundedSlabProps) {
  const geometry = useMemo(
    () => createRoundedRectGeometry(width, height, radius, depth),
    [width, height, radius, depth],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh geometry={geometry} position={position} renderOrder={renderOrder}>
      {children}
    </mesh>
  );
}

export function FrameMesh({
  slide,
  frameStyle,
  frameFit,
  frameRadius,
  frameTint,
}: FrameMeshProps) {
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

  const safeRadius = Math.max(0.01, Math.min(0.2, frameRadius));
  const chassisColor = frameTint || '#2c2a27';

  const renderArtwork = (zOffset: number, flipBack = false) => (
    <group
      position={[spec.artOffsetX, spec.artOffsetY, zOffset]}
      rotation={[0, flipBack ? Math.PI : 0, 0]}
    >
      {frameFit === 'contain' && (
        <mesh position={[0, 0, -0.002]}>
          <planeGeometry args={[spec.artW, spec.artH]} />
          <meshStandardMaterial
            color={frameStyle === 'polaroid' || frameStyle === 'framed-poster' ? '#f2efe7' : '#1b1a18'}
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
            roughness={frameStyle === 'polaroid' || frameStyle === 'framed-poster' ? 0.56 : 0.34}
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
          <meshStandardMaterial color={chassisColor} roughness={0.45} metalness={0.35} />
        </mesh>
        <group renderOrder={1}>
          {renderArtwork(0.015, false)}
          {renderArtwork(-0.015, true)}
        </group>
        <RoundedSlab
          width={spec.bodyW}
          height={spec.bodyH}
          depth={spec.depth}
          radius={Math.max(0.04, safeRadius)}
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
        </RoundedSlab>
      </group>
    );
  }

  if (frameStyle === 'browser') {
    return (
      <group>
        <RoundedSlab
          width={spec.bodyW}
          height={spec.bodyH}
          depth={spec.depth}
          radius={Math.min(0.1, Math.max(0.03, safeRadius))}
        >
          <meshStandardMaterial color={chassisColor} roughness={0.42} metalness={0.35} />
        </RoundedSlab>
        <mesh position={[0, spec.bodyH * 0.5 - 0.09, spec.depth * 0.5 + 0.004]}>
          <planeGeometry args={[spec.bodyW - 0.08, 0.12]} />
          <meshStandardMaterial color="#34322e" roughness={0.5} metalness={0.15} />
        </mesh>
        {[-0.96, -0.87, -0.78].map((x, idx) => (
          <mesh key={idx} position={[x, spec.bodyH * 0.5 - 0.09, spec.depth * 0.5 + 0.008]}>
            <circleGeometry args={[0.022, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? '#d95a3f' : idx === 1 ? '#d4a64c' : '#5ea67c'}
              roughness={0.4}
            />
          </mesh>
        ))}
        <mesh position={[0.06, spec.bodyH * 0.5 - 0.09, spec.depth * 0.5 + 0.007]}>
          <planeGeometry args={[1.15, 0.055]} />
          <meshStandardMaterial color="#1d1c1a" roughness={0.6} />
        </mesh>
        {renderArtwork(spec.artOffsetZ, false)}
        {renderArtwork(-spec.artOffsetZ, true)}
      </group>
    );
  }

  if (frameStyle === 'phone') {
    const phoneCorner = Math.max(0.12, Math.min(0.2, safeRadius + 0.08));
    const frontZ = spec.depth * 0.5;
    return (
      <group>
        {/* Flat-faced extruded aluminum chassis eliminates pillow distortion and z-fighting. */}
        <RoundedSlab
          width={spec.bodyW}
          height={spec.bodyH}
          depth={spec.depth}
          radius={phoneCorner}
        >
          <meshStandardMaterial color={chassisColor} roughness={0.3} metalness={0.72} />
        </RoundedSlab>
        {/* Recessed flat black front glass bezel sits 6mm clear in front of chassis. */}
        <RoundedSlab
          width={spec.bodyW - 0.055}
          height={spec.bodyH - 0.055}
          depth={0.006}
          radius={Math.max(0.09, phoneCorner - 0.03)}
          position={[0, 0, frontZ + 0.003]}
        >
          <meshStandardMaterial color="#0f0f0e" roughness={0.22} metalness={0.18} />
        </RoundedSlab>
        {/* Artwork sits strictly clear in front of bezel (+0.068 vs +0.061). */}
        {renderArtwork(spec.artOffsetZ, false)}
        {/* Minimal front camera pill sits clear above the artwork (+0.073). */}
        <RoundedSlab
          width={0.24}
          height={0.05}
          depth={0.004}
          radius={0.025}
          position={[0, spec.bodyH * 0.5 - 0.16, spec.artOffsetZ + 0.006]}
        >
          <meshStandardMaterial color="#080807" roughness={0.12} metalness={0.3} />
        </RoundedSlab>
        {/* Side power button */}
        <mesh position={[spec.bodyW * 0.5 + 0.01, 0.35, 0]}>
          <boxGeometry args={[0.02, 0.24, 0.032]} />
          <meshStandardMaterial color="#58554f" roughness={0.32} metalness={0.78} />
        </mesh>
        {/* Rear matte glass backplate & camera module with zero overlap */}
        <RoundedSlab
          width={spec.bodyW - 0.055}
          height={spec.bodyH - 0.055}
          depth={0.004}
          radius={Math.max(0.09, phoneCorner - 0.03)}
          position={[0, 0, -frontZ - 0.002]}
        >
          <meshStandardMaterial color={chassisColor} roughness={0.55} metalness={0.25} />
        </RoundedSlab>
        <RoundedSlab
          width={0.42}
          height={0.42}
          depth={0.022}
          radius={0.08}
          position={[-0.25, spec.bodyH * 0.5 - 0.34, -frontZ - 0.015]}
        >
          <meshStandardMaterial color="#1f1e1c" roughness={0.3} metalness={0.65} />
        </RoundedSlab>
        {[
          [-0.34, spec.bodyH * 0.5 - 0.25],
          [-0.16, spec.bodyH * 0.5 - 0.25],
          [-0.34, spec.bodyH * 0.5 - 0.43],
        ].map(([x, y], idx) => (
          <mesh key={idx} position={[x ?? 0, y ?? 0, -frontZ - 0.028]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[0.068, 20]} />
            <meshStandardMaterial color="#0b0c0e" roughness={0.1} metalness={0.8} />
          </mesh>
        ))}
      </group>
    );
  }

  if (frameStyle === 'tablet') {
    const tabCorner = Math.max(0.08, Math.min(0.14, safeRadius + 0.04));
    const frontZ = spec.depth * 0.5;
    return (
      <group>
        <RoundedSlab width={spec.bodyW} height={spec.bodyH} depth={spec.depth} radius={tabCorner}>
          <meshStandardMaterial color={chassisColor} roughness={0.32} metalness={0.68} />
        </RoundedSlab>
        <RoundedSlab
          width={spec.bodyW - 0.08}
          height={spec.bodyH - 0.08}
          depth={0.006}
          radius={Math.max(0.05, tabCorner - 0.03)}
          position={[0, 0, frontZ + 0.003]}
        >
          <meshStandardMaterial color="#10100f" roughness={0.22} metalness={0.16} />
        </RoundedSlab>
        {renderArtwork(spec.artOffsetZ, false)}
        <mesh position={[0, spec.bodyH * 0.5 - 0.058, spec.artOffsetZ + 0.004]}>
          <circleGeometry args={[0.018, 16]} />
          <meshStandardMaterial color="#2a2d30" roughness={0.2} metalness={0.5} />
        </mesh>
        <mesh position={[spec.bodyW * 0.5 - 0.25, spec.bodyH * 0.5 - 0.25, -frontZ - 0.006]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.075, 20]} />
          <meshStandardMaterial color="#1a1917" roughness={0.28} metalness={0.7} />
        </mesh>
      </group>
    );
  }

  if (frameStyle === 'vinyl-sleeve') {
    return (
      <group>
        {/* Grooved black vinyl disc peeking out from the right side of the sleeve */}
        <group position={[0.42, 0, -0.008]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.84, 0.84, 0.018, 48]} />
            <meshStandardMaterial color="#121211" roughness={0.28} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <circleGeometry args={[0.28, 32]} />
            <meshStandardMaterial color="#b63d24" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <circleGeometry args={[0.035, 16]} />
            <meshStandardMaterial color="#f4f3ee" roughness={0.5} />
          </mesh>
        </group>
        {/* Square cardboard album sleeve */}
        <RoundedSlab
          width={spec.bodyW}
          height={spec.bodyH}
          depth={spec.depth}
          radius={0.025}
          position={[spec.artOffsetX, 0, 0]}
        >
          <meshStandardMaterial color={frameTint || '#e7e3da'} roughness={0.85} metalness={0} />
        </RoundedSlab>
        {renderArtwork(spec.artOffsetZ, false)}
        {renderArtwork(-spec.artOffsetZ, true)}
      </group>
    );
  }

  if (frameStyle === 'framed-poster') {
    return (
      <group>
        {/* Outer gallery frame molding */}
        <RoundedSlab
          width={spec.bodyW}
          height={spec.bodyH}
          depth={spec.depth}
          radius={0.018}
        >
          <meshStandardMaterial color={chassisColor} roughness={0.62} metalness={0.08} />
        </RoundedSlab>
        {/* Recessed cream archival matting board */}
        <mesh position={[0, 0, spec.depth * 0.5 + 0.004]}>
          <planeGeometry args={[spec.bodyW - 0.16, spec.bodyH - 0.16]} />
          <meshStandardMaterial color="#f6f3eb" roughness={0.94} metalness={0} />
        </mesh>
        <mesh position={[0, 0, -spec.depth * 0.5 - 0.004]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[spec.bodyW - 0.14, spec.bodyH - 0.14]} />
          <meshStandardMaterial color="#d8d3c8" roughness={0.95} metalness={0} />
        </mesh>
        {renderArtwork(spec.artOffsetZ, false)}
      </group>
    );
  }

  if (frameStyle === 'polaroid') {
    return (
      <group>
        <RoundedSlab
          width={spec.bodyW}
          height={spec.bodyH}
          depth={spec.depth}
          radius={Math.min(0.04, safeRadius)}
        >
          <meshStandardMaterial color={frameTint || '#f6f4ee'} roughness={0.88} metalness={0} />
        </RoundedSlab>
        {renderArtwork(spec.artOffsetZ, false)}
        <mesh position={[0, 0, -spec.depth * 0.5 - 0.004]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[spec.bodyW - 0.06, spec.bodyH - 0.06]} />
          <meshStandardMaterial color="#dedad0" roughness={0.94} metalness={0} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <RoundedSlab
        width={spec.bodyW}
        height={spec.bodyH}
        depth={spec.depth}
        radius={Math.min(0.16, safeRadius)}
      >
        <meshStandardMaterial color={frameTint || '#e6e4dd'} roughness={0.55} metalness={0.05} />
      </RoundedSlab>
      {renderArtwork(spec.artOffsetZ, false)}
      {renderArtwork(-spec.artOffsetZ, true)}
    </group>
  );
}
