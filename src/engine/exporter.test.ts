import { describe, expect, it } from 'vitest';
import { getExportDimensions } from '../types/studio.ts';
import { computeBitrate } from './exporter.ts';

describe('export dimension & bitrate math', () => {
  it('returns even dimensions required by H.264 for all aspect ratios', () => {
    for (const aspect of ['1:1', '16:9', '9:16', '4:5'] as const) {
      for (const res of ['720p', '1080p'] as const) {
        const dims = getExportDimensions(aspect, res);
        expect(dims.width % 2).toBe(0);
        expect(dims.height % 2).toBe(0);
        expect(dims.width).toBeGreaterThanOrEqual(720);
        expect(dims.height).toBeGreaterThanOrEqual(720);
      }
    }
  });

  it('produces exact standard 1080p dimensions', () => {
    expect(getExportDimensions('1:1', '1080p')).toEqual({ width: 1080, height: 1080 });
    expect(getExportDimensions('16:9', '1080p')).toEqual({ width: 1920, height: 1080 });
    expect(getExportDimensions('9:16', '1080p')).toEqual({ width: 1080, height: 1920 });
    expect(getExportDimensions('4:5', '1080p')).toEqual({ width: 1080, height: 1350 });
  });

  it('scales bitrate upward for 1080p60 vs 720p30', () => {
    const low = computeBitrate(720, 720, 30);
    const high = computeBitrate(1920, 1080, 60);
    expect(high).toBeGreaterThan(low);
  });
});
