import type {
  AmbientMotionId,
  AspectRatioId,
  BackgroundMode,
  CameraKeyframe,
  EasingId,
  FrameStyleId,
  LayoutPresetId,
  LightingPresetId,
} from '../types/studio.ts';

export interface CameraTemplate {
  id: string;
  label: string;
  note: string;
  start: CameraKeyframe | null;
  end: CameraKeyframe | null;
  easing: EasingId;
  animatePath: boolean;
  autoOrbit: boolean;
  fov: number;
}

export const CAMERA_TEMPLATES: CameraTemplate[] = [
  {
    id: 'hero-push-in',
    label: 'Hero Push-In',
    note: 'Wide start to tight hero close-up',
    start: { position: [0, 0.9, 12.2], target: [0, 0, 0], fov: 44 },
    end: { position: [0, 0.35, 7.6], target: [0, 0, 0], fov: 38 },
    easing: 'cubic-out',
    animatePath: true,
    autoOrbit: false,
    fov: 42,
  },
  {
    id: 'turntable-orbit',
    label: 'Turntable Orbit',
    note: 'Continuous 360 degree circle',
    start: null,
    end: null,
    easing: 'linear',
    animatePath: false,
    autoOrbit: true,
    fov: 42,
  },
  {
    id: 'crane-reveal',
    label: 'Crane Reveal',
    note: 'Low angle rising to wide overview',
    start: { position: [0, -1.6, 8.8], target: [0, 0.25, 0], fov: 44 },
    end: { position: [2.4, 3.8, 10.6], target: [0, 0, 0], fov: 40 },
    easing: 'ease-in-out',
    animatePath: true,
    autoOrbit: false,
    fov: 42,
  },
  {
    id: 'diagonal-flyby',
    label: 'Diagonal Flyby',
    note: 'Left-low sweep to right-high',
    start: { position: [-6.4, -0.8, 8.2], target: [0, 0, 0], fov: 42 },
    end: { position: [6.4, 2.2, 8.2], target: [0, 0, 0], fov: 42 },
    easing: 'smooth-step',
    animatePath: true,
    autoOrbit: false,
    fov: 42,
  },
  {
    id: 'pendulum-drift',
    label: 'Pendulum Drift',
    note: 'Gentle slow horizontal arc',
    start: { position: [-3.2, 0.6, 10.2], target: [0, 0, 0], fov: 40 },
    end: { position: [3.2, 0.6, 10.2], target: [0, 0, 0], fov: 40 },
    easing: 'ease-in-out',
    animatePath: true,
    autoOrbit: false,
    fov: 40,
  },
  {
    id: 'overhead-tilt-down',
    label: 'Overhead Tilt',
    note: 'High bird-eye tilting to eye level',
    start: { position: [0, 7.6, 6.2], target: [0, 0, 0], fov: 44 },
    end: { position: [0, 0.5, 9.6], target: [0, 0, 0], fov: 40 },
    easing: 'cubic-out',
    animatePath: true,
    autoOrbit: false,
    fov: 42,
  },
];

export type ScenePresetCategory = 'All' | 'UI' | 'Editorial' | 'Social' | 'Dark';

export interface ScenePreset {
  id: string;
  name: string;
  category: Exclude<ScenePresetCategory, 'All'>;
  summary: string;
  layoutPreset: LayoutPresetId;
  layoutParams: {
    speed: number;
    tilt: number;
    cardScale: number;
    radius: number;
    spread: number;
    ambientMotion: AmbientMotionId;
    motionIntensity: number;
  };
  stage: {
    aspectRatio: AspectRatioId;
    bgMode: BackgroundMode;
    backgroundColor: string;
    backgroundColorEnd: string;
    transparentBg: boolean;
    frameStyle: FrameStyleId;
    frameFit: 'cover' | 'contain';
    frameRadius: number;
    frameTint: string;
    lighting: LightingPresetId;
    enableFloorReflection: boolean;
  };
  cameraTemplateId: string;
  durationSec: number;
}

export const SCENE_PRESET_CATEGORIES: ScenePresetCategory[] = [
  'All',
  'UI',
  'Editorial',
  'Social',
  'Dark',
];

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: 'mobile-app-launch',
    name: 'Mobile App Launch',
    category: 'Social',
    summary: '9:16 Phone + Helix Ribbon + Golden Hour',
    layoutPreset: 'helix-ribbon',
    layoutParams: {
      speed: 1,
      tilt: 6,
      cardScale: 0.96,
      radius: 3.1,
      spread: 0.75,
      ambientMotion: 'float',
      motionIntensity: 0.35,
    },
    stage: {
      aspectRatio: '9:16',
      bgMode: 'gradient',
      backgroundColor: '#262124',
      backgroundColorEnd: '#D8B79E',
      transparentBg: false,
      frameStyle: 'phone',
      frameFit: 'cover',
      frameRadius: 0.1,
      frameTint: '#9A9B9F',
      lighting: 'golden-hour',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'hero-push-in',
    durationSec: 6,
  },
  {
    id: 'saas-web-showcase',
    name: 'SaaS Web Showcase',
    category: 'UI',
    summary: '16:9 Browser + Gallery Wall + Blueprint',
    layoutPreset: 'gallery-wall',
    layoutParams: {
      speed: 1,
      tilt: 4,
      cardScale: 1,
      radius: 3.2,
      spread: 0.65,
      ambientMotion: 'none',
      motionIntensity: 0.3,
    },
    stage: {
      aspectRatio: '16:9',
      bgMode: 'gradient',
      backgroundColor: '#EBF2F8',
      backgroundColorEnd: '#CBD9E6',
      transparentBg: false,
      frameStyle: 'browser',
      frameFit: 'cover',
      frameRadius: 0.08,
      frameTint: '#2C2A27',
      lighting: 'blueprint-studio',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'diagonal-flyby',
    durationSec: 7,
  },
  {
    id: 'museum-print-deck',
    name: 'Museum Print Deck',
    category: 'Editorial',
    summary: '4:5 Framed Poster (Walnut) + Accordion',
    layoutPreset: 'accordion-fold',
    layoutParams: {
      speed: 1,
      tilt: 2,
      cardScale: 0.96,
      radius: 3.0,
      spread: 0.6,
      ambientMotion: 'none',
      motionIntensity: 0.25,
    },
    stage: {
      aspectRatio: '4:5',
      bgMode: 'solid',
      backgroundColor: '#F4F3EE',
      backgroundColorEnd: '#DDD8CC',
      transparentBg: false,
      frameStyle: 'framed-poster',
      frameFit: 'cover',
      frameRadius: 0.04,
      frameTint: '#5C3D2E',
      lighting: 'gallery-soft',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'pendulum-drift',
    durationSec: 8,
  },
  {
    id: 'vinyl-album-drop',
    name: 'Vinyl Album Drop',
    category: 'Dark',
    summary: '1:1 Vinyl Sleeve + Drum + Dark Chrome',
    layoutPreset: 'carousel-drum',
    layoutParams: {
      speed: 1,
      tilt: 8,
      cardScale: 0.92,
      radius: 3.4,
      spread: 0.45,
      ambientMotion: 'sway',
      motionIntensity: 0.35,
    },
    stage: {
      aspectRatio: '1:1',
      bgMode: 'gradient',
      backgroundColor: '#141413',
      backgroundColorEnd: '#2A221E',
      transparentBg: false,
      frameStyle: 'vinyl-sleeve',
      frameFit: 'cover',
      frameRadius: 0.04,
      frameTint: '#2C2A27',
      lighting: 'dark-chrome',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'turntable-orbit',
    durationSec: 8,
  },
  {
    id: 'glass-keynote',
    name: 'Glass Keynote',
    category: 'Editorial',
    summary: '16:9 Glass Slab + Tilted Arc + Glossy Floor',
    layoutPreset: 'tilted-arc',
    layoutParams: {
      speed: 1,
      tilt: 6,
      cardScale: 1,
      radius: 3.2,
      spread: 0.7,
      ambientMotion: 'breathe',
      motionIntensity: 0.4,
    },
    stage: {
      aspectRatio: '16:9',
      bgMode: 'solid',
      backgroundColor: '#ECEAE2',
      backgroundColorEnd: '#D8D3C8',
      transparentBg: false,
      frameStyle: 'glass-slab',
      frameFit: 'cover',
      frameRadius: 0.08,
      frameTint: '#2C2A27',
      lighting: 'glossy-floor',
      enableFloorReflection: true,
    },
    cameraTemplateId: 'crane-reveal',
    durationSec: 7,
  },
  {
    id: 'polaroid-memories',
    name: 'Polaroid Memories',
    category: 'Social',
    summary: '4:5 Polaroid + Deck Stack + Warm Studio',
    layoutPreset: 'deck-stack',
    layoutParams: {
      speed: 1,
      tilt: 5,
      cardScale: 1.05,
      radius: 2.8,
      spread: 0.75,
      ambientMotion: 'sway',
      motionIntensity: 0.25,
    },
    stage: {
      aspectRatio: '4:5',
      bgMode: 'gradient',
      backgroundColor: '#F6F1E7',
      backgroundColorEnd: '#E2D6C3',
      transparentBg: false,
      frameStyle: 'polaroid',
      frameFit: 'cover',
      frameRadius: 0.03,
      frameTint: '#F4F1E8',
      lighting: 'warm-studio',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'hero-push-in',
    durationSec: 8,
  },
  {
    id: 'tablet-case-study',
    name: 'Tablet Case Study',
    category: 'UI',
    summary: '16:9 Tablet + Orbit Wave + Warm Studio',
    layoutPreset: 'orbit-wave',
    layoutParams: {
      speed: 1,
      tilt: 6,
      cardScale: 0.94,
      radius: 3.3,
      spread: 0.65,
      ambientMotion: 'float',
      motionIntensity: 0.35,
    },
    stage: {
      aspectRatio: '16:9',
      bgMode: 'solid',
      backgroundColor: '#F4F3EE',
      backgroundColorEnd: '#DDD8CC',
      transparentBg: false,
      frameStyle: 'tablet',
      frameFit: 'cover',
      frameRadius: 0.09,
      frameTint: '#9A9B9F',
      lighting: 'warm-studio',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'overhead-tilt-down',
    durationSec: 7,
  },
  {
    id: 'kinetic-archive',
    name: 'Kinetic Archive',
    category: 'Dark',
    summary: '1:1 Flat Print + Sphere + Dark Chrome',
    layoutPreset: 'sphere-cluster',
    layoutParams: {
      speed: 1,
      tilt: 6,
      cardScale: 0.95,
      radius: 3.2,
      spread: 0.7,
      ambientMotion: 'breathe',
      motionIntensity: 0.35,
    },
    stage: {
      aspectRatio: '1:1',
      bgMode: 'gradient',
      backgroundColor: '#141413',
      backgroundColorEnd: '#1D2024',
      transparentBg: false,
      frameStyle: 'flat',
      frameFit: 'cover',
      frameRadius: 0.06,
      frameTint: '#D8D3C8',
      lighting: 'dark-chrome',
      enableFloorReflection: false,
    },
    cameraTemplateId: 'turntable-orbit',
    durationSec: 8,
  },
];

export function findCameraTemplate(id: string): CameraTemplate | undefined {
  return CAMERA_TEMPLATES.find((t) => t.id === id);
}
