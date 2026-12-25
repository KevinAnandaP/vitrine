import type { SlideItem } from '../types/studio.ts';

interface SampleSpec {
  id: string;
  label: string;
  indexText: string;
  bg: string;
  fg: string;
  accent: string;
  note: string;
  motif: 'arch' | 'bands' | 'rings' | 'blocks' | 'grid' | 'horizon';
}

const SAMPLE_SPECS: SampleSpec[] = [
  {
    id: 'sample-01',
    label: 'Sample 01: Editorial Cover',
    indexText: '01',
    bg: '#171614',
    fg: '#F4F3EE',
    accent: '#D95A3F',
    note: 'Replace with your own image',
    motif: 'arch',
  },
  {
    id: 'sample-02',
    label: 'Sample 02: Warm Poster',
    indexText: '02',
    bg: '#EBE7DD',
    fg: '#171614',
    accent: '#B63D24',
    note: 'Sample placeholder card',
    motif: 'bands',
  },
  {
    id: 'sample-03',
    label: 'Sample 03: Study Rings',
    indexText: '03',
    bg: '#23302B',
    fg: '#F2EFE8',
    accent: '#D6B06C',
    note: 'Sample placeholder card',
    motif: 'rings',
  },
  {
    id: 'sample-04',
    label: 'Sample 04: Form Blocks',
    indexText: '04',
    bg: '#D9D3C7',
    fg: '#171614',
    accent: '#2D4A53',
    note: 'Sample placeholder card',
    motif: 'blocks',
  },
  {
    id: 'sample-05',
    label: 'Sample 05: Specimen Sheet',
    indexText: '05',
    bg: '#1F2329',
    fg: '#F2F0EA',
    accent: '#C96A4A',
    note: 'Sample placeholder card',
    motif: 'grid',
  },
  {
    id: 'sample-06',
    label: 'Sample 06: Horizon Card',
    indexText: '06',
    bg: '#F7F4EC',
    fg: '#1E1D1B',
    accent: '#B63D24',
    note: 'Drop PNG, JPG, or WebP',
    motif: 'horizon',
  },
];

function drawMotif(ctx: CanvasRenderingContext2D, w: number, h: number, spec: SampleSpec) {
  ctx.save();
  switch (spec.motif) {
    case 'arch':
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.55, w * 0.32, Math.PI, 0);
      ctx.lineTo(w * 0.82, h * 0.82);
      ctx.lineTo(w * 0.18, h * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = spec.bg;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.57, w * 0.17, Math.PI, 0);
      ctx.lineTo(w * 0.67, h * 0.82);
      ctx.lineTo(w * 0.33, h * 0.82);
      ctx.closePath();
      ctx.fill();
      break;
    case 'bands':
      for (let i = 0; i < 6; i += 1) {
        ctx.fillStyle = i % 2 === 0 ? spec.accent : spec.fg;
        ctx.globalAlpha = i % 2 === 0 ? 0.9 : 0.12;
        ctx.fillRect(w * 0.1, h * (0.28 + i * 0.08), w * 0.8, h * 0.045);
      }
      ctx.globalAlpha = 1;
      break;
    case 'rings':
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 10;
      for (let r = 1; r <= 4; r += 1) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.54, r * w * 0.085, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = spec.fg;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.54, w * 0.035, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'blocks':
      ctx.fillStyle = spec.accent;
      ctx.fillRect(w * 0.12, h * 0.28, w * 0.36, h * 0.48);
      ctx.fillStyle = spec.fg;
      ctx.fillRect(w * 0.52, h * 0.28, w * 0.36, h * 0.22);
      ctx.globalAlpha = 0.22;
      ctx.fillRect(w * 0.52, h * 0.54, w * 0.36, h * 0.22);
      ctx.globalAlpha = 1;
      break;
    case 'grid':
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          ctx.fillStyle = (row + col) % 3 === 0 ? spec.accent : spec.fg;
          ctx.globalAlpha = (row + col) % 3 === 0 ? 0.95 : 0.18 + (col * 0.12);
          ctx.fillRect(
            w * (0.14 + col * 0.26),
            h * (0.28 + row * 0.18),
            w * 0.2,
            h * 0.13,
          );
        }
      }
      ctx.globalAlpha = 1;
      break;
    case 'horizon':
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, w * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec.fg;
      ctx.fillRect(0, h * 0.56, w, h * 0.26);
      break;
  }
  ctx.restore();
}

function buildSvgFallback(spec: SampleSpec): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <rect width="800" height="1000" fill="${spec.bg}"/>
    <rect x="64" y="220" width="672" height="520" fill="${spec.accent}" opacity="0.88"/>
    <text x="64" y="120" fill="${spec.fg}" font-family="sans-serif" font-size="48" font-weight="600">${spec.indexText}</text>
    <text x="64" y="880" fill="${spec.fg}" font-family="sans-serif" font-size="30">${spec.label}</text>
    <text x="64" y="925" fill="${spec.fg}" font-family="sans-serif" font-size="22" opacity="0.72">${spec.note}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

let cachedSamples: SlideItem[] | null = null;

/** Creates 6 procedural canvas sample cards labeled explicitly as placeholder content. */
export function getDemoSlides(): SlideItem[] {
  if (cachedSamples) return cachedSamples;

  const width = 800;
  const height = 1000;

  cachedSamples = SAMPLE_SPECS.map((spec) => {
    let src = '';
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = spec.bg;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = spec.fg;
        ctx.font = '600 44px "Instrument Sans", sans-serif';
        ctx.fillText(spec.indexText, 56, 98);

        ctx.font = '500 22px "IBM Plex Mono", monospace';
        ctx.globalAlpha = 0.72;
        ctx.fillText('SAMPLE SLIDE', width - 224, 92);
        ctx.globalAlpha = 1;

        drawMotif(ctx, width, height, spec);

        ctx.fillStyle = spec.fg;
        ctx.font = '600 32px "Instrument Sans", sans-serif';
        ctx.fillText(spec.label.replace(/^Sample \d+: /, ''), 56, 894);

        ctx.globalAlpha = 0.74;
        ctx.font = '400 22px "Instrument Sans", sans-serif';
        ctx.fillText(spec.note, 56, 938);
        ctx.globalAlpha = 1;

        src = canvas.toDataURL('image/png');
      }
    }

    if (!src) {
      src = buildSvgFallback(spec);
    }

    return {
      id: spec.id,
      name: spec.label,
      src,
      width,
      height,
      isSample: true,
    };
  });

  return cachedSamples;
}
