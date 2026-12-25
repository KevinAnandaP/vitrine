export type LayoutPresetId =
  | 'carousel-drum'
  | 'orbit-wave'
  | 'gallery-wall'
  | 'deck-stack'
  | 'sphere-cluster'
  | 'helix-ribbon'
  | 'cascade-fall'
  | 'tilted-arc'
  | 'accordion-fold';

export type FrameStyleId =
  | 'flat'
  | 'glass-slab'
  | 'browser'
  | 'phone'
  | 'polaroid'
  | 'tablet'
  | 'vinyl-sleeve'
  | 'framed-poster';

export type LightingPresetId =
  | 'gallery-soft'
  | 'warm-studio'
  | 'dark-chrome'
  | 'glossy-floor'
  | 'golden-hour'
  | 'blueprint-studio';

export type AmbientMotionId = 'none' | 'float' | 'breathe' | 'sway';
export type AspectRatioId = '1:1' | '16:9' | '9:16' | '4:5';
export type EasingId = 'linear' | 'ease-in-out' | 'cubic-out' | 'smooth-step';
export type AudioTargetId = 'scale' | 'tilt' | 'speed' | 'float';
export type ThemeMode = 'light' | 'dark';
export type ToolId =
  | 'presets'
  | 'slides'
  | 'layout'
  | 'frame'
  | 'light'
  | 'camera'
  | 'audio'
  | 'overlay';
export type OverlayPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type BackgroundMode = 'solid' | 'gradient';

export interface SlideItem {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  isSample?: boolean;
  /** Present for shareable external URLs so share links can reconstruct scenes without blob URLs. */
  remoteUrl?: string;
}

export interface LayoutParams {
  speed: number;
  tilt: number;
  cardScale: number;
  radius: number;
  spread: number;
  ambientMotion: AmbientMotionId;
  motionIntensity: number;
}

export interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface CameraState {
  start: CameraKeyframe | null;
  end: CameraKeyframe | null;
  easing: EasingId;
  animatePath: boolean;
  autoOrbit: boolean;
  fov: number;
}

export interface StageSettings {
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
  enableBloom: boolean;
  enableFloorReflection: boolean;
}

export interface AudioSettings {
  enabled: boolean;
  fileName: string | null;
  durationSec: number;
  sensitivity: number;
  target: AudioTargetId;
  muted: boolean;
}

export interface OverlaySettings {
  titleText: string;
  subtitleText: string;
  textPosition: OverlayPosition;
  logoSrc: string | null;
  logoName: string | null;
  logoPosition: OverlayPosition;
  logoOpacity: number;
}

export interface ExportConfig {
  resolution: '720p' | '1080p';
  fps: 30 | 60;
  durationSec: number;
  format: 'mp4' | 'webm';
  includeAudio: boolean;
}

export interface SceneSnapshot {
  layoutPreset: LayoutPresetId;
  layoutParams: LayoutParams;
  stage: StageSettings;
  camera: CameraState;
  durationSec: number;
  audio: AudioSettings;
  overlay: OverlaySettings;
}

export interface CardTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

export interface AspectDimensions {
  width: number;
  height: number;
}

export const ASPECT_RATIO_VALUES: Record<AspectRatioId, number> = {
  '1:1': 1,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  '4:5': 4 / 5,
};

export function getExportDimensions(
  aspectRatio: AspectRatioId,
  resolution: '720p' | '1080p',
): AspectDimensions {
  const base = resolution === '1080p' ? 1080 : 720;
  const ensureEven = (n: number) => Math.max(2, Math.round(n / 2) * 2);

  switch (aspectRatio) {
    case '1:1':
      return { width: base, height: base };
    case '16:9':
      return { width: ensureEven((base * 16) / 9), height: base };
    case '9:16':
      return { width: base, height: ensureEven((base * 16) / 9) };
    case '4:5':
      return { width: base, height: ensureEven((base * 5) / 4) };
  }
}
