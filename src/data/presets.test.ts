import { describe, expect, it } from 'vitest';
import { CAMERA_TEMPLATES, findCameraTemplate, SCENE_PRESETS } from './presets.ts';

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

describe('camera and scene presets', () => {
  it('defines unique camera templates with finite keyframes', () => {
    const ids = new Set<string>();
    for (const tpl of CAMERA_TEMPLATES) {
      expect(ids.has(tpl.id)).toBe(false);
      ids.add(tpl.id);
      expect(tpl.label.length).toBeGreaterThan(0);
      if (tpl.start && tpl.end) {
        for (const v of [...tpl.start.position, ...tpl.start.target, ...tpl.end.position, ...tpl.end.target]) {
          expect(Number.isFinite(v)).toBe(true);
        }
      }
    }
  });

  it('defines valid complete scene presets linked to real camera templates', () => {
    const ids = new Set<string>();
    for (const preset of SCENE_PRESETS) {
      expect(ids.has(preset.id)).toBe(false);
      ids.add(preset.id);
      expect(findCameraTemplate(preset.cameraTemplateId)).toBeDefined();
      expect(HEX_RE.test(preset.stage.backgroundColor)).toBe(true);
      expect(HEX_RE.test(preset.stage.backgroundColorEnd)).toBe(true);
      expect(HEX_RE.test(preset.stage.frameTint)).toBe(true);
      expect(preset.durationSec).toBeGreaterThanOrEqual(3);
      expect(preset.durationSec).toBeLessThanOrEqual(15);
    }
  });
});
