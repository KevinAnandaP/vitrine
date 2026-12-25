/** Computes a normalized, smoothed [0..1] amplitude envelope for beat-reactive motion. */
export function computeRmsEnvelope(samples: Float32Array, buckets = 240): number[] {
  if (samples.length === 0 || buckets <= 0) return [];
  const safeBuckets = Math.max(1, Math.min(buckets, samples.length));
  const blockSize = Math.floor(samples.length / safeBuckets);
  const raw: number[] = new Array<number>(safeBuckets).fill(0);

  let maxVal = 0;
  for (let i = 0; i < safeBuckets; i += 1) {
    const start = i * blockSize;
    const end = i === safeBuckets - 1 ? samples.length : start + blockSize;
    let sumSq = 0;
    for (let j = start; j < end; j += 1) {
      const s = samples[j] ?? 0;
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    raw[i] = rms;
    if (rms > maxVal) maxVal = rms;
  }

  if (maxVal <= 1e-6) return raw.map(() => 0);

  // Normalize and apply mild attack/decay smoothing so motion feels musical instead of jittery.
  const out: number[] = new Array<number>(safeBuckets).fill(0);
  let prev = 0;
  for (let i = 0; i < safeBuckets; i += 1) {
    const norm = Math.min(1, (raw[i] ?? 0) / maxVal);
    const shaped = Math.pow(norm, 1.35);
    const smoothed = shaped > prev ? prev * 0.35 + shaped * 0.65 : prev * 0.78 + shaped * 0.22;
    out[i] = Number(smoothed.toFixed(4));
    prev = smoothed;
  }
  return out;
}

export function sampleAudioEnvelope(envelope: number[], progress: number): number {
  if (envelope.length === 0 || !Number.isFinite(progress)) return 0;
  const wrapped = ((progress % 1) + 1) % 1;
  const floatIdx = wrapped * (envelope.length - 1);
  const i0 = Math.floor(floatIdx);
  const i1 = Math.min(envelope.length - 1, i0 + 1);
  const frac = floatIdx - i0;
  return (envelope[i0] ?? 0) * (1 - frac) + (envelope[i1] ?? 0) * frac;
}

export interface DecodedAudioData {
  objectUrl: string;
  durationSec: number;
  envelope: number[];
}

export async function decodeAudioFile(file: File, buckets = 240): Promise<DecodedAudioData> {
  const objectUrl = URL.createObjectURL(file);
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    URL.revokeObjectURL(objectUrl);
    throw new Error('Web Audio API is not supported in this browser.');
  }

  const ctx = new AudioCtx();
  try {
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const channelData = audioBuffer.getChannelData(0);
    const envelope = computeRmsEnvelope(channelData, buckets);
    return {
      objectUrl,
      durationSec: audioBuffer.duration,
      envelope,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err instanceof Error ? err : new Error('Could not decode audio file.');
  } finally {
    void ctx.close().catch(() => {});
  }
}
