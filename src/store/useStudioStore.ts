import { create } from 'zustand';
import { findCameraTemplate, type ScenePreset } from '../data/presets.ts';
import { playbackClock, prefersReducedMotion, setClockTime } from '../engine/clock.ts';
import { getDemoSlides } from '../scene/demoSlides.ts';
import type {
  AudioSettings,
  CameraKeyframe,
  CameraState,
  LayoutParams,
  LayoutPresetId,
  OverlaySettings,
  SceneSnapshot,
  SlideItem,
  StageSettings,
  ThemeMode,
  ToolId,
} from '../types/studio.ts';

const MAX_HISTORY = 30;
const THEME_STORAGE_KEY = 'vitrine-theme';

function loadInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage access errors in private browsing contexts.
  }
  return 'light';
}

export const DEFAULT_LAYOUT_PARAMS: LayoutParams = {
  speed: 1,
  tilt: 6,
  cardScale: 1,
  radius: 3.1,
  spread: 0.7,
  ambientMotion: 'none',
  motionIntensity: 0.4,
};

export const DEFAULT_STAGE: StageSettings = {
  aspectRatio: '16:9',
  bgMode: 'solid',
  backgroundColor: '#F4F3EE',
  backgroundColorEnd: '#DDD8CC',
  transparentBg: false,
  frameStyle: 'glass-slab',
  frameFit: 'cover',
  frameRadius: 0.08,
  frameTint: '#2C2A27',
  lighting: 'gallery-soft',
  enableBloom: false,
  enableFloorReflection: true,
};

export const DEFAULT_CAMERA: CameraState = {
  start: null,
  end: null,
  easing: 'ease-in-out',
  animatePath: false,
  autoOrbit: false,
  fov: 42,
};

export const DEFAULT_AUDIO: AudioSettings = {
  enabled: false,
  fileName: null,
  durationSec: 0,
  sensitivity: 0.7,
  target: 'scale',
  muted: false,
};

export const DEFAULT_OVERLAY: OverlaySettings = {
  titleText: '',
  subtitleText: '',
  textPosition: 'bottom-left',
  logoSrc: null,
  logoName: null,
  logoPosition: 'top-right',
  logoOpacity: 0.85,
};

function takeSnapshot(state: StudioStore): SceneSnapshot {
  return {
    layoutPreset: state.layoutPreset,
    layoutParams: { ...state.layoutParams },
    stage: { ...state.stage },
    camera: {
      ...state.camera,
      start: state.camera.start ? { ...state.camera.start } : null,
      end: state.camera.end ? { ...state.camera.end } : null,
    },
    durationSec: state.durationSec,
    audio: { ...state.audio },
    overlay: { ...state.overlay },
  };
}

function pushHistory(state: StudioStore): SceneSnapshot[] {
  const next = [...state.past, takeSnapshot(state)];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

export interface StudioStore extends SceneSnapshot {
  projectTitle: string;
  theme: ThemeMode;
  slides: SlideItem[];
  activeTool: ToolId | null;
  isPlaying: boolean;
  exportModalOpen: boolean;
  shareModalOpen: boolean;
  activePresetId: string | null;
  setActivePresetId: (id: string | null) => void;
  past: SceneSnapshot[];
  future: SceneSnapshot[];

  setProjectTitle: (title: string) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveTool: (tool: ToolId | null) => void;
  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setExportModalOpen: (open: boolean) => void;
  setShareModalOpen: (open: boolean) => void;

  setLayoutPreset: (preset: LayoutPresetId) => void;
  updateLayoutParams: (patch: Partial<LayoutParams>, recordHistory?: boolean) => void;
  updateStage: (patch: Partial<StageSettings>, recordHistory?: boolean) => void;
  updateCamera: (patch: Partial<CameraState>, recordHistory?: boolean) => void;
  setCameraStart: (kf: CameraKeyframe | null) => void;
  setCameraEnd: (kf: CameraKeyframe | null) => void;
  swapCameraKeyframes: () => void;
  setDurationSec: (durationSec: number) => void;
  updateAudio: (patch: Partial<AudioSettings>, recordHistory?: boolean) => void;
  updateOverlay: (patch: Partial<OverlaySettings>, recordHistory?: boolean) => void;

  setSlides: (slides: SlideItem[]) => void;
  addSlides: (items: SlideItem[]) => void;
  removeSlide: (id: string) => void;
  moveSlide: (fromIndex: number, toIndex: number) => void;
  resetToSampleSlides: () => void;

  undo: () => void;
  redo: () => void;
  applyScenePreset: (preset: ScenePreset) => void;
  applySharedSnapshot: (snapshot: Partial<SceneSnapshot>, sharedSlides?: SlideItem[]) => void;
}

const initialPlaying = !prefersReducedMotion();
playbackClock.isPlaying = initialPlaying;
playbackClock.durationSec = 6;

export const useStudioStore = create<StudioStore>((set, get) => ({
  projectTitle: 'Untitled Showcase',
  theme: loadInitialTheme(),
  slides: getDemoSlides(),
  activeTool: null,
  isPlaying: initialPlaying,
  exportModalOpen: false,
  shareModalOpen: false,
  activePresetId: null,
  past: [],
  future: [],

  layoutPreset: 'carousel-drum',
  layoutParams: { ...DEFAULT_LAYOUT_PARAMS },
  stage: { ...DEFAULT_STAGE },
  camera: { ...DEFAULT_CAMERA },
  durationSec: 6,
  audio: { ...DEFAULT_AUDIO },
  overlay: { ...DEFAULT_OVERLAY },

  setProjectTitle: (projectTitle) => set({ projectTitle }),

  setTheme: (theme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
    set((state) => {
      const autoLightBg = state.stage.backgroundColor.toUpperCase() === '#F4F3EE';
      const autoDarkBg = state.stage.backgroundColor.toUpperCase() === '#141413';
      let nextBg = state.stage.backgroundColor;
      if (theme === 'dark' && autoLightBg) nextBg = '#141413';
      if (theme === 'light' && autoDarkBg) nextBg = '#F4F3EE';
      return {
        theme,
        stage: { ...state.stage, backgroundColor: nextBg },
      };
    });
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    get().setTheme(next);
  },

  setActiveTool: (tool) =>
    set((state) => ({ activeTool: state.activeTool === tool ? null : tool })),

  setPlaying: (playing) => {
    playbackClock.isPlaying = playing;
    set({ isPlaying: playing });
  },

  togglePlaying: () => {
    const next = !get().isPlaying;
    playbackClock.isPlaying = next;
    set({ isPlaying: next });
  },

  setExportModalOpen: (exportModalOpen) => set({ exportModalOpen }),
  setShareModalOpen: (shareModalOpen) => set({ shareModalOpen }),
  setActivePresetId: (activePresetId) => set({ activePresetId }),

  setLayoutPreset: (layoutPreset) =>
    set((state) => ({ past: pushHistory(state), future: [], layoutPreset })),

  updateLayoutParams: (patch, recordHistory = true) =>
    set((state) => ({
      ...(recordHistory ? { past: pushHistory(state), future: [] } : {}),
      layoutParams: { ...state.layoutParams, ...patch },
    })),

  updateStage: (patch, recordHistory = true) =>
    set((state) => ({
      ...(recordHistory ? { past: pushHistory(state), future: [] } : {}),
      stage: { ...state.stage, ...patch },
    })),

  updateCamera: (patch, recordHistory = true) =>
    set((state) => ({
      ...(recordHistory ? { past: pushHistory(state), future: [] } : {}),
      camera: { ...state.camera, ...patch },
    })),

  setCameraStart: (start) =>
    set((state) => ({
      past: pushHistory(state),
      future: [],
      camera: {
        ...state.camera,
        start,
        animatePath: Boolean(start && state.camera.end),
      },
    })),

  setCameraEnd: (end) =>
    set((state) => ({
      past: pushHistory(state),
      future: [],
      camera: {
        ...state.camera,
        end,
        animatePath: Boolean(state.camera.start && end),
      },
    })),

  swapCameraKeyframes: () =>
    set((state) => ({
      past: pushHistory(state),
      future: [],
      camera: {
        ...state.camera,
        start: state.camera.end,
        end: state.camera.start,
      },
    })),

  setDurationSec: (raw) => {
    const durationSec = Math.max(3, Math.min(15, Math.round(raw * 10) / 10));
    playbackClock.durationSec = durationSec;
    setClockTime(playbackClock.timeSec);
    set((state) => ({
      past: pushHistory(state),
      future: [],
      durationSec,
    }));
  },

  updateAudio: (patch, recordHistory = true) =>
    set((state) => ({
      ...(recordHistory ? { past: pushHistory(state), future: [] } : {}),
      audio: { ...state.audio, ...patch },
    })),

  updateOverlay: (patch, recordHistory = true) =>
    set((state) => ({
      ...(recordHistory ? { past: pushHistory(state), future: [] } : {}),
      overlay: { ...state.overlay, ...patch },
    })),

  setSlides: (slides) =>
    set((state) => {
      const nextSrcs = new Set(slides.map((s) => s.src));
      for (const s of state.slides) {
        if (s.src.startsWith('blob:') && !nextSrcs.has(s.src)) {
          URL.revokeObjectURL(s.src);
        }
      }
      return { slides };
    }),

  addSlides: (items) =>
    set((state) => {
      const onlySamples = state.slides.length > 0 && state.slides.every((s) => s.isSample);
      const base = onlySamples ? [] : state.slides;
      return { slides: [...base, ...items] };
    }),

  removeSlide: (id) =>
    set((state) => {
      const target = state.slides.find((s) => s.id === id);
      if (target && target.src.startsWith('blob:')) {
        URL.revokeObjectURL(target.src);
      }
      return { slides: state.slides.filter((s) => s.id !== id) };
    }),

  moveSlide: (fromIndex, toIndex) =>
    set((state) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.slides.length ||
        toIndex >= state.slides.length ||
        fromIndex === toIndex
      ) {
        return state;
      }
      const copy = [...state.slides];
      const [moved] = copy.splice(fromIndex, 1);
      if (!moved) return state;
      copy.splice(toIndex, 0, moved);
      return { slides: copy };
    }),

  resetToSampleSlides: () =>
    set((state) => {
      for (const s of state.slides) {
        if (s.src.startsWith('blob:')) {
          URL.revokeObjectURL(s.src);
        }
      }
      return { slides: getDemoSlides() };
    }),

  undo: () =>
    set((state) => {
      const previous = state.past[state.past.length - 1];
      if (!previous) return state;
      playbackClock.durationSec = previous.durationSec;
      setClockTime(playbackClock.timeSec);
      return {
        ...previous,
        activePresetId: null,
        past: state.past.slice(0, -1),
        future: [takeSnapshot(state), ...state.future].slice(0, MAX_HISTORY),
      };
    }),

  redo: () =>
    set((state) => {
      const next = state.future[0];
      if (!next) return state;
      playbackClock.durationSec = next.durationSec;
      setClockTime(playbackClock.timeSec);
      return {
        ...next,
        activePresetId: null,
        past: [...state.past, takeSnapshot(state)].slice(-MAX_HISTORY),
        future: state.future.slice(1),
      };
    }),

  applyScenePreset: (preset) => {
    const camTpl = findCameraTemplate(preset.cameraTemplateId);
    playbackClock.durationSec = preset.durationSec;
    setClockTime(0);
    set((state) => ({
      past: pushHistory(state),
      future: [],
      activePresetId: preset.id,
      layoutPreset: preset.layoutPreset,
      layoutParams: { ...preset.layoutParams },
      stage: {
        ...state.stage,
        ...preset.stage,
      },
      camera: camTpl
        ? {
            start: camTpl.start ? { ...camTpl.start } : null,
            end: camTpl.end ? { ...camTpl.end } : null,
            easing: camTpl.easing,
            animatePath: camTpl.animatePath,
            autoOrbit: camTpl.autoOrbit,
            fov: camTpl.fov,
          }
        : state.camera,
      durationSec: preset.durationSec,
    }));
  },

  applySharedSnapshot: (snapshot, sharedSlides) =>
    set((state) => {
      if (sharedSlides && sharedSlides.length > 0) {
        for (const s of state.slides) {
          if (s.src.startsWith('blob:')) {
            URL.revokeObjectURL(s.src);
          }
        }
      }
      const durationSec = snapshot.durationSec ?? state.durationSec;
      playbackClock.durationSec = durationSec;
      return {
        layoutPreset: snapshot.layoutPreset ?? state.layoutPreset,
        layoutParams: snapshot.layoutParams
          ? { ...state.layoutParams, ...snapshot.layoutParams }
          : state.layoutParams,
        stage: snapshot.stage ? { ...state.stage, ...snapshot.stage } : state.stage,
        camera: snapshot.camera ? { ...state.camera, ...snapshot.camera } : state.camera,
        durationSec,
        overlay: snapshot.overlay ? { ...state.overlay, ...snapshot.overlay } : state.overlay,
        ...(sharedSlides && sharedSlides.length > 0 ? { slides: sharedSlides } : {}),
        past: [],
        future: [],
      };
    }),
}));
