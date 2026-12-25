import { lazy, Suspense, useEffect, useRef } from 'react';
import { AspectGuide } from './components/AspectGuide.tsx';
import { FloatingDock } from './components/FloatingDock.tsx';
import { PopoverHost } from './components/PopoverHost.tsx';
import { TopBar } from './components/TopBar.tsx';
import { VitrineCanvas } from './scene/VitrineCanvas.tsx';

const ExportModal = lazy(() =>
  import('./components/ExportModal.tsx').then((m) => ({ default: m.ExportModal })),
);
import {
  loadSettingsFromDb,
  loadSlidesFromDb,
  saveSettingsToDb,
  saveSlidesToDb,
} from './store/persistence.ts';
import { useStudioStore } from './store/useStudioStore.ts';

export default function App() {
  const theme = useStudioStore((s) => s.theme);
  const slides = useStudioStore((s) => s.slides);
  const projectTitle = useStudioStore((s) => s.projectTitle);
  const layoutPreset = useStudioStore((s) => s.layoutPreset);
  const layoutParams = useStudioStore((s) => s.layoutParams);
  const stage = useStudioStore((s) => s.stage);
  const camera = useStudioStore((s) => s.camera);
  const durationSec = useStudioStore((s) => s.durationSec);
  const audio = useStudioStore((s) => s.audio);
  const overlay = useStudioStore((s) => s.overlay);
  const setSlides = useStudioStore((s) => s.setSlides);
  const setProjectTitle = useStudioStore((s) => s.setProjectTitle);
  const applySharedSnapshot = useStudioStore((s) => s.applySharedSnapshot);
  const togglePlaying = useStudioStore((s) => s.togglePlaying);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);

  const hydratedRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isEditing) {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !isEditing) {
        e.preventDefault();
        redo();
        return;
      }

      if (
        e.code === 'Space' &&
        !isEditing &&
        target?.tagName !== 'BUTTON' &&
        !useStudioStore.getState().exportModalOpen &&
        !useStudioStore.getState().shareModalOpen
      ) {
        e.preventDefault();
        togglePlaying();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [redo, togglePlaying, undo]);

  useEffect(() => {
    let active = true;
    Promise.all([loadSlidesFromDb(), loadSettingsFromDb()])
      .then(([savedSlides, savedSettings]) => {
        if (!active) return;
        if (savedSettings) {
          setProjectTitle(savedSettings.projectTitle);
          applySharedSnapshot(savedSettings.snapshot);
        }
        if (savedSlides && savedSlides.length > 0) {
          setSlides(savedSlides);
        }
      })
      .finally(() => {
        hydratedRef.current = true;
      });
    return () => {
      active = false;
    };
  }, [applySharedSnapshot, setProjectTitle, setSlides]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveSlidesToDb(slides);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [slides]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveSettingsToDb(projectTitle, {
        layoutPreset,
        layoutParams,
        stage,
        camera,
        durationSec,
        audio,
        overlay,
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [projectTitle, layoutPreset, layoutParams, stage, camera, durationSec, audio, overlay]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <h1 className="sr-only">Vitrine 3D Showcase Studio</h1>
      <VitrineCanvas />
      <AspectGuide />
      <TopBar showExport />
      <PopoverHost />
      <FloatingDock />
      <Suspense fallback={null}>
        <ExportModal />
      </Suspense>
    </main>
  );
}
