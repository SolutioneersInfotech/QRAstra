/**
 * Browser-only raster (PNG/JPG) and PDF export helpers
 * Adapted from epifive/qr-code-generator (MIT License, Copyright (c) 2026 EpiFive).
 */

export const QR_RESOLUTIONS = [512, 1024, 2048, 4096] as const;
export type QrResolution = (typeof QR_RESOLUTIONS)[number];

export async function svgToCanvasInBrowser(
  svg: string,
  width: number,
  height: number,
  background = '#ffffff',
): Promise<HTMLCanvasElement> {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not rasterize SVG image.'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(64, Math.round(width));
    canvas.height = Math.max(64, Math.round(height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable.');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportSvgToRasterBlob(
  svg: string,
  width: number,
  height: number,
  format: 'png' | 'jpeg',
  background = '#ffffff',
): Promise<Blob> {
  const canvas = await svgToCanvasInBrowser(svg, width, height, background);
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.92 : undefined;
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Raster export failed.'))), mime, quality);
  });
}

export async function exportSvgToPdfBlob(
  svg: string,
  options: { title?: string; sizeMm?: number; background?: string } = {},
): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const sizeMm = Math.max(20, Math.min(180, options.sizeMm ?? 80));
  const px = Math.min(2400, Math.round((sizeMm / 25.4) * 300));
  const canvas = await svgToCanvasInBrowser(svg, px, px, options.background ?? '#ffffff');
  const dataUrl = canvas.toDataURL('image/png');

  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
  doc.setProperties({ title: options.title ?? 'QRAstra QR Code', creator: 'QRAstra' });
  const x = (210 - sizeMm) / 2;
  const y = 30;
  doc.addImage(dataUrl, 'PNG', x, y, sizeMm, sizeMm, undefined, 'FAST');
  return doc.output('blob');
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
