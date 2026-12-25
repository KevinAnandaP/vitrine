import { describe, expect, it } from 'vitest';
import { computeRmsEnvelope, sampleAudioEnvelope } from './audioAnalyzer.ts';

describe('audioAnalyzer', () => {
  it('returns empty array for empty PCM buffer', () => {
    expect(computeRmsEnvelope(new Float32Array(0), 100)).toEqual([]);
  });

  it('normalizes peaks to [0, 1] range', () => {
    const samples = new Float32Array(1000);
    for (let i = 0; i < 1000; i += 1) {
      samples[i] = i < 500 ? 0.1 : Math.sin(i * 0.1) * 0.8;
    }
    const env = computeRmsEnvelope(samples, 20);
    expect(env).toHaveLength(20);
    for (const v of env) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(env[18] ?? 0).toBeGreaterThan(env[2] ?? 0);
  });

  it('samples and wraps progress safely', () => {
    const env = [0, 0.5, 1];
    expect(sampleAudioEnvelope(env, 0)).toBeCloseTo(0, 5);
    expect(sampleAudioEnvelope(env, 0.5)).toBeCloseTo(0.5, 5);
    expect(sampleAudioEnvelope(env, 0.75)).toBeCloseTo(0.75, 5);
    expect(sampleAudioEnvelope(env, Number.NaN)).toBe(0);
  });
});
