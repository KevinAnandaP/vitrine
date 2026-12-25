import { useEffect } from 'react';
import { isDarkHexColor } from '../engine/overlayCompositor.ts';
import { VitrineCanvas } from '../scene/VitrineCanvas.tsx';
import { useStudioStore } from '../store/useStudioStore.ts';
import type { OverlayPosition } from '../types/studio.ts';
import { PauseIcon, PlayIcon } from './ui/Icons.tsx';

function overlayCornerClass(pos: OverlayPosition): string {
  switch (pos) {
    case 'top-left':
      return 'top-4 left-4 text-left';
    case 'top-right':
      return 'top-4 right-4 text-right';
    case 'bottom-left':
      return 'bottom-4 left-4 text-left';
    case 'bottom-right':
      return 'bottom-4 right-4 text-right';
  }
}

export function EmbedPlayer() {
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const togglePlaying = useStudioStore((s) => s.togglePlaying);
  const theme = useStudioStore((s) => s.theme);
  const stage = useStudioStore((s) => s.stage);
  const overlay = useStudioStore((s) => s.overlay);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const darkSurface = stage.transparentBg
    ? theme === 'dark'
    : isDarkHexColor(stage.backgroundColor);
  const hasOverlayText =
    overlay.titleText.trim().length > 0 || overlay.subtitleText.trim().length > 0;

  const studioUrl = (() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('embed');
    return url.toString();
  })();

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <h1 className="sr-only">Vitrine Interactive Embed</h1>
      <VitrineCanvas />
      {hasOverlayText && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed z-10 max-w-[65%] ${overlayCornerClass(overlay.textPosition)}`}
        >
          {overlay.titleText.trim() && (
            <p
              className="text-sm font-semibold sm:text-base"
              style={{ color: darkSurface ? '#F2F0EA' : '#171614' }}
            >
              {overlay.titleText.trim()}
            </p>
          )}
          {overlay.subtitleText.trim() && (
            <p
              className="text-xs"
              style={{
                color: darkSurface ? 'rgba(242, 240, 234, 0.8)' : 'rgba(23, 22, 20, 0.76)',
              }}
            >
              {overlay.subtitleText.trim()}
            </p>
          )}
        </div>
      )}
      <div className="fixed right-3 bottom-3 z-20 flex items-center gap-2">
        <button
          type="button"
          aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
          onClick={togglePlaying}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-float)] hover:bg-[var(--bg-surface-muted)]"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <a
          href={studioUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center rounded-[var(--radius-control)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] shadow-[var(--shadow-float)] hover:bg-[var(--bg-surface-muted)]"
        >
          Open in Vitrine
        </a>
      </div>
    </main>
  );
}
