import * as THREE from 'three';

interface CachedTexture {
  texture: THREE.Texture;
  width: number;
  height: number;
}

/**
 * Caches WebGL textures by source URL and disposes unused entries to prevent GPU memory leaks.
 */
class TextureCache {
  private cache = new Map<string, CachedTexture>();
  private loading = new Map<string, Promise<CachedTexture>>();
  private loader = new THREE.TextureLoader();

  constructor() {
    this.loader.setCrossOrigin('anonymous');
  }

  getCached(src: string): CachedTexture | undefined {
    return this.cache.get(src);
  }

  load(src: string, maxAnisotropy = 4): Promise<CachedTexture> {
    const existing = this.cache.get(src);
    if (existing) return Promise.resolve(existing);

    const inflight = this.loading.get(src);
    if (inflight) return inflight;

    const promise = new Promise<CachedTexture>((resolve, reject) => {
      this.loader.load(
        src,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = maxAnisotropy;
          texture.wrapS = THREE.ClampToEdgeWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;
          texture.generateMipmaps = true;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.needsUpdate = true;

          const image = texture.image as { width?: number; height?: number } | undefined;
          const entry: CachedTexture = {
            texture,
            width: image?.width || 800,
            height: image?.height || 1000,
          };
          this.cache.set(src, entry);
          this.loading.delete(src);
          resolve(entry);
        },
        undefined,
        (err) => {
          this.loading.delete(src);
          reject(err instanceof Error ? err : new Error('Failed to load image texture'));
        },
      );
    });

    this.loading.set(src, promise);
    return promise;
  }

  prune(activeSrcs: Set<string>): void {
    for (const [src, entry] of this.cache.entries()) {
      if (!activeSrcs.has(src)) {
        entry.texture.dispose();
        this.cache.delete(src);
      }
    }
  }

  disposeAll(): void {
    for (const entry of this.cache.values()) {
      entry.texture.dispose();
    }
    this.cache.clear();
    this.loading.clear();
  }
}

export const textureCache = new TextureCache();

/** Computes texture repeat and offset so an image fits cleanly without stretching. */
export function computeAspectFitUV(
  imageWidth: number,
  imageHeight: number,
  frameWidth: number,
  frameHeight: number,
  mode: 'cover' | 'contain',
): { repeat: [number, number]; offset: [number, number] } {
  const safeImgW = Math.max(1, imageWidth);
  const safeImgH = Math.max(1, imageHeight);
  const safeFrameW = Math.max(0.01, frameWidth);
  const safeFrameH = Math.max(0.01, frameHeight);

  const imgAspect = safeImgW / safeImgH;
  const frameAspect = safeFrameW / safeFrameH;

  if (mode === 'cover') {
    if (imgAspect > frameAspect) {
      const rx = frameAspect / imgAspect;
      return { repeat: [rx, 1], offset: [(1 - rx) / 2, 0] };
    }
    const ry = imgAspect / frameAspect;
    return { repeat: [1, ry], offset: [0, (1 - ry) / 2] };
  }

  if (imgAspect > frameAspect) {
    const ry = imgAspect / frameAspect;
    return { repeat: [1, ry], offset: [0, (1 - ry) / 2] };
  }
  const rx = frameAspect / imgAspect;
  return { repeat: [rx, 1], offset: [(1 - rx) / 2, 0] };
}
