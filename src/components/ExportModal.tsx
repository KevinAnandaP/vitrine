import { useEffect, useRef, useState } from 'react';
import {
  exportShowcaseVideo,
  findSupportedH264Codec,
  triggerBlobDownload,
  type ExportProgress,
  type ExportResult,
} from '../engine/exporter.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import { getExportDimensions, type ExportConfig } from '../types/studio.ts';
import { ModalDialog } from './ui/ModalDialog.tsx';
import { SegmentedControl } from './ui/SegmentedControl.tsx';

interface ExportModalProps {
  audioEnvelope?: number[];
}

export function ExportModal({ audioEnvelope }: ExportModalProps) {
  const open = useStudioStore((s) => s.exportModalOpen);
  const setOpen = useStudioStore((s) => s.setExportModalOpen);
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const durationSec = useStudioStore((s) => s.durationSec);
  const stage = useStudioStore((s) => s.stage);
  const overlay = useStudioStore((s) => s.overlay);
  const slidesCount = useStudioStore((s) => s.slides.length);

  const [resolution, setResolution] = useState<'720p' | '1080p'>('1080p');
  const [fps, setFps] = useState<30 | 60>(60);
  const [format, setFormat] = useState<'mp4' | 'webm'>('mp4');
  const [h264Available, setH264Available] = useState<boolean | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const dims = getExportDimensions(stage.aspectRatio, resolution);
  const effectiveFormat: 'mp4' | 'webm' =
    stage.transparentBg || format === 'webm' ? 'webm' : 'mp4';

  useEffect(() => {
    if (!open) return;
    let active = true;
    findSupportedH264Codec(dims.width, dims.height, fps).then((codec) => {
      if (active) setH264Available(Boolean(codec));
    });
    return () => {
      active = false;
    };
  }, [open, dims.width, dims.height, fps]);

  const safeFilename = (ext: 'mp4' | 'webm') => {
    const slug = projectTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'vitrine-showcase';
    return `${slug}-${dims.width}x${dims.height}-${fps}fps.${ext}`;
  };

  const handleClose = () => {
    if (isExporting) {
      abortRef.current?.abort();
      return;
    }
    setOpen(false);
  };

  const handleExport = async () => {
    setErrorMsg(null);
    setResult(null);
    setIsExporting(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const config: ExportConfig = {
      resolution,
      fps,
      durationSec,
      format: effectiveFormat,
      includeAudio: false,
    };

    try {
      const output = await exportShowcaseVideo({
        config,
        aspectRatio: stage.aspectRatio,
        backgroundColor: stage.backgroundColor,
        transparentBg: stage.transparentBg,
        overlay,
        audioEnvelope,
        signal: controller.signal,
        onProgress: setProgress,
      });
      setResult(output);
      triggerBlobDownload(output.blob, safeFilename(output.extension));
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setErrorMsg('Export cancelled. Your scene is unchanged.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Export failed unexpectedly.');
      }
    } finally {
      setIsExporting(false);
      abortRef.current = null;
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      title="Export Video"
      description="Rendered frame by frame inside your browser for exact timing and zero server uploads."
      maxWidthClass="max-w-md"
    >
      {isExporting && progress ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>
                {progress.phase === 'finalizing'
                  ? 'Finalizing video file...'
                  : progress.phase === 'preparing'
                    ? 'Preparing encoder...'
                    : 'Rendering frame by frame...'}
              </span>
              <span className="font-mono-num">{progress.percent}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--bg-surface-muted)]">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-75"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
              <span className="font-mono-num">
                Frame {progress.frame} / {progress.totalFrames}
              </span>
              <span>{progress.codecLabel}</span>
            </div>
          </div>

          <p className="text-xs text-[var(--ink-secondary)]">
            Keep this tab open while exporting so your browser finishes rendering every frame.
          </p>

          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border-control)] px-4 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            Cancel export
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <SegmentedControl
            label="Resolution"
            value={resolution}
            columns={2}
            options={[
              { value: '720p', label: '720p' },
              { value: '1080p', label: '1080p' },
            ]}
            onChange={(val) => {
              setResult(null);
              setResolution(val);
            }}
          />

          <SegmentedControl
            label="Frame Rate"
            value={String(fps) as '30' | '60'}
            columns={2}
            options={[
              { value: '30', label: '30 FPS' },
              { value: '60', label: '60 FPS' },
            ]}
            onChange={(val) => {
              setResult(null);
              setFps(val === '60' ? 60 : 30);
            }}
          />

          <SegmentedControl
            label="Container Format"
            value={effectiveFormat}
            columns={2}
            options={[
              { value: 'mp4', label: 'MP4 (H.264)' },
              { value: 'webm', label: 'WebM (VP9/VP8)' },
            ]}
            onChange={(val) => {
              setResult(null);
              setFormat(val);
            }}
          />

          {stage.transparentBg && (
            <p className="text-xs text-[var(--ink-secondary)]">
              Transparent stage enabled: output switched to WebM to preserve alpha transparency.
            </p>
          )}

          {!stage.transparentBg && effectiveFormat === 'mp4' && h264Available === false && (
            <p className="rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface-muted)] px-3 py-2 text-xs text-[var(--ink-primary)]">
              This browser does not expose WebCodecs H.264 encoding. Export will use the WebM fallback automatically.
            </p>
          )}

          <dl className="grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 text-center">
            <div>
              <dt className="text-[11px] text-[var(--ink-secondary)]">Dimensions</dt>
              <dd className="font-mono-num text-xs font-medium">
                {dims.width}x{dims.height}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[var(--ink-secondary)]">Duration</dt>
              <dd className="font-mono-num text-xs font-medium">{durationSec.toFixed(1)}s</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[var(--ink-secondary)]">Frames</dt>
              <dd className="font-mono-num text-xs font-medium">
                {Math.round(durationSec * fps)}
              </dd>
            </div>
          </dl>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]"
            >
              {errorMsg}
            </div>
          )}

          {result && (
            <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface-muted)] p-3 text-xs">
              <p className="font-medium text-[var(--ink-primary)]">
                Export complete ({(result.blob.size / (1024 * 1024)).toFixed(2)} MB,{' '}
                {result.extension.toUpperCase()}).
                {result.usedFallback ? ' Used WebM fallback.' : ''}
              </p>
              <button
                type="button"
                onClick={() => triggerBlobDownload(result.blob, safeFilename(result.extension))}
                className="underline decoration-[var(--border-control)] underline-offset-2 hover:text-[var(--ink-primary)]"
              >
                Download again
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={slidesCount === 0}
            onClick={() => void handleExport()}
            className="min-h-11 w-full rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-45"
          >
            {slidesCount === 0
              ? 'Add at least 1 slide to export'
              : `Export ${effectiveFormat.toUpperCase()} (${dims.width}x${dims.height})`}
          </button>
        </div>
      )}
    </ModalDialog>
  );
}
