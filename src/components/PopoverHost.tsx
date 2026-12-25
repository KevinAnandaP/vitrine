import { useEffect, type ReactNode } from 'react';
import { useStudioStore } from '../store/useStudioStore.ts';
import type { ToolId } from '../types/studio.ts';
import { CloseIcon } from './ui/Icons.tsx';
import { PresetsPanel } from './panels/PresetsPanel.tsx';
import { SlidesPanel } from './panels/SlidesPanel.tsx';
import { LayoutPanel } from './panels/LayoutPanel.tsx';
import { FramePanel } from './panels/FramePanel.tsx';
import { LightingPanel } from './panels/LightingPanel.tsx';
import { CameraPanel } from './panels/CameraPanel.tsx';
import { OverlayPanel } from './panels/OverlayPanel.tsx';

const PANEL_TITLES: Record<ToolId, string> = {
  presets: 'Scene Presets',
  slides: 'Slides',
  layout: 'Layout & Motion',
  frame: 'Frame & Aspect',
  light: 'Lighting & Stage',
  camera: 'Camera Path',
  audio: 'Audio Sync',
  overlay: 'Text & Logo',
};

interface PopoverHostProps {
  extraPanels?: Partial<Record<ToolId, ReactNode>>;
}

export function PopoverHost({ extraPanels }: PopoverHostProps) {
  const activeTool = useStudioStore((s) => s.activeTool);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const exportModalOpen = useStudioStore((s) => s.exportModalOpen);
  const shareModalOpen = useStudioStore((s) => s.shareModalOpen);

  useEffect(() => {
    if (!activeTool || exportModalOpen || shareModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTool(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTool, exportModalOpen, shareModalOpen, setActiveTool]);

  if (!activeTool) return null;

  let content: ReactNode = null;
  switch (activeTool) {
    case 'presets':
      content = <PresetsPanel />;
      break;
    case 'slides':
      content = <SlidesPanel />;
      break;
    case 'layout':
      content = <LayoutPanel />;
      break;
    case 'frame':
      content = <FramePanel />;
      break;
    case 'light':
      content = <LightingPanel />;
      break;
    case 'camera':
      content = <CameraPanel />;
      break;
    case 'overlay':
      content = <OverlayPanel />;
      break;
    default:
      content = extraPanels?.[activeTool] ?? null;
      break;
  }

  if (!content) return null;

  return (
    <aside
      id={`panel-${activeTool}`}
      role="tabpanel"
      aria-label={PANEL_TITLES[activeTool]}
      className="fixed inset-x-2 bottom-[calc(8.25rem+env(safe-area-inset-bottom))] z-20 max-h-[45dvh] overflow-y-auto rounded-[var(--radius-panel)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-[var(--ink-primary)] shadow-[var(--shadow-float)] sm:inset-x-auto sm:right-5 sm:bottom-24 sm:max-h-[calc(100dvh-11rem)] sm:w-80"
    >
      <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
        <h2 className="text-xs font-semibold tracking-tight text-[var(--ink-primary)]">
          {PANEL_TITLES[activeTool]}
        </h2>
        <button
          type="button"
          aria-label="Close panel"
          onClick={() => setActiveTool(null)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)] sm:h-7 sm:w-7"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>
      {content}
    </aside>
  );
}
