import type { CardTransform, LayoutParams, LayoutPresetId } from '../types/studio.ts';

const DEG_TO_RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function normalizeProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return ((progress % 1) + 1) % 1;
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

  switch (preset) {
    case 'carousel-drum': {
      const effectiveRadius = count === 1 ? 0 : radius;
      const theta = (TAU * safeIndex) / count + TAU * phase;
      const x = Math.sin(theta) * effectiveRadius;
      const z = Math.cos(theta) * effectiveRadius;
      const y = spread * 0.25 * Math.sin(theta * 2);
      return {
        position: [x, y, z],
        rotation: [tiltRad * 0.35, theta, 0],
        scale: baseScale,
      };
    }

    case 'orbit-wave': {
      const effectiveRadius = count === 1 ? 0 : radius * 1.05;
      const theta = (TAU * safeIndex) / count + TAU * phase;
      const x = Math.cos(theta) * effectiveRadius;
      const z = Math.sin(theta) * effectiveRadius * 0.72;
      const wavePhase = theta * 2 + (TAU * safeIndex) / Math.max(1, count);
      const y = Math.sin(wavePhase) * Math.max(0.35, spread * 0.85);
      const bank = Math.cos(wavePhase) * 0.22;
      return {
        position: [x, y, z],
        rotation: [tiltRad * 0.4 + bank, -theta + Math.PI * 0.5, bank * 0.6],
        scale: baseScale * (0.9 + 0.12 * (Math.sin(theta) * 0.5 + 0.5)),
      };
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
      return {
        position: [x, y, z],
        rotation: [tiltRad * 0.25, -normalizedX * 0.38, 0],
        scale: baseScale * (1 - Math.abs(normalizedX) * 0.14),
      };
    }

    case 'deck-stack': {
      const depthGap = 0.22 + spread * 0.2;
      const stepFloat = ((phase * count) % count + count) % count;
      const slot = ((safeIndex - stepFloat) % count + count) % count;

      // Active front card lifts, swings out, and loops smoothly to the back of the stack.
      if (count > 1 && slot > count - 1) {
        const t = count - slot; // 0 -> 1 as card moves from front to back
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
        return {
          position: [x, y, z],
          rotation: [tiltRad * 0.3, spinY, rotZ],
          scale: baseScale * (1 + (backScale - 1) * ease),
        };
      }

      const depthIndex = slot;
      const fanX = Math.sin(depthIndex * 0.65) * spread * 0.18;
      const fanY = depthIndex * 0.08 * (1 + spread * 0.25);
      const z = -depthIndex * depthGap;
      const fanRotZ = (depthIndex % 2 === 0 ? 1 : -1) * Math.min(0.18, depthIndex * 0.025 * (0.6 + spread * 0.4));
      return {
        position: [fanX, fanY, z],
        rotation: [tiltRad * 0.3, 0, fanRotZ],
        scale: baseScale * Math.max(0.7, 1 - depthIndex * 0.025),
      };
    }

    case 'sphere-cluster': {
      if (count === 1) {
        return {
          position: [0, 0, 0],
          rotation: [tiltRad * 0.3, TAU * phase, 0],
          scale: baseScale,
        };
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
      return {
        position: [x, y0, z],
        rotation: [pitch, yaw, 0],
        scale: baseScale * 0.78,
      };
    }
  }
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
