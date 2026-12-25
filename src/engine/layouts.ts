import type { CardTransform, LayoutParams, LayoutPresetId } from '../types/studio.ts';

const DEG_TO_RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function normalizeProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return ((progress % 1) + 1) % 1;
}

function applyAmbientMotion(
  transform: CardTransform,
  index: number,
  progress: number,
  params: LayoutParams,
): CardTransform {
  const intensity = Math.max(0, Math.min(1, params.motionIntensity ?? 0));
  if (params.ambientMotion === 'none' || intensity <= 0.001) {
    return transform;
  }

  const wave = Math.sin(TAU * progress + index * 1.15);
  const wave2 = Math.cos(TAU * progress + index * 0.9);
  const [x, y, z] = transform.position;
  const [rx, ry, rz] = transform.rotation;

  switch (params.ambientMotion) {
    case 'float':
      return {
        position: [x, y + wave * 0.28 * intensity, z],
        rotation: [rx, ry, rz],
        scale: transform.scale,
      };
    case 'breathe':
      return {
        position: [x, y, z],
        rotation: [rx, ry, rz],
        scale: transform.scale * (1 + wave * 0.09 * intensity),
      };
    case 'sway':
      return {
        position: [x, y, z],
        rotation: [rx + wave2 * 0.08 * intensity, ry, rz + wave * 0.12 * intensity],
        scale: transform.scale,
      };
  }
}

/**
 * Pure deterministic layout evaluator shared by live preview and frame-by-frame MP4 export.
 * When `params.speed` is an integer, progress 0 and progress 1 evaluate identically for seamless loops.
 */
export function evaluateCardTransform(
  preset: LayoutPresetId,
  index: number,
  count: number,
  progress: number,
  params: LayoutParams,
): CardTransform {
  if (count <= 0) {
    return { position: [0, 0, 0], rotation: [0, 0, 0], scale: 0 };
  }

  const p = normalizeProgress(progress);
  const safeIndex = Math.max(0, Math.min(index, count - 1));
  const baseScale = Math.max(0.2, params.cardScale);
  const radius = Math.max(0.8, params.radius);
  const spread = Math.max(0, params.spread);
  const tiltRad = params.tilt * DEG_TO_RAD;
  const phase = p * params.speed;

  let base: CardTransform;

  switch (preset) {
    case 'carousel-drum': {
      const effectiveRadius = count === 1 ? 0 : radius;
      const theta = (TAU * safeIndex) / count + TAU * phase;
      const x = Math.sin(theta) * effectiveRadius;
      const z = Math.cos(theta) * effectiveRadius;
      const y = spread * 0.25 * Math.sin(theta * 2);
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.35, theta, 0],
        scale: baseScale,
      };
      break;
    }

    case 'orbit-wave': {
      const effectiveRadius = count === 1 ? 0 : radius * 1.05;
      const theta = (TAU * safeIndex) / count + TAU * phase;
      const x = Math.cos(theta) * effectiveRadius;
      const z = Math.sin(theta) * effectiveRadius * 0.72;
      const wavePhase = theta * 2 + (TAU * safeIndex) / Math.max(1, count);
      const y = Math.sin(wavePhase) * Math.max(0.35, spread * 0.85);
      const bank = Math.cos(wavePhase) * 0.22;
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.4 + bank, -theta + Math.PI * 0.5, bank * 0.6],
        scale: baseScale * (0.9 + 0.12 * (Math.sin(theta) * 0.5 + 0.5)),
      };
      break;
    }

    case 'gallery-wall': {
      const spacing = Math.max(1.85, (1.55 + spread * 0.85) * Math.max(0.85, baseScale * 0.82));
      const totalWidth = Math.max(spacing, count * spacing);
      const rawOffset = safeIndex * spacing - phase * totalWidth;
      let x = ((rawOffset % totalWidth) + totalWidth) % totalWidth;
      if (x > totalWidth / 2) x -= totalWidth;
      const normalizedX = totalWidth > 0 ? x / (totalWidth / 2) : 0;
      const z = -Math.pow(Math.abs(normalizedX), 1.6) * (radius * 0.45);
      const y = Math.sin(normalizedX * Math.PI * 0.5) * spread * 0.15;
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.25, -normalizedX * 0.38, 0],
        scale: baseScale * (1 - Math.abs(normalizedX) * 0.14),
      };
      break;
    }

    case 'deck-stack': {
      const depthGap = 0.22 + spread * 0.2;
      const stepFloat = ((phase * count) % count + count) % count;
      const slot = ((safeIndex - stepFloat) % count + count) % count;

      if (count > 1 && slot > count - 1) {
        const t = count - slot;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const backIndex = count - 1;
        const backFanX = Math.sin(backIndex * 0.65) * spread * 0.18;
        const backFanY = backIndex * 0.08 * (1 + spread * 0.25);
        const backRotZ =
          (backIndex % 2 === 0 ? 1 : -1) *
          Math.min(0.18, backIndex * 0.025 * (0.6 + spread * 0.4));
        const arc = Math.sin(ease * Math.PI);
        const x = backFanX * ease + arc * (radius * 0.82);
        const y = backFanY * ease + arc * (0.35 + spread * 0.25);
        const z = -ease * backIndex * depthGap;
        const spinY = arc * -0.55;
        const rotZ = backRotZ * ease + arc * -0.14;
        const backScale = Math.max(0.7, 1 - backIndex * 0.025);
        base = {
          position: [x, y, z],
          rotation: [tiltRad * 0.3, spinY, rotZ],
          scale: baseScale * (1 + (backScale - 1) * ease),
        };
        break;
      }

      const depthIndex = slot;
      const fanX = Math.sin(depthIndex * 0.65) * spread * 0.18;
      const fanY = depthIndex * 0.08 * (1 + spread * 0.25);
      const z = -depthIndex * depthGap;
      const fanRotZ = (depthIndex % 2 === 0 ? 1 : -1) * Math.min(0.18, depthIndex * 0.025 * (0.6 + spread * 0.4));
      base = {
        position: [fanX, fanY, z],
        rotation: [tiltRad * 0.3, 0, fanRotZ],
        scale: baseScale * Math.max(0.7, 1 - depthIndex * 0.025),
      };
      break;
    }

    case 'sphere-cluster': {
      if (count === 1) {
        base = {
          position: [0, 0, 0],
          rotation: [tiltRad * 0.3, TAU * phase, 0],
          scale: baseScale,
        };
        break;
      }
      const sphereRadius = Math.max(1.4, radius * 0.82);
      const yUnit = 1 - (2 * (safeIndex + 0.5)) / count;
      const radial = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const baseTheta = GOLDEN_ANGLE * safeIndex;
      const rotY = TAU * phase;

      const x0 = Math.cos(baseTheta) * radial * sphereRadius;
      const y0 = yUnit * sphereRadius * (0.75 + spread * 0.2);
      const z0 = Math.sin(baseTheta) * radial * sphereRadius;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x = x0 * cosY + z0 * sinY;
      const z = -x0 * sinY + z0 * cosY;

      const yaw = Math.atan2(x, z);
      const pitch = -Math.asin(Math.max(-1, Math.min(1, yUnit * 0.65))) + tiltRad * 0.25;
      base = {
        position: [x, y0, z],
        rotation: [pitch, yaw, 0],
        scale: baseScale * 0.78,
      };
      break;
    }

    case 'helix-ribbon': {
      const effectiveRadius = count === 1 ? 0 : radius * 0.88;
      const theta = (TAU * safeIndex) / count + TAU * phase;
      const verticalSpan = 1.6 + spread * 1.45;
      // Seamless vertical wave wraps around cylinder twice per cycle.
      const strandOffset = safeIndex % 2 === 0 ? 1 : -1;
      const x = Math.sin(theta) * effectiveRadius;
      const z = Math.cos(theta) * effectiveRadius;
      const y = Math.sin(theta * 2) * (verticalSpan * 0.42) * strandOffset * 0.65;
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.3 + Math.cos(theta * 2) * 0.14, theta, strandOffset * 0.08],
        scale: baseScale * 0.86,
      };
      break;
    }

    case 'cascade-fall': {
      const totalSpanX = Math.max(2.6, count * (0.95 + spread * 0.35));
      const slot = ((safeIndex / count + phase) % 1 + 1) % 1;
      const centered = slot - 0.5;
      const x = centered * totalSpanX;
      const y = Math.sin(centered * Math.PI * 2) * (0.55 + spread * 0.45) - centered * 1.1;
      const z = -Math.abs(centered) * (radius * 0.85);
      const edgeFade = Math.max(0.65, 1 - Math.abs(centered) * 0.55);
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.3, -centered * 0.75, centered * -0.18],
        scale: baseScale * edgeFade * 0.9,
      };
      break;
    }

    case 'tilted-arc': {
      const arcRadius = Math.max(2.4, radius * 1.35);
      const slot = ((safeIndex / count + phase) % 1 + 1) % 1;
      const angle = (slot - 0.5) * Math.PI * 1.45;
      const x = Math.sin(angle) * arcRadius;
      const z = Math.cos(angle) * arcRadius - arcRadius * 0.85;
      const y = Math.sin(angle * 2) * (0.35 + spread * 0.35);
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.45, angle * 0.9, Math.sin(angle) * -0.1],
        scale: baseScale * (0.76 + Math.cos(angle) * 0.24),
      };
      break;
    }

    case 'accordion-fold': {
      const panelWidth = Math.max(1.2, (1.1 + spread * 0.4) * Math.max(0.8, baseScale * 0.85));
      const breath = 0.5 + 0.5 * Math.sin(TAU * phase);
      const foldAngle = (0.18 + breath * 0.72) * (safeIndex % 2 === 0 ? 1 : -1);
      const centerOffset = safeIndex - (count - 1) / 2;
      const compressedStep = panelWidth * Math.cos(Math.abs(foldAngle));
      const x = centerOffset * compressedStep;
      const z = (safeIndex % 2 === 0 ? 1 : -1) * Math.sin(Math.abs(foldAngle)) * (panelWidth * 0.38);
      const y = Math.sin(TAU * phase + safeIndex * 0.6) * (0.12 * spread);
      base = {
        position: [x, y, z],
        rotation: [tiltRad * 0.3, foldAngle, 0],
        scale: baseScale * 0.86,
      };
      break;
    }
  }

  return applyAmbientMotion(base, safeIndex, p, params);
}

export function evaluateAllCards(
  preset: LayoutPresetId,
  count: number,
  progress: number,
  params: LayoutParams,
): CardTransform[] {
  const results: CardTransform[] = [];
  for (let i = 0; i < count; i += 1) {
    results.push(evaluateCardTransform(preset, i, count, progress, params));
  }
  return results;
}
