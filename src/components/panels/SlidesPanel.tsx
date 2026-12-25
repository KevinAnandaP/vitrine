import { useRef, useState, type DragEvent } from 'react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { SlideItem } from '../../types/studio.ts';
import { ChevronDownIcon, ChevronUpIcon, TrashIcon, UploadIcon } from '../ui/Icons.tsx';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/avif']);
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_SLIDES = 20;

function readImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || 800, height: img.naturalHeight || 1000 });
    };
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = url;
  });
}

export function SlidesPanel() {
  const slides = useStudioStore((s) => s.slides);
  const addSlides = useStudioStore((s) => s.addSlides);
  const removeSlide = useStudioStore((s) => s.removeSlide);
  const moveSlide = useStudioStore((s) => s.moveSlide);
  const resetToSampleSlides = useStudioStore((s) => s.resetToSampleSlides);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onlySamples = slides.length > 0 && slides.every((s) => s.isSample);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setIsLoading(true);

    const existingCount = onlySamples ? 0 : slides.length;
    const remainingSlots = MAX_SLIDES - existingCount;
    if (remainingSlots <= 0) {
      setErrorMsg(`Limit reached (${MAX_SLIDES} slides max). Remove a slide to add more.`);
      setIsLoading(false);
      return;
    }

    const errors: string[] = [];
    const accepted: SlideItem[] = [];

    const files = Array.from(fileList).slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      errors.push(`Only the first ${remainingSlots} file(s) were added (${MAX_SLIDES} slide max).`);
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        errors.push(`${file.name}: use PNG, JPG, WebP, or AVIF.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.push(`${file.name}: exceeds 20 MB limit.`);
        continue;
      }

      const objectUrl = URL.createObjectURL(file);
      try {
        const dims = await readImageDimensions(objectUrl);
        accepted.push({
          id: `slide-${crypto.randomUUID()}`,
          name: file.name,
          src: objectUrl,
          width: dims.width,
          height: dims.height,
        });
      } catch {
        URL.revokeObjectURL(objectUrl);
        errors.push(`${file.name}: file appears corrupted.`);
      }
    }

    if (accepted.length > 0) {
      addSlides(accepted);
    }
    if (errors.length > 0) {
      setErrorMsg(errors.join(' '));
    }
    setIsLoading(false);
  };

  const handleDropZone = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDropZone}
        className={`rounded-[var(--radius-control)] border border-dashed p-3 text-center transition-colors ${
          isDraggingOver
            ? 'border-[var(--accent)] bg-[var(--bg-surface-muted)]'
            : 'border-[var(--border-control)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/avif"
          className="sr-only"
          aria-label="Upload slide images"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          <UploadIcon className="h-4 w-4" />
          {isLoading ? 'Loading images...' : 'Upload images'}
        </button>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">
          Drop PNG, JPG, WebP, or AVIF (up to 20 slides, processed locally).
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]"
        >
          {errorMsg}
        </div>
      )}

      {onlySamples && (
        <p className="text-xs text-[var(--ink-secondary)]">
          Showing {slides.length} procedural sample {slides.length === 1 ? 'slide' : 'slides'}.
          Uploading your first image replaces them.
        </p>
      )}

      {slides.length === 0 ? (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No slides on stage</p>
          <p className="text-xs text-[var(--ink-secondary)]">
            Upload your own images above or reload the sample set to preview layouts.
          </p>
          <button
            type="button"
            onClick={resetToSampleSlides}
            className="mt-1 min-h-11 rounded-[var(--radius-control)] border border-[var(--border-control)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            Load sample set
          </button>
        </div>
      ) : (
        <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
            <span>
              Slides <span className="font-mono-num">({slides.length}/{MAX_SLIDES})</span>
            </span>
            {(!onlySamples || slides.length < 6) && (
              <button
                type="button"
                onClick={resetToSampleSlides}
                className="underline decoration-[var(--border-control)] underline-offset-2 hover:text-[var(--ink-primary)]"
              >
                Reset samples
              </button>
            )}
          </div>
          <ul className="max-h-56 space-y-1 overflow-y-auto pr-1" aria-label="Slide order">
            {slides.map((slide, index) => (
              <li
                key={slide.id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== index) {
                    moveSlide(dragIndex, index);
                  }
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`flex items-center gap-2 rounded-[var(--radius-control)] px-1.5 py-1 hover:bg-[var(--bg-surface-muted)] ${
                  dragIndex === index ? 'opacity-50' : ''
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.name}
                  width={36}
                  height={44}
                  className="h-11 w-9 shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[var(--ink-primary)]">
                    {slide.name}
                  </p>
                  <p className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                    {slide.width}x{slide.height}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1 sm:gap-0.5">
                  <button
                    type="button"
                    aria-label={`Move ${slide.name} up`}
                    disabled={index === 0}
                    onClick={() => moveSlide(index, index - 1)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] disabled:opacity-35 sm:h-8 sm:w-8"
                  >
                    <ChevronUpIcon />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${slide.name} down`}
                    disabled={index === slides.length - 1}
                    onClick={() => moveSlide(index, index + 1)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] disabled:opacity-35 sm:h-8 sm:w-8"
                  >
                    <ChevronDownIcon />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${slide.name}`}
                    onClick={() => removeSlide(slide.id)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-secondary)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] sm:h-8 sm:w-8"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
