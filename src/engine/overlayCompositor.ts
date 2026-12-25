import type { OverlayPosition, OverlaySettings } from '../types/studio.ts';

function getAnchorCoords(
  position: OverlayPosition,
  width: number,
  height: number,
  margin: number,
): { x: number; y: number; align: CanvasTextAlign; baseline: CanvasTextBaseline } {
  switch (position) {
    case 'top-left':
      return { x: margin, y: margin, align: 'left', baseline: 'top' };
    case 'top-right':
      return { x: width - margin, y: margin, align: 'right', baseline: 'top' };
    case 'bottom-left':
      return { x: margin, y: height - margin, align: 'left', baseline: 'bottom' };
    case 'bottom-right':
      return { x: width - margin, y: height - margin, align: 'right', baseline: 'bottom' };
  }
}

export async function loadOverlayImage(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function drawOverlayOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  overlay: OverlaySettings,
  logoImg: HTMLImageElement | null,
  backgroundColor: string,
): void {
  const margin = Math.round(Math.min(width, height) * 0.045);

  if (logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
    const maxDim = Math.round(Math.min(width, height) * 0.11);
    const ratio = logoImg.naturalWidth / logoImg.naturalHeight;
    const drawW = ratio >= 1 ? maxDim : maxDim * ratio;
    const drawH = ratio >= 1 ? maxDim / ratio : maxDim;
    const anchor = getAnchorCoords(overlay.logoPosition, width, height, margin);
    const drawX = anchor.align === 'right' ? anchor.x - drawW : anchor.x;
    const drawY = anchor.baseline === 'bottom' ? anchor.y - drawH : anchor.y;

    ctx.save();
    ctx.globalAlpha = Math.max(0.1, Math.min(1, overlay.logoOpacity));
    ctx.drawImage(logoImg, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  const hasTitle = overlay.titleText.trim().length > 0;
  const hasSubtitle = overlay.subtitleText.trim().length > 0;
  if (!hasTitle && !hasSubtitle) return;

  const anchor = getAnchorCoords(overlay.textPosition, width, height, margin);
  const titleSize = Math.round(Math.min(width, height) * 0.036);
  const subSize = Math.round(Math.min(width, height) * 0.02);
  const darkBg = isDarkHexColor(backgroundColor);
  const textColor = darkBg ? '#F2F0EA' : '#171614';
  const subColor = darkBg ? 'rgba(242, 240, 234, 0.8)' : 'rgba(23, 22, 20, 0.76)';

  const maxTextWidth = Math.max(40, width - margin * 2);
  ctx.save();
  ctx.textAlign = anchor.align;
  ctx.textBaseline = anchor.baseline;

  if (anchor.baseline === 'bottom') {
    let cursorY = anchor.y;
    if (hasSubtitle) {
      ctx.font = `500 ${subSize}px "Instrument Sans", sans-serif`;
      ctx.fillStyle = subColor;
      ctx.fillText(overlay.subtitleText.trim(), anchor.x, cursorY, maxTextWidth);
      cursorY -= subSize * 1.45;
    }
    if (hasTitle) {
      ctx.font = `600 ${titleSize}px "Instrument Sans", sans-serif`;
      ctx.fillStyle = textColor;
      ctx.fillText(overlay.titleText.trim(), anchor.x, cursorY, maxTextWidth);
    }
  } else {
    let cursorY = anchor.y;
    if (hasTitle) {
      ctx.font = `600 ${titleSize}px "Instrument Sans", sans-serif`;
      ctx.fillStyle = textColor;
      ctx.fillText(overlay.titleText.trim(), anchor.x, cursorY, maxTextWidth);
      cursorY += titleSize * 1.25;
    }
    if (hasSubtitle) {
      ctx.font = `500 ${subSize}px "Instrument Sans", sans-serif`;
      ctx.fillStyle = subColor;
      ctx.fillText(overlay.subtitleText.trim(), anchor.x, cursorY, maxTextWidth);
    }
  }

  ctx.restore();
}
