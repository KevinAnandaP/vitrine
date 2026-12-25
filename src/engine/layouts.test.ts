import { describe, expect, it } from 'vitest';
import { evaluateAllCards, evaluateCardTransform } from './layouts.ts';
import type { LayoutParams, LayoutPresetId } from '../types/studio.ts';

const PRESETS: LayoutPresetId[] = [
  'carousel-drum',
  'orbit-wave',
  'gallery-wall',
  'deck-stack',
  'sphere-cluster',
  'helix-ribbon',
  'cascade-fall',
  'tilted-arc',
  'accordion-fold',
];

const BASE_PARAMS: LayoutParams = {
  speed: 1,
  tilt: 8,
  cardScale: 1,
  radius: 3.1,
  spread: 0.7,
  ambientMotion: 'none',
  motionIntensity: 0.4,
};

function assertFiniteTransform(value: ReturnType<typeof evaluateCardTransform>) {
  for (const coord of value.position) {
    expect(Number.isFinite(coord)).toBe(true);
  }
  for (const rot of value.rotation) {
    expect(Number.isFinite(rot)).toBe(true);
  }
  expect(Number.isFinite(value.scale)).toBe(true);
}

describe('evaluateCardTransform', () => {
  it('handles zero slides safely', () => {
    for (const preset of PRESETS) {
      expect(evaluateAllCards(preset, 0, 0.25, BASE_PARAMS)).toEqual([]);
      const single = evaluateCardTransform(preset, 0, 0, 0.5, BASE_PARAMS);
      expect(single.scale).toBe(0);
    }
  });

  it('produces finite coordinates across counts 1, 3, 6, 20 for all 9 layouts', () => {
    for (const preset of PRESETS) {
      for (const count of [1, 3, 6, 20]) {
        for (const p of [0, 0.17, 0.5, 0.83, 1]) {
          const cards = evaluateAllCards(preset, count, p, BASE_PARAMS);
          expect(cards).toHaveLength(count);
          for (const card of cards) {
            assertFiniteTransform(card);
            expect(card.scale).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('closes loops seamlessly between progress 0 and 1 for integer speed', () => {
    for (const preset of PRESETS) {
      const start = evaluateAllCards(preset, 6, 0, { ...BASE_PARAMS, speed: 1 });
      const end = evaluateAllCards(preset, 6, 1, { ...BASE_PARAMS, speed: 1 });
      for (let i = 0; i < start.length; i += 1) {
        expect(end[i]?.position[0]).toBeCloseTo(start[i]?.position[0] ?? 0, 4);
        expect(end[i]?.position[1]).toBeCloseTo(start[i]?.position[1] ?? 0, 4);
        expect(end[i]?.position[2]).toBeCloseTo(start[i]?.position[2] ?? 0, 4);
        expect(end[i]?.scale).toBeCloseTo(start[i]?.scale ?? 0, 4);
      }
    }
  });

  it('applies ambient float, breathe, and sway modifiers deterministically', () => {
    const base = evaluateCardTransform('carousel-drum', 0, 6, 0.25, BASE_PARAMS);
    const floated = evaluateCardTransform('carousel-drum', 0, 6, 0.25, {
      ...BASE_PARAMS,
      ambientMotion: 'float',
      motionIntensity: 0.8,
    });
    const breathed = evaluateCardTransform('carousel-drum', 0, 6, 0.25, {
      ...BASE_PARAMS,
      ambientMotion: 'breathe',
      motionIntensity: 0.8,
    });
    const swayed = evaluateCardTransform('carousel-drum', 0, 6, 0.25, {
      ...BASE_PARAMS,
      ambientMotion: 'sway',
      motionIntensity: 0.8,
    });

    expect(floated.position[1]).not.toBeCloseTo(base.position[1], 4);
    expect(breathed.scale).not.toBeCloseTo(base.scale, 4);
    expect(swayed.rotation[2]).not.toBeCloseTo(base.rotation[2], 4);
  });

  it('places carousel drum cards equidistant on XZ plane', () => {
    const cards = evaluateAllCards('carousel-drum', 6, 0, {
      ...BASE_PARAMS,
      radius: 4,
      spread: 0,
    });
    for (const card of cards) {
      const dist = Math.hypot(card.position[0], card.position[2]);
      expect(dist).toBeCloseTo(4, 4);
    }
  });

  it('guards against NaN progress and negative speed', () => {
    const card = evaluateCardTransform('orbit-wave', 2, 6, Number.NaN, {
      ...BASE_PARAMS,
      speed: -1,
    });
    assertFiniteTransform(card);
  });
});
