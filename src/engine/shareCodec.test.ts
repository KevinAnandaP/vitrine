import { describe, expect, it } from 'vitest';
import {
  decodeShareState,
  encodeShareState,
  extractShareHashFromUrl,
  isSafeRemoteImageUrl,
  type SharePayload,
} from './shareCodec.ts';

const SAMPLE_PAYLOAD: SharePayload = {
  v: 1,
  title: 'Portfolio Reel',
  layoutPreset: 'orbit-wave',
  layoutParams: {
    speed: 1.5,
    tilt: 10,
    cardScale: 1.1,
    radius: 3.4,
    spread: 0.9,
    ambientMotion: 'float',
    motionIntensity: 0.6,
  },
  stage: {
    aspectRatio: '1:1',
    bgMode: 'gradient',
    backgroundColor: '#141413',
    backgroundColorEnd: '#2A2520',
    transparentBg: false,
    frameStyle: 'phone',
    frameFit: 'cover',
    frameRadius: 0.12,
    frameTint: '#383633',
    lighting: 'dark-chrome',
    enableBloom: false,
    enableFloorReflection: true,
  },
  camera: {
    start: { position: [0, 1, 8], target: [0, 0, 0], fov: 40 },
    end: { position: [3, 2, 6], target: [0, 0, 0], fov: 46 },
    easing: 'cubic-out',
    animatePath: true,
    autoOrbit: false,
    fov: 42,
  },
  durationSec: 8,
  overlayText: { title: 'Hello', subtitle: 'World', position: 'bottom-left' },
  slideUrls: ['https://example.com/a.png', 'javascript:alert(1)'],
};

describe('shareCodec', () => {
  it('round-trips valid payloads and strips unsafe URLs', () => {
    const encoded = encodeShareState(SAMPLE_PAYLOAD);
    const decoded = decodeShareState(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.layoutPreset).toBe('orbit-wave');
    expect(decoded?.stage.frameStyle).toBe('phone');
    expect(decoded?.title).toBe('Portfolio Reel');
    expect(decoded?.slideUrls).toEqual(['https://example.com/a.png']);
  });

  it('returns null for malformed or oversized hashes', () => {
    expect(decodeShareState('')).toBeNull();
    expect(decodeShareState('not-valid-base64!!!')).toBeNull();
    expect(decodeShareState('a'.repeat(20_000))).toBeNull();
  });

  it('rejects non-https image URLs', () => {
    expect(isSafeRemoteImageUrl('https://cdn.example.com/img.png')).toBe(true);
    expect(isSafeRemoteImageUrl('http://insecure.example.com/img.png')).toBe(false);
    expect(isSafeRemoteImageUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeRemoteImageUrl('data:image/svg+xml,<svg/>')).toBe(false);
  });

  it('extracts hash token cleanly', () => {
    expect(extractShareHashFromUrl('#v=abc_123-XYZ')).toBe('abc_123-XYZ');
    expect(extractShareHashFromUrl('#other=1')).toBeNull();
  });
});
