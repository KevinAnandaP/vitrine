import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import * as THREE from 'three';
import { getExportDimensions, type AspectRatioId, type ExportConfig, type OverlaySettings } from '../types/studio.ts';
import { sampleAudioEnvelope } from './audioAnalyzer.ts';
import { playbackClock, notifyClock } from './clock.ts';
import { drawOverlayOnCanvas, loadOverlayImage } from './overlayCompositor.ts';
import { getExportRenderer, stepAndRenderFrame } from '../scene/exportBridge.ts';

export interface ExportProgress {
  frame: number;
  totalFrames: number;
  percent: number;
  phase: 'preparing' | 'encoding' | 'finalizing';
  codecLabel: string;
}

export interface ExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  width: number;
  height: number;
  usedFallback: boolean;
}

interface ExportOptions {
  config: ExportConfig;
  aspectRatio: AspectRatioId;
  backgroundColor: string;
  transparentBg: boolean;
  overlay: OverlaySettings;
  audioEnvelope?: number[];
  signal: AbortSignal;
  onProgress: (progress: ExportProgress) => void;
}

const H264_CODEC_CANDIDATES = ['avc1.640028', 'avc1.4D002A', 'avc1.420028', 'avc1.42001f'];

export function computeBitrate(width: number, height: number, fps: number): number {
  const pixels = width * height;
  const base = pixels >= 1900 * 1000 ? 12_000_000 : pixels >= 1000 * 1000 ? 8_000_000 : 5_000_000;
  return fps >= 60 ? Math.round(base * 1.35) : base;
}

export async function findSupportedH264Codec(
  width: number,
  height: number,
  fps: number,
): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  const bitrate = computeBitrate(width, height, fps);
  for (const codec of H264_CODEC_CANDIDATES) {
    try {
      const support = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
      });
      if (support.supported) return codec;
    } catch {
      // Try next candidate.
    }
  }
  return null;
}

function createAbortError(): Error {
  const err = new Error('Export cancelled.');
  err.name = 'AbortError';
  return err;
}

function sampleEnvelope(envelope: number[] | undefined, progress: number): number {
  if (!envelope || envelope.length === 0) return 0;
  return sampleAudioEnvelope(envelope, progress);
}

async function yieldToUi(): Promise<void> {
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

async function exportWithWebM(
  options: ExportOptions,
  width: number,
  height: number,
  totalFrames: number,
  compositeCanvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  sourceCanvas: HTMLCanvasElement,
): Promise<ExportResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('This browser does not support video encoding (WebCodecs or MediaRecorder).');
  }

  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? 'video/webm';

  const stream = compositeCanvas.captureStream(0);
  const track = stream.getVideoTracks()[0] as (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
  if (!track) {
    stream.getTracks().forEach((t) => t.stop());
    throw new Error('Could not initialize video stream for WebM recording.');
  }
  const chunks: BlobPart[] = [];
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: computeBitrate(width, height, options.config.fps),
    });
  } catch (err) {
    stream.getTracks().forEach((t) => t.stop());
    throw err instanceof Error ? err : new Error('Could not initialize MediaRecorder.');
  }

  const stopped = new Promise<void>((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = () => reject(new Error('WebM recording failed.'));
    recorder.onstop = () => resolve();
  });

  const frameDurationMs = 1000 / options.config.fps;
  let started = false;

  try {
    recorder.start();
    started = true;
    for (let frame = 0; frame < totalFrames; frame += 1) {
      if (options.signal.aborted) {
        throw createAbortError();
      }

      const timeSec = frame / options.config.fps;
      const progressRatio = frame / Math.max(1, totalFrames);
      const energy = sampleEnvelope(options.audioEnvelope, progressRatio);
      playbackClock.timeSec = timeSec;
      playbackClock.audioEnergy = energy;
      stepAndRenderFrame(timeSec, energy);

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(sourceCanvas, 0, 0, width, height);
      drawOverlayOnCanvas(ctx, width, height, options.overlay, logoImg, options.backgroundColor);
      track.requestFrame?.();

      options.onProgress({
        frame: frame + 1,
        totalFrames,
        percent: Math.round(((frame + 1) / totalFrames) * 100),
        phase: 'encoding',
        codecLabel: 'WebM (VP9/VP8 fallback)',
      });

      await new Promise<void>((r) => window.setTimeout(r, Math.max(8, Math.round(frameDurationMs * 0.6))));
    }
  } finally {
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    if (started) {
      await stopped;
    }
    stream.getTracks().forEach((t) => t.stop());
  }

  return {
    blob: new Blob(chunks, { type: mimeType }),
    mimeType,
    extension: 'webm',
    width,
    height,
    usedFallback: options.config.format === 'mp4',
  };
}

export async function exportShowcaseVideo(options: ExportOptions): Promise<ExportResult> {
  const renderer = getExportRenderer();
  if (!renderer) {
    throw new Error('3D viewport is not initialized yet. Wait a moment and retry.');
  }

  const { gl, camera } = renderer;
  const { width, height } = getExportDimensions(options.aspectRatio, options.config.resolution);
  const fps = options.config.fps;
  const durationSec = Math.max(1, options.config.durationSec);
  const totalFrames = Math.max(1, Math.round(durationSec * fps));

  options.onProgress({
    frame: 0,
    totalFrames,
    percent: 0,
    phase: 'preparing',
    codecLabel: 'Checking browser encoder...',
  });

  const prevSize = new THREE.Vector2();
  gl.getSize(prevSize);
  const prevPixelRatio = gl.getPixelRatio();
  const prevTime = playbackClock.timeSec;
  const prevPlaying = playbackClock.isPlaying;
  const prevEnergy = playbackClock.audioEnergy;
  const perspCamera = camera as THREE.PerspectiveCamera;
  const prevAspect = typeof perspCamera.aspect === 'number' ? perspCamera.aspect : width / height;

  const compositeCanvas = document.createElement('canvas');
  compositeCanvas.width = width;
  compositeCanvas.height = height;
  const ctx = compositeCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not create 2D compositing canvas for export.');
  }

  const logoImg = await loadOverlayImage(options.overlay.logoSrc);

  playbackClock.isExporting = true;
  playbackClock.isPlaying = false;

  try {
    gl.setPixelRatio(1);
    gl.setSize(width, height, false);
    if (typeof perspCamera.aspect === 'number') {
      perspCamera.aspect = width / height;
      perspCamera.updateProjectionMatrix();
    }

    const wantsWebM = options.config.format === 'webm' || options.transparentBg;
    const h264Codec = wantsWebM ? null : await findSupportedH264Codec(width, height, fps);

    if (!h264Codec) {
      return await exportWithWebM(
        options,
        width,
        height,
        totalFrames,
        compositeCanvas,
        ctx,
        logoImg,
        gl.domElement,
      );
    }

    const bitrate = computeBitrate(width, height, fps);
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: {
        codec: 'avc',
        width,
        height,
      },
      fastStart: 'in-memory',
    });

    let encoderError: Error | null = null;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => {
        muxer.addVideoChunk(chunk, meta);
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error('Video encoder failed.');
      },
    });

    try {
      encoder.configure({
        codec: h264Codec,
        width,
        height,
        bitrate,
        framerate: fps,
      });

      const frameDurationUs = Math.round(1_000_000 / fps);

      for (let frame = 0; frame < totalFrames; frame += 1) {
        if (options.signal.aborted) {
          throw createAbortError();
        }
        if (encoderError) {
          throw encoderError;
        }

        const timeSec = frame / fps;
        const progressRatio = frame / Math.max(1, totalFrames);
        const energy = sampleEnvelope(options.audioEnvelope, progressRatio);
        playbackClock.timeSec = timeSec;
        playbackClock.audioEnergy = energy;

        stepAndRenderFrame(timeSec, energy);

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(gl.domElement, 0, 0, width, height);
        drawOverlayOnCanvas(ctx, width, height, options.overlay, logoImg, options.backgroundColor);

        const videoFrame = new VideoFrame(compositeCanvas, {
          timestamp: frame * frameDurationUs,
          duration: frameDurationUs,
        });
        const keyFrame = frame % fps === 0;
        encoder.encode(videoFrame, { keyFrame });
        videoFrame.close();

        // Backpressure check prevents unbounded GPU/encoder queue growth on slow devices.
        while (encoder.encodeQueueSize > 8 && !options.signal.aborted && !encoderError) {
          await yieldToUi();
        }

        options.onProgress({
          frame: frame + 1,
          totalFrames,
          percent: Math.round(((frame + 1) / totalFrames) * 100),
          phase: 'encoding',
          codecLabel: `MP4 / H.264 (${h264Codec})`,
        });

        await yieldToUi();
      }

      options.onProgress({
        frame: totalFrames,
        totalFrames,
        percent: 100,
        phase: 'finalizing',
        codecLabel: `MP4 / H.264 (${h264Codec})`,
      });

      await encoder.flush();
      if (options.signal.aborted) {
        throw createAbortError();
      }
      if (encoderError) {
        throw encoderError;
      }
      muxer.finalize();
    } finally {
      if (encoder.state !== 'closed') {
        encoder.close();
      }
    }

    return {
      blob: new Blob([target.buffer], { type: 'video/mp4' }),
      mimeType: 'video/mp4',
      extension: 'mp4',
      width,
      height,
      usedFallback: false,
    };
  } finally {
    gl.setPixelRatio(prevPixelRatio);
    gl.setSize(prevSize.x, prevSize.y, false);
    if (typeof perspCamera.aspect === 'number') {
      perspCamera.aspect = prevAspect;
      perspCamera.updateProjectionMatrix();
    }
    playbackClock.isExporting = false;
    playbackClock.isPlaying = prevPlaying;
    playbackClock.timeSec = prevTime;
    playbackClock.audioEnergy = prevEnergy;
    notifyClock();
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5_000);
}
