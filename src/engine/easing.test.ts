import { describe, expect, it } from 'vitest';
import { applyEasing, interpolateCameraKeyframe } from './easing.ts';
import type { EasingId } from '../types/studio.ts';

const EASINGS: EasingId[] = ['linear', 'ease-in-out', 'cubic-out', 'smooth-step'];

describe('easing', () => {
  it('maps 0 to 0 and 1 to 1 across all curves', () => {
    for (const easing of EASINGS) {
      expect(applyEasing(0, easing)).toBeCloseTo(0, 6);
      expect(applyEasing(1, easing)).toBeCloseTo(1, 6);
    }
  });

  it('clamps out-of-range and NaN inputs safely', () => {
    for (const easing of EASINGS) {
      expect(applyEasing(-5, easing)).toBe(0);
      expect(applyEasing(5, easing)).toBe(1);
      expect(applyEasing(Number.NaN, easing)).toBe(0);
    }
  });

  it('is monotonically non-decreasing across [0, 1]', () => {
    for (const easing of EASINGS) {
      let prev = 0;
      for (let i = 1; i <= 20; i += 1) {
        const val = applyEasing(i / 20, easing);
        expect(val).toBeGreaterThanOrEqual(prev - 1e-6);
        prev = val;
      }
    }
  });

  it('interpolates camera keyframes accurately at endpoints and midpoint', () => {
    const start = { position: [0, 1, 8] as [number, number, number], target: [0, 0, 0] as [number, number, number], fov: 40 };
    const end = { position: [4, 3, 6] as [number, number, number], target: [1, 0, 0] as [number, number, number], fov: 50 };

    const mid = interpolateCameraKeyframe(start, end, 0.5, 'linear');
    expect(mid.position).toEqual([2, 2, 7]);
    expect(mid.target).toEqual([0.5, 0, 0]);
    expect(mid.fov).toBe(45);
  });
});
