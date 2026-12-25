import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AspectGuide } from './components/AspectGuide.tsx';
import { FloatingDock } from './components/FloatingDock.tsx';
import { AudioPanel } from './components/panels/AudioPanel.tsx';
import { PopoverHost } from './components/PopoverHost.tsx';
import { StudioTour } from './components/StudioTour.tsx';
import { TopBar } from './components/TopBar.tsx';
import { hasCompletedTour } from './store/tourStorage.ts';
import { sampleAudioEnvelope } from './engine/audioAnalyzer.ts';
import { getNormalizedProgress, playbackClock, subscribeClock } from './engine/clock.ts';
import { extractShareHashFromUrl } from './engine/shareCodec.ts';
import { VitrineCanvas } from './scene/VitrineCanvas.tsx';
import {
  loadSettingsFromDb,
  loadSlidesFromDb,
  saveSettingsToDb,
  saveSlidesToDb,
} from './store/persistence.ts';
import { useStudioStore } from './store/useStudioStore.ts';

const ExportModal = lazy(() =>
  import('./components/ExportModal.tsx').then((m) => ({ default: m.ExportModal })),
);
const ShareModal = lazy(() =>
  import('./components/ShareModal.tsx').then((m) => ({ default: m.ShareModal })),
);

interface AppProps {
  onGoHome?: () => void;
}

export default function App({ onGoHome }: AppProps) {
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
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const setSlides = useStudioStore((s) => s.setSlides);
  const setProjectTitle = useStudioStore((s) => s.setProjectTitle);
  const updateAudio = useStudioStore((s) => s.updateAudio);
  const applySharedSnapshot = useStudioStore((s) => s.applySharedSnapshot);
  const togglePlaying = useStudioStore((s) => s.togglePlaying);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);

  const hydratedRef = useRef(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioEnvelope, setAudioEnvelope] = useState<number[]>([]);
  const [tourOpen, setTourOpen] = useState(() => !hasCompletedTour());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Keep live beat-reactive audio energy aligned with the shared playback clock.
  useEffect(() => {
    if (!audio.enabled || audioEnvelope.length === 0) {
      playbackClock.audioEnergy = 0;
      return;
    }
    return subscribeClock((timeSec) => {
      if (playbackClock.isExporting) return;
      const progress = getNormalizedProgress(timeSec, playbackClock.durationSec);
      playbackClock.audioEnergy = sampleAudioEnvelope(audioEnvelope, progress);
      const el = audioElRef.current;
      if (el && Number.isFinite(el.duration) && el.duration > 0) {
        const expectedTime = timeSec % el.duration;
        if (Math.abs(el.currentTime - expectedTime) > 0.35 && !playbackClock.isPlaying) {
          el.currentTime = expectedTime;
        }
      }
    });
  }, [audio.enabled, audioEnvelope]);

  // Sync HTMLAudioElement playback with studio Play/Pause and Mute toggles.
  useEffect(() => {
    const el = audioElRef.current;
    if (!el || !audioUrl) return;
    el.muted = audio.muted;
    el.loop = true;
    if (isPlaying && !playbackClock.isExporting) {
      void el.play().catch(() => {
        // Autoplay may be blocked until user gesture; visual envelope still runs.
      });
    } else {
      el.pause();
    }
  }, [audioUrl, audio.muted, isPlaying]);

  useEffect(() => {
    return () => {
      if (audioUrl && audioUrl.startsWith('blob:')) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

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
    // Preserve shared URL snapshot instead of overwriting it with previous local IndexedDB state.
    if (extractShareHashFromUrl(window.location.hash)) {
      hydratedRef.current = true;
      return;
    }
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

  const handleAudioLoaded = (
    objectUrl: string,
    envelope: number[],
    fileName: string,
    duration: number,
  ) => {
    if (audioUrl && audioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(objectUrl);
    setAudioEnvelope(envelope);
    updateAudio({ enabled: true, fileName, durationSec: duration, muted: false });
  };

  const handleAudioClear = () => {
    if (audioUrl && audioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setAudioEnvelope([]);
    playbackClock.audioEnergy = 0;
    updateAudio({ enabled: false, fileName: null, durationSec: 0 });
  };

  return (
    <main className="studio-shell-lock relative w-full bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <h1 className="sr-only">Vitrine 3D Showcase Studio</h1>
      {audioUrl && <audio ref={audioElRef} src={audioUrl} preload="auto" />}
      <VitrineCanvas />
      <AspectGuide />
      <TopBar
        showShare
        showExport
        onGoHome={onGoHome}
        onStartTour={() => setTourOpen(true)}
      />
      <PopoverHost
        extraPanels={{
          audio: (
            <AudioPanel
              envelope={audioEnvelope}
              onAudioLoaded={handleAudioLoaded}
              onAudioClear={handleAudioClear}
            />
          ),
        }}
      />
      <FloatingDock />
      <StudioTour open={tourOpen} onClose={() => setTourOpen(false)} />
      <Suspense fallback={null}>
        <ExportModal audioEnvelope={audio.enabled ? audioEnvelope : undefined} />
        <ShareModal />
      </Suspense>
    </main>
  );
}
