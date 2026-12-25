import type {
  AmbientMotionId,
  AspectRatioId,
  CameraKeyframe,
  EasingId,
  FrameStyleId,
  LayoutPresetId,
  LightingPresetId,
  OverlayPosition,
  SceneSnapshot,
} from '../types/studio.ts';

const VALID_LAYOUTS = new Set<LayoutPresetId>([
  'carousel-drum',
  'orbit-wave',
  'gallery-wall',
  'deck-stack',
  'sphere-cluster',
  'helix-ribbon',
  'cascade-fall',
  'tilted-arc',
  'accordion-fold',
]);

const VALID_FRAMES = new Set<FrameStyleId>([
  'flat',
  'glass-slab',
  'browser',
  'phone',
  'polaroid',
  'tablet',
  'vinyl-sleeve',
  'framed-poster',
]);

const VALID_LIGHTING = new Set<LightingPresetId>([
  'gallery-soft',
  'warm-studio',
  'dark-chrome',
  'glossy-floor',
  'golden-hour',
  'blueprint-studio',
]);

const VALID_AMBIENT = new Set<AmbientMotionId>(['none', 'float', 'breathe', 'sway']);
const VALID_ASPECTS = new Set<AspectRatioId>(['1:1', '16:9', '9:16', '4:5']);
const VALID_EASINGS = new Set<EasingId>(['linear', 'ease-in-out', 'cubic-out', 'smooth-step']);
const VALID_POSITIONS = new Set<OverlayPosition>([
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
]);

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export interface SharePayload {
  v: 1;
  title?: string;
  layoutPreset: LayoutPresetId;
  layoutParams: SceneSnapshot['layoutParams'];
  stage: SceneSnapshot['stage'];
  camera: SceneSnapshot['camera'];
  durationSec: number;
  overlayText?: {
    title: string;
    subtitle: string;
    position: OverlayPosition;
  };
  slideUrls?: string[];
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function sanitizeHex(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && HEX_COLOR_RE.test(raw) ? raw : fallback;
}

function sanitizeKeyframe(raw: unknown): CameraKeyframe | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.position) || !Array.isArray(obj.target)) return null;
  if (obj.position.length !== 3 || obj.target.length !== 3) return null;

  const pos: [number, number, number] = [
    clampNum(obj.position[0], -50, 50, 0),
    clampNum(obj.position[1], -50, 50, 0.6),
    clampNum(obj.position[2], -50, 50, 10.2),
  ];
  const tgt: [number, number, number] = [
    clampNum(obj.target[0], -50, 50, 0),
    clampNum(obj.target[1], -50, 50, 0),
    clampNum(obj.target[2], -50, 50, 0),
  ];
  return {
    position: pos,
    target: tgt,
    fov: clampNum(obj.fov, 20, 80, 42),
  };
}

export function isSafeRemoteImageUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeShareState(payload: SharePayload): string {
  const safeUrls = payload.slideUrls
    ?.filter((u) => isSafeRemoteImageUrl(u))
    .slice(0, 12);
  const compact: SharePayload = {
    ...payload,
    title: payload.title?.slice(0, 60),
    ...(safeUrls && safeUrls.length > 0 ? { slideUrls: safeUrls } : { slideUrls: undefined }),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeShareState(encoded: string): SharePayload | null {
  if (!encoded || encoded.length > 16_000) return null;
  try {
    const bytes = base64UrlToBytes(encoded);
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json) as Record<string, unknown>;
    if (raw.v !== 1) return null;

    const layoutPreset = VALID_LAYOUTS.has(raw.layoutPreset as LayoutPresetId)
      ? (raw.layoutPreset as LayoutPresetId)
      : 'carousel-drum';

    const lp = (raw.layoutParams ?? {}) as Record<string, unknown>;
    const st = (raw.stage ?? {}) as Record<string, unknown>;
    const cam = (raw.camera ?? {}) as Record<string, unknown>;

    const backgroundColor = sanitizeHex(st.backgroundColor, '#F4F3EE');
    const backgroundColorEnd = sanitizeHex(st.backgroundColorEnd, '#DDD8CC');
    const frameTint = sanitizeHex(st.frameTint, '#2C2A27');

    const start = sanitizeKeyframe(cam.start);
    const end = sanitizeKeyframe(cam.end);

    const slideUrls = Array.isArray(raw.slideUrls)
      ? raw.slideUrls
          .filter((u): u is string => typeof u === 'string' && isSafeRemoteImageUrl(u))
          .slice(0, 12)
      : undefined;

    const ot = raw.overlayText as Record<string, unknown> | undefined;
    const overlayText =
      ot && typeof ot === 'object'
        ? {
            title: typeof ot.title === 'string' ? ot.title.slice(0, 50) : '',
            subtitle: typeof ot.subtitle === 'string' ? ot.subtitle.slice(0, 70) : '',
            position: VALID_POSITIONS.has(ot.position as OverlayPosition)
              ? (ot.position as OverlayPosition)
              : 'bottom-left',
          }
        : undefined;

    return {
      v: 1,
      title: typeof raw.title === 'string' ? raw.title.slice(0, 60) : undefined,
      layoutPreset,
      layoutParams: {
        speed: clampNum(lp.speed, -2, 3, 1),
        tilt: clampNum(lp.tilt, -40, 40, 6),
        cardScale: clampNum(lp.cardScale, 0.5, 1.6, 1),
        radius: clampNum(lp.radius, 1.6, 6, 3.1),
        spread: clampNum(lp.spread, 0, 2, 0.7),
        ambientMotion: VALID_AMBIENT.has(lp.ambientMotion as AmbientMotionId)
          ? (lp.ambientMotion as AmbientMotionId)
          : 'none',
        motionIntensity: clampNum(lp.motionIntensity, 0, 1, 0.4),
      },
      stage: {
        aspectRatio: VALID_ASPECTS.has(st.aspectRatio as AspectRatioId)
          ? (st.aspectRatio as AspectRatioId)
          : '16:9',
        bgMode: st.bgMode === 'gradient' ? 'gradient' : 'solid',
        backgroundColor,
        backgroundColorEnd,
        transparentBg: Boolean(st.transparentBg),
        frameStyle: VALID_FRAMES.has(st.frameStyle as FrameStyleId)
          ? (st.frameStyle as FrameStyleId)
          : 'glass-slab',
        frameFit: st.frameFit === 'contain' ? 'contain' : 'cover',
        frameRadius: clampNum(st.frameRadius, 0.01, 0.18, 0.08),
        frameTint,
        lighting: VALID_LIGHTING.has(st.lighting as LightingPresetId)
          ? (st.lighting as LightingPresetId)
          : 'gallery-soft',
        enableBloom: Boolean(st.enableBloom),
        enableFloorReflection: st.enableFloorReflection !== false,
      },
      camera: {
        start,
        end,
        easing: VALID_EASINGS.has(cam.easing as EasingId)
          ? (cam.easing as EasingId)
          : 'ease-in-out',
        animatePath: Boolean(cam.animatePath && start && end),
        autoOrbit: Boolean(cam.autoOrbit),
        fov: clampNum(cam.fov, 25, 70, 42),
      },
      durationSec: clampNum(raw.durationSec, 3, 15, 6),
      overlayText,
      ...(slideUrls && slideUrls.length > 0 ? { slideUrls } : {}),
    };
  } catch {
    return null;
  }
}

export function extractShareHashFromUrl(hash: string): string | null {
  const match = /^#v=([A-Za-z0-9_-]+)$/.exec(hash.trim());
  return match?.[1] ?? null;
}
