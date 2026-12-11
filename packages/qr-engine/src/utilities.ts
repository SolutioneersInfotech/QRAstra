import { generateQrMatrix, MIN_QUIET_ZONE_MODULES, type QrErrorCorrectionLevel } from './qr.js';
import { escapeXml, sanitizeHexColor } from './render.js';

export interface UtmParamsInput {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export function buildUtmUrl(input: UtmParamsInput): { url: string; error?: string } {
  const raw = input.baseUrl.trim();
  if (!raw) return { url: '', error: 'Base URL is required.' };
  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(raw) ? raw : `https://${raw}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { url: '', error: 'Invalid base URL.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { url: '', error: 'Only http:// and https:// URLs are supported.' };
  }
  if (input.source.trim()) parsed.searchParams.set('utm_source', input.source.trim());
  if (input.medium.trim()) parsed.searchParams.set('utm_medium', input.medium.trim());
  if (input.campaign.trim()) parsed.searchParams.set('utm_campaign', input.campaign.trim());
  if (input.term?.trim()) parsed.searchParams.set('utm_term', input.term.trim());
  if (input.content?.trim()) parsed.searchParams.set('utm_content', input.content.trim());
  return { url: parsed.toString() };
}

export function encodeUrlUtility(input: string, mode: 'component' | 'uri' = 'component'): string {
  return mode === 'component' ? encodeURIComponent(input) : encodeURI(input);
}

export function decodeUrlUtility(input: string, mode: 'component' | 'uri' = 'component'): { value: string; error?: string } {
  try {
    return { value: mode === 'component' ? decodeURIComponent(input) : decodeURI(input) };
  } catch {
    return { value: '', error: 'Input contains malformed percent-encoding.' };
  }
}

export interface StickerSheetItem {
  payload: string;
  label?: string;
}

export interface StickerSheetOptions {
  columns?: number;
  rows?: number;
  pageWidthMm?: number;
  pageHeightMm?: number;
  marginMm?: number;
  gapMm?: number;
  foreground?: string;
  background?: string;
  errorCorrectionLevel?: QrErrorCorrectionLevel;
}

/**
 * Generates a print-ready A4/Letter SVG sticker sheet with cut guides,
 * optional labels, and a guaranteed 4-module quiet zone around every QR code.
 */
export function buildStickerSheetSvg(
  items: StickerSheetItem[],
  options: StickerSheetOptions = {},
): string {
  const cols = Math.max(1, Math.min(8, options.columns ?? 3));
  const rows = Math.max(1, Math.min(12, options.rows ?? 4));
  const pageW = options.pageWidthMm ?? 210; // A4 mm
  const pageH = options.pageHeightMm ?? 297;
  const margin = options.marginMm ?? 10;
  const gap = options.gapMm ?? 6;
  const fg = sanitizeHexColor(options.foreground, '#0f172a');
  const bg = sanitizeHexColor(options.background, '#ffffff');
  const ecl = options.errorCorrectionLevel ?? 'M';

  const cellW = (pageW - margin * 2 - gap * (cols - 1)) / cols;
  const cellH = (pageH - margin * 2 - gap * (rows - 1)) / rows;
  const maxStickers = cols * rows;

  const cells: string[] = [];
  for (let i = 0; i < Math.min(items.length, maxStickers); i++) {
    const item = items[i]!;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = margin + col * (cellW + gap);
    const y = margin + row * (cellH + gap);

    const labelHeight = item.label ? 6 : 0;
    const qrBoxSize = Math.min(cellW - 4, cellH - 4 - labelHeight);
    const qrX = x + (cellW - qrBoxSize) / 2;
    const qrY = y + 2;

    const matrix = generateQrMatrix(item.payload, ecl);
    const totalModules = matrix.size + MIN_QUIET_ZONE_MODULES * 2;
    const modSize = qrBoxSize / totalModules;
    const quietOffset = MIN_QUIET_ZONE_MODULES * modSize;

    let rects = '';
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.modules[r * matrix.size + c]) {
          rects += `<rect x="${(qrX + quietOffset + c * modSize).toFixed(3)}" y="${(qrY + quietOffset + r * modSize).toFixed(3)}" width="${modSize.toFixed(3)}" height="${modSize.toFixed(3)}" fill="${escapeXml(fg)}"/>`;
        }
      }
    }

    const labelSvg = item.label
      ? `<text x="${(x + cellW / 2).toFixed(2)}" y="${(qrY + qrBoxSize + 4.5).toFixed(2)}" text-anchor="middle" font-family="sans-serif" font-size="3.4" font-weight="600" fill="${escapeXml(fg)}">${escapeXml(item.label.slice(0, 32))}</text>`
      : '';

    cells.push(
      `<g>` +
        `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cellW.toFixed(2)}" height="${cellH.toFixed(2)}" rx="2" fill="${escapeXml(bg)}" stroke="#cbd5e1" stroke-width="0.3" stroke-dasharray="1.5,1.5"/>` +
        rects +
        labelSvg +
      `</g>`,
    );
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pageW} ${pageH}" width="${pageW}mm" height="${pageH}mm" role="img" aria-label="QR Sticker Sheet">` +
    `<rect width="${pageW}" height="${pageH}" fill="#ffffff"/>` +
    cells.join('') +
    `</svg>`
  );
}
