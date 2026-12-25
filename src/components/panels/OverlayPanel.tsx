import { useRef, useState } from 'react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { OverlayPosition } from '../../types/studio.ts';
import { TrashIcon, UploadIcon } from '../ui/Icons.tsx';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';
import { SliderControl } from '../ui/SliderControl.tsx';

const POSITIONS: { value: OverlayPosition; label: string }[] = [
  { value: 'top-left', label: 'TL' },
  { value: 'top-right', label: 'TR' },
  { value: 'bottom-left', label: 'BL' },
  { value: 'bottom-right', label: 'BR' },
];

const ALLOWED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function OverlayPanel() {
  const overlay = useStudioStore((s) => s.overlay);
  const updateOverlay = useStudioStore((s) => s.updateOverlay);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogoUpload = (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    if (!ALLOWED_LOGO_TYPES.has(file.type)) {
      setErrorMsg('Use PNG, JPG, or WebP for the logo overlay.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Logo file exceeds 5 MB limit.');
      return;
    }
    if (overlay.logoSrc?.startsWith('blob:')) {
      URL.revokeObjectURL(overlay.logoSrc);
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateOverlay({ logoSrc: reader.result, logoName: file.name });
      }
    };
    reader.onerror = () => {
      setErrorMsg('Could not read logo file.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <div className="space-y-1">
          <label htmlFor="overlay-title-input" className="text-xs font-medium text-[var(--ink-primary)]">
            Title Text
          </label>
          <input
            id="overlay-title-input"
            type="text"
            maxLength={50}
            value={overlay.titleText}
            onChange={(e) => updateOverlay({ titleText: e.target.value }, false)}
            placeholder="Optional headline overlay"
            className="min-h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] sm:min-h-9"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="overlay-subtitle-input" className="text-xs font-medium text-[var(--ink-primary)]">
            Subtitle
          </label>
          <input
            id="overlay-subtitle-input"
            type="text"
            maxLength={70}
            value={overlay.subtitleText}
            onChange={(e) => updateOverlay({ subtitleText: e.target.value }, false)}
            placeholder="Optional caption or handle"
            className="min-h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] sm:min-h-9"
          />
        </div>

        <SegmentedControl
          label="Text Corner"
          value={overlay.textPosition}
          columns={4}
          options={POSITIONS}
          onChange={(textPosition) => updateOverlay({ textPosition })}
        />
      </div>

      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
        <p className="text-xs font-medium text-[var(--ink-primary)]">Logo Mark</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          aria-label="Upload logo overlay"
          onChange={(e) => {
            handleLogoUpload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {!overlay.logoSrc ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-control)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:min-h-9"
          >
            <UploadIcon className="h-3.5 w-3.5" />
            Upload logo (PNG / JPG / WebP)
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <img
                src={overlay.logoSrc}
                alt={overlay.logoName ?? 'Logo overlay'}
                width={32}
                height={32}
                className="h-8 w-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] object-contain"
              />
              <span className="min-w-0 flex-1 truncate text-xs text-[var(--ink-primary)]">
                {overlay.logoName ?? 'Uploaded logo'}
              </span>
              <button
                type="button"
                aria-label="Remove logo overlay"
                onClick={() => updateOverlay({ logoSrc: null, logoName: null })}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-secondary)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] sm:h-8 sm:w-8"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <SegmentedControl
              label="Logo Corner"
              value={overlay.logoPosition}
              columns={4}
              options={POSITIONS}
              onChange={(logoPosition) => updateOverlay({ logoPosition })}
            />

            <SliderControl
              label="Logo Opacity"
              value={overlay.logoOpacity}
              min={0.15}
              max={1}
              step={0.05}
              defaultValue={0.85}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={(logoOpacity) => updateOverlay({ logoOpacity }, false)}
              onCommit={(logoOpacity) => updateOverlay({ logoOpacity }, true)}
            />
          </div>
        )}

        {errorMsg && (
          <p
            role="alert"
            className="rounded-[var(--radius-control)] border border-[var(--danger)] bg-[var(--danger-bg)] px-2.5 py-1.5 text-xs text-[var(--danger)]"
          >
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
}
