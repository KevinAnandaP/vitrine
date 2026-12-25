import { useEffect } from 'react';
import { VitrineCanvas } from '../scene/VitrineCanvas.tsx';
import { useStudioStore } from '../store/useStudioStore.ts';
import { PauseIcon, PlayIcon } from './ui/Icons.tsx';

export function EmbedPlayer() {
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const togglePlaying = useStudioStore((s) => s.togglePlaying);
  const theme = useStudioStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const studioUrl = (() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('embed');
    return url.toString();
  })();

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <h1 className="sr-only">Vitrine Interactive Embed</h1>
      <VitrineCanvas />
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
