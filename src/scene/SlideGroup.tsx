import { useCallback, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { evaluateCardTransform } from '../engine/layouts.ts';
import { getNormalizedProgress, notifyClock, playbackClock } from '../engine/clock.ts';
import { useStudioStore } from '../store/useStudioStore.ts';
import { registerFrameStepper } from './exportBridge.ts';
import { textureCache } from './TextureManager.ts';
import { FrameMesh } from './FrameMesh.tsx';

export function SlideGroup() {
  const slides = useStudioStore((s) => s.slides);
  const layoutPreset = useStudioStore((s) => s.layoutPreset);
  const layoutParams = useStudioStore((s) => s.layoutParams);
  const stage = useStudioStore((s) => s.stage);
  const audio = useStudioStore((s) => s.audio);

  const cardRefs = useRef<(Group | null)[]>([]);

  useEffect(() => {
    cardRefs.current.length = slides.length;
    const active = new Set(slides.map((s) => s.src));
    textureCache.prune(active);
  }, [slides]);

  const applyTransforms = useCallback(
    (timeSec: number, audioEnergy: number) => {
      const progress = getNormalizedProgress(timeSec, playbackClock.durationSec);
      const count = slides.length;
      const energy = audio.enabled ? audioEnergy * audio.sensitivity : 0;

      for (let i = 0; i < count; i += 1) {
        const grp = cardRefs.current[i];
        if (!grp) continue;

        const t = evaluateCardTransform(layoutPreset, i, count, progress, layoutParams);
        let posY = t.position[1];
        let rotX = t.rotation[0];
        let scale = t.scale;

        if (audio.enabled && energy > 0) {
          switch (audio.target) {
            case 'scale':
              scale *= 1 + energy * 0.24;
              break;
            case 'tilt':
              rotX += energy * 0.36;
              break;
            case 'float':
              posY += energy * 0.45 * (i % 2 === 0 ? 1 : -0.6);
              break;
            case 'speed':
              break;
          }
        }

        grp.position.set(t.position[0], posY, t.position[2]);
        grp.rotation.set(rotX, t.rotation[1], t.rotation[2]);
        grp.scale.setScalar(scale);
      }
    },
    [slides.length, layoutPreset, layoutParams, audio.enabled, audio.sensitivity, audio.target],
  );

  useEffect(() => {
    return registerFrameStepper((timeSec, energy) => {
      applyTransforms(timeSec, energy);
    });
  }, [applyTransforms]);

  useFrame((_state, delta) => {
    if (!playbackClock.isExporting && playbackClock.isPlaying) {
      const clampedDelta = Math.min(delta, 0.1);
      const energy = audio.enabled ? playbackClock.audioEnergy * audio.sensitivity : 0;
      const speedBoost = audio.enabled && audio.target === 'speed' ? 1 + energy * 1.4 : 1;
      const next = playbackClock.timeSec + clampedDelta * speedBoost;
      const dur = Math.max(0.1, playbackClock.durationSec);
      playbackClock.timeSec = ((next % dur) + dur) % dur;
      notifyClock();
    }

    applyTransforms(playbackClock.timeSec, playbackClock.audioEnergy);
  });

  if (slides.length === 0) return null;

  return (
    <group>
      {slides.map((slide, index) => (
        <group
          key={slide.id}
          ref={(el) => {
            cardRefs.current[index] = el;
          }}
        >
          <FrameMesh
            slide={slide}
            frameStyle={stage.frameStyle}
            frameFit={stage.frameFit}
            frameRadius={stage.frameRadius}
            frameTint={stage.frameTint}
          />
        </group>
      ))}
    </group>
  );
}
