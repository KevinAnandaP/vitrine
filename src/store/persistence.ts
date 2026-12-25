import { del, get, set } from 'idb-keyval';
import type { SceneSnapshot, SlideItem } from '../types/studio.ts';

const SLIDES_KEY = 'vitrine-slides-v1';
const SETTINGS_KEY = 'vitrine-settings-v1';

interface PersistedSlide {
  id: string;
  name: string;
  width: number;
  height: number;
  isSample?: boolean;
  remoteUrl?: string;
  blob?: Blob;
  dataUrl?: string;
}

export async function saveSlidesToDb(slides: SlideItem[]): Promise<void> {
  try {
    const onlySamples = slides.length > 0 && slides.every((s) => s.isSample);
    if (onlySamples) {
      await del(SLIDES_KEY);
      return;
    }

    const serialized: PersistedSlide[] = [];
    for (const slide of slides) {
      if (slide.src.startsWith('blob:')) {
        const res = await fetch(slide.src);
        const blob = await res.blob();
        serialized.push({
          id: slide.id,
          name: slide.name,
          width: slide.width,
          height: slide.height,
          isSample: slide.isSample,
          remoteUrl: slide.remoteUrl,
          blob,
        });
      } else {
        serialized.push({
          id: slide.id,
          name: slide.name,
          width: slide.width,
          height: slide.height,
          isSample: slide.isSample,
          remoteUrl: slide.remoteUrl,
          dataUrl: slide.src,
        });
      }
    }
    await set(SLIDES_KEY, serialized);
  } catch {
    // IndexedDB may be disabled or over quota; keep in-memory state intact.
  }
}

export async function loadSlidesFromDb(): Promise<SlideItem[] | null> {
  try {
    const stored = await get<PersistedSlide[]>(SLIDES_KEY);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      return null;
    }
    const items: SlideItem[] = [];
    for (const entry of stored) {
      let src = '';
      if (entry.blob instanceof Blob) {
        src = URL.createObjectURL(entry.blob);
      } else if (typeof entry.dataUrl === 'string' && entry.dataUrl.length > 0) {
        src = entry.dataUrl;
      }
      if (!src) continue;
      items.push({
        id: entry.id,
        name: entry.name,
        src,
        width: entry.width,
        height: entry.height,
        isSample: entry.isSample,
        remoteUrl: entry.remoteUrl,
      });
    }
    return items.length > 0 ? items : null;
  } catch {
    return null;
  }
}

export async function saveSettingsToDb(
  projectTitle: string,
  snapshot: SceneSnapshot,
): Promise<void> {
  try {
    // Strip transient blob audio metadata so reloads do not show a broken audio link.
    const sanitized: SceneSnapshot = {
      ...snapshot,
      audio: {
        ...snapshot.audio,
        enabled: false,
        fileName: null,
        durationSec: 0,
      },
    };
    await set(SETTINGS_KEY, { projectTitle, snapshot: sanitized });
  } catch {
    // Ignore storage failures.
  }
}

const SAFE_LOGO_DATA_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export async function loadSettingsFromDb(): Promise<{
  projectTitle: string;
  snapshot: SceneSnapshot;
} | null> {
  try {
    const stored = await get<{ projectTitle?: unknown; snapshot?: unknown }>(SETTINGS_KEY);
    if (!stored || !stored.snapshot || typeof stored.snapshot !== 'object') return null;
    const projectTitle =
      typeof stored.projectTitle === 'string' && stored.projectTitle.length <= 60
        ? stored.projectTitle
        : 'Untitled Showcase';
    const rawSnapshot = stored.snapshot as SceneSnapshot;
    const rawLogo = rawSnapshot.overlay?.logoSrc;
    const safeLogo =
      typeof rawLogo === 'string' && SAFE_LOGO_DATA_RE.test(rawLogo) ? rawLogo : null;
    return {
      projectTitle,
      snapshot: {
        ...rawSnapshot,
        overlay: rawSnapshot.overlay
          ? {
              ...rawSnapshot.overlay,
              logoSrc: safeLogo,
              logoName: safeLogo ? rawSnapshot.overlay.logoName : null,
            }
          : rawSnapshot.overlay,
      },
    };
  } catch {
    return null;
  }
}
