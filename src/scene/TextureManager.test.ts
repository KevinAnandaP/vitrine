import { describe, expect, it } from 'vitest';
import { computeAspectFitUV } from './TextureManager.ts';

describe('computeAspectFitUV', () => {
  it('returns identity repeat/offset when aspects match', () => {
    const res = computeAspectFitUV(800, 1000, 1.6, 2.0, 'cover');
    expect(res.repeat[0]).toBeCloseTo(1, 5);
    expect(res.repeat[1]).toBeCloseTo(1, 5);
    expect(res.offset[0]).toBeCloseTo(0, 5);
    expect(res.offset[1]).toBeCloseTo(0, 5);
  });

  it('crops horizontally for wide images in cover mode', () => {
    const res = computeAspectFitUV(1600, 900, 1, 1, 'cover');
    expect(res.repeat[0]).toBeCloseTo(9 / 16, 5);
    expect(res.repeat[1]).toBeCloseTo(1, 5);
    expect(res.offset[0]).toBeCloseTo((1 - 9 / 16) / 2, 5);
  });

  it('letterboxes wide images in contain mode', () => {
    const res = computeAspectFitUV(1600, 900, 1, 1, 'contain');
    expect(res.repeat[0]).toBeCloseTo(1, 5);
    expect(res.repeat[1]).toBeCloseTo(16 / 9, 5);
    expect(res.offset[1]).toBeCloseTo((1 - 16 / 9) / 2, 5);
  });
});
