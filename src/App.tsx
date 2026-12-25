import { useEffect, useRef } from 'react';
import { VitrineCanvas } from './scene/VitrineCanvas.tsx';
import { loadSettingsFromDb, loadSlidesFromDb, saveSettingsToDb, saveSlidesToDb } from './store/persistence.ts';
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

  const hydratedRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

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
    </main>
  );
}
