import { useStudioStore } from '../store/useStudioStore.ts';
import { BookIcon, MoonIcon, RedoIcon, SunIcon, UndoIcon } from './ui/Icons.tsx';

interface TopBarProps {
  showShare?: boolean;
  showExport?: boolean;
  onGoHome?: () => void;
  onStartTour?: () => void;
}

export function TopBar({ showShare = false, showExport = false, onGoHome, onStartTour }: TopBarProps) {
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const theme = useStudioStore((s) => s.theme);
  const canUndo = useStudioStore((s) => s.past.length > 0);
  const canRedo = useStudioStore((s) => s.future.length > 0);
  const setProjectTitle = useStudioStore((s) => s.setProjectTitle);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const setExportModalOpen = useStudioStore((s) => s.setExportModalOpen);
  const setShareModalOpen = useStudioStore((s) => s.setShareModalOpen);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3 sm:px-5">
      <div className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 shadow-[var(--shadow-float)]">
        {onGoHome ? (
          <button
            type="button"
            onClick={onGoHome}
            title="Back to landing page and guide"
            aria-label="Vitrine home and guide"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-sm)] px-1 text-sm font-semibold tracking-tight text-[var(--ink-primary)] hover:text-[var(--accent)] sm:min-h-8"
          >
            <span>Vitrine</span>
          </button>
        ) : (
          <span className="text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
            Vitrine
          </span>
        )}
        <span className="hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block" aria-hidden="true" />
        <label htmlFor="project-title-input" className="sr-only">
          Project title
        </label>
        <input
          id="project-title-input"
          type="text"
          value={projectTitle}
          maxLength={60}
          onChange={(e) => setProjectTitle(e.target.value)}
          placeholder="Untitled Showcase"
          className="hidden w-36 rounded-[var(--radius-sm)] bg-transparent px-1 py-0.5 text-xs font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] sm:inline-block md:w-44"
        />
        {onGoHome && (
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Open guide"
            title="Guide"
            className="hidden h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] sm:inline-flex"
          >
            <BookIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="pointer-events-auto flex items-center gap-1 rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-float)]">
        <button
          type="button"
          aria-label="Undo last change"
          title="Undo (Ctrl+Z)"
          disabled={!canUndo}
          onClick={undo}
          className="hidden h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 sm:inline-flex"
        >
          <UndoIcon />
        </button>
        <button
          type="button"
          aria-label="Redo change"
          title="Redo (Ctrl+Shift+Z)"
          disabled={!canRedo}
          onClick={redo}
          className="hidden h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 sm:inline-flex"
        >
          <RedoIcon />
        </button>
        <span className="mx-0.5 hidden h-5 w-px bg-[var(--border-subtle)] sm:inline-block" aria-hidden="true" />
        <button
          type="button"
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          onClick={toggleTheme}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] sm:h-9 sm:w-9"
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>

        {onStartTour && (
          <button
            type="button"
            onClick={onStartTour}
            title="Start guided tour"
            className="hidden h-9 items-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] sm:inline-flex"
          >
            Tour
          </button>
        )}

        {showShare && (
          <button
            type="button"
            data-tour="share"
            onClick={() => setShareModalOpen(true)}
            className="min-h-11 rounded-[var(--radius-control)] border border-[var(--border-control)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] sm:min-h-9"
          >
            Share
          </button>
        )}

        {showExport && (
          <button
            type="button"
            data-tour="export"
            onClick={() => setExportModalOpen(true)}
            className="min-h-11 rounded-[var(--radius-control)] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] sm:min-h-9"
          >
            Export
          </button>
        )}
      </div>
    </header>
  );
}
