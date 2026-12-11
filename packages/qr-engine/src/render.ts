/**
 * Styled QR SVG renderer adapted from epifive/qr-code-generator (MIT License, Copyright (c) 2026 EpiFive).
 * Enforces a minimum 4-module quiet zone, strict hex color validation, XML escaping,
 * and safe raster-only data URLs for center logo embedding.
 */
import {
  clampQuietZone,
  generateQrMatrix,
  isFinderModule,
  MIN_QUIET_ZONE_MODULES,
  type QrErrorCorrectionLevel,
  type QrMatrix,
} from './qr.js';

export type DotShape = 'square' | 'rounded' | 'dots';
export type EyeFrameShape = 'square' | 'rounded' | 'circle';
export type EyeBallShape = 'square' | 'rounded' | 'circle';

export interface QrStyleConfig {
  fg: string;
  bg: string;
  gradient: {
    enabled: boolean;
    type: 'linear' | 'radial';
    color2: string;
    rotation: number;
  };
  dotShape: DotShape;
  eyeFrame: EyeFrameShape;
  eyeBall: EyeBallShape;
  margin: number;
  ecLevel: QrErrorCorrectionLevel;
  logo: {
    src: string | null;
    /** Conservative fraction of QR module area, clamped to [0.10, 0.24]. */
    size: number;
    excavate: boolean;
  };
}

export const DEFAULT_QR_STYLE: QrStyleConfig = {
  fg: '#0f172a',
  bg: '#ffffff',
  gradient: { enabled: false, type: 'linear', color2: '#4f46e5', rotation: 45 },
  dotShape: 'square',
  eyeFrame: 'square',
  eyeBall: 'square',
  margin: MIN_QUIET_ZONE_MODULES,
  ecLevel: 'M',
  logo: { src: null, size: 0.2, excavate: true },
};

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const SAFE_LOGO_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeHexColor(color: string | undefined, fallback: string): string {
  const c = (color ?? '').trim();
  return HEX_COLOR_RE.test(c) ? c : fallback;
}

export function isSafeLogoDataUrl(src: string | null | undefined): boolean {
  if (!src) return false;
  return SAFE_LOGO_DATA_URL_RE.test(src.trim());
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fmt(n: number): string {
  return String(Math.round(n * 1000) / 1000);
}

function roundRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  if (rr === 0) return `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}Z`;
  return (
    `M${fmt(x + rr)} ${fmt(y)}H${fmt(x + w - rr)}` +
    `A${fmt(rr)} ${fmt(rr)} 0 0 1 ${fmt(x + w)} ${fmt(y + rr)}` +
    `V${fmt(y + h - rr)}` +
    `A${fmt(rr)} ${fmt(rr)} 0 0 1 ${fmt(x + w - rr)} ${fmt(y + h)}` +
    `H${fmt(x + rr)}` +
    `A${fmt(rr)} ${fmt(rr)} 0 0 1 ${fmt(x)} ${fmt(y + h - rr)}` +
    `V${fmt(y + rr)}` +
    `A${fmt(rr)} ${fmt(rr)} 0 0 1 ${fmt(x + rr)} ${fmt(y)}Z`
  );
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M${fmt(cx - r)} ${fmt(cy)}a${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(2 * r)} 0a${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(-2 * r)} 0Z`;
}

function renderDotsPath(
  m: QrMatrix,
  shape: DotShape,
  margin: number,
  skip: (r: number, c: number) => boolean,
): string {
  const n = m.size;
  const parts: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!m.modules[r * n + c] || isFinderModule(n, r, c) || skip(r, c)) continue;
      const x = margin + c;
      const y = margin + r;
      if (shape === 'dots') {
        parts.push(circlePath(x + 0.5, y + 0.5, 0.42));
      } else if (shape === 'rounded') {
        parts.push(roundRectPath(x + 0.06, y + 0.06, 0.88, 0.88, 0.28));
      } else {
        parts.push(`M${x} ${y}h1v1h-1Z`);
      }
    }
  }
  return parts.join('');
}

function renderFinderEyes(
  size: number,
  margin: number,
  frameShape: EyeFrameShape,
  ballShape: EyeBallShape,
  fillAttr: string,
): string {
  const origins: Array<[number, number]> = [
    [margin, margin],
    [margin + size - 7, margin],
    [margin, margin + size - 7],
  ];
  const parts: string[] = [];
  for (const [ox, oy] of origins) {
    // 7x7 outer ring (evenodd)
    if (frameShape === 'circle') {
      const outer = circlePath(ox + 3.5, oy + 3.5, 3.5);
      const inner = circlePath(ox + 3.5, oy + 3.5, 2.5);
      parts.push(`<path d="${outer}${inner}" fill="${fillAttr}" fill-rule="evenodd"/>`);
    } else {
      const rOut = frameShape === 'rounded' ? 1.6 : 0;
      const rIn = frameShape === 'rounded' ? 1.0 : 0;
      const outer = roundRectPath(ox, oy, 7, 7, rOut);
      const inner = roundRectPath(ox + 1, oy + 1, 5, 5, rIn);
      parts.push(`<path d="${outer}${inner}" fill="${fillAttr}" fill-rule="evenodd"/>`);
    }

    // 3x3 inner ball
    if (ballShape === 'circle') {
      parts.push(`<path d="${circlePath(ox + 3.5, oy + 3.5, 1.5)}" fill="${fillAttr}"/>`);
    } else {
      const rBall = ballShape === 'rounded' ? 0.7 : 0;
      parts.push(`<path d="${roundRectPath(ox + 2, oy + 2, 3, 3, rBall)}" fill="${fillAttr}"/>`);
    }
  }
  return parts.join('');
}

export interface StyledRenderResult {
  svg: string;
  moduleCount: number;
  effectiveEcLevel: QrErrorCorrectionLevel;
}

export function renderStyledQrSvg(
  payload: string,
  partialStyle: Partial<QrStyleConfig> = {},
  options: { width?: number; idPrefix?: string } = {},
): StyledRenderResult {
  const style: QrStyleConfig = {
    ...DEFAULT_QR_STYLE,
    ...partialStyle,
    gradient: { ...DEFAULT_QR_STYLE.gradient, ...(partialStyle.gradient ?? {}) },
    logo: { ...DEFAULT_QR_STYLE.logo, ...(partialStyle.logo ?? {}) },
    margin: clampQuietZone(partialStyle.margin),
    fg: sanitizeHexColor(partialStyle.fg, DEFAULT_QR_STYLE.fg),
    bg: sanitizeHexColor(partialStyle.bg, DEFAULT_QR_STYLE.bg),
  };
  style.gradient.color2 = sanitizeHexColor(style.gradient.color2, DEFAULT_QR_STYLE.gradient.color2);

  const hasValidLogo = isSafeLogoDataUrl(style.logo.src);
  if (style.logo.src && !hasValidLogo) {
    throw new Error('Center logo must be a PNG, JPG, or WebP image data URL.');
  }

  // Conservative logo size limit [0.10, 0.24] & automatic EC level bump to Q/H when logo is embedded
  const logoFraction = Math.max(0.1, Math.min(0.24, Number(style.logo.size) || 0.2));
  const effectiveEcLevel: QrErrorCorrectionLevel =
    hasValidLogo && (style.ecLevel === 'L' || style.ecLevel === 'M') ? 'Q' : style.ecLevel;

  const matrix = generateQrMatrix(payload, effectiveEcLevel);
  const totalUnits = matrix.size + style.margin * 2;
  const pxWidth = Math.max(128, Math.min(4096, Math.round(options.width ?? 512)));
  const idPrefix = (options.idPrefix ?? 'qr').replace(/[^a-zA-Z0-9_-]/g, '');

  const logoUnits = hasValidLogo ? matrix.size * logoFraction : 0;
  const logoPad = 0.6;
  const logoCenter = style.margin + matrix.size / 2;
  const halfExcavate = logoUnits / 2 + logoPad;

  const skipForLogo = (r: number, c: number): boolean => {
    if (!hasValidLogo || !style.logo.excavate) return false;
    const mx = style.margin + c + 0.5;
    const my = style.margin + r + 0.5;
    return Math.abs(mx - logoCenter) < halfExcavate && Math.abs(my - logoCenter) < halfExcavate;
  };

  let defs = '';
  let fillAttr = style.fg;
  if (style.gradient.enabled) {
    const gradId = `${idPrefix}-grad`;
    fillAttr = `url(#${gradId})`;
    if (style.gradient.type === 'radial') {
      defs = `<defs><radialGradient id="${gradId}" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${style.fg}"/><stop offset="100%" stop-color="${style.gradient.color2}"/></radialGradient></defs>`;
    } else {
      const rad = ((Number(style.gradient.rotation) || 0) * Math.PI) / 180;
      const x1 = 50 - Math.cos(rad) * 50;
      const y1 = 50 - Math.sin(rad) * 50;
      const x2 = 50 + Math.cos(rad) * 50;
      const y2 = 50 + Math.sin(rad) * 50;
      defs = `<defs><linearGradient id="${gradId}" x1="${fmt(x1)}%" y1="${fmt(y1)}%" x2="${fmt(x2)}%" y2="${fmt(y2)}%"><stop offset="0%" stop-color="${style.fg}"/><stop offset="100%" stop-color="${style.gradient.color2}"/></linearGradient></defs>`;
    }
  }

  const dotsD = renderDotsPath(matrix, style.dotShape, style.margin, skipForLogo);
  const eyesSvg = renderFinderEyes(matrix.size, style.margin, style.eyeFrame, style.eyeBall, fillAttr);

  let logoSvg = '';
  if (hasValidLogo && style.logo.src) {
    const lx = logoCenter - logoUnits / 2;
    const ly = logoCenter - logoUnits / 2;
    const padBox = logoUnits + 0.8;
    const bx = logoCenter - padBox / 2;
    const by = logoCenter - padBox / 2;
    logoSvg =
      `<path d="${roundRectPath(bx, by, padBox, padBox, 0.8)}" fill="${style.bg}"/>` +
      `<image href="${escapeXml(style.logo.src.trim())}" x="${fmt(lx)}" y="${fmt(ly)}" width="${fmt(logoUnits)}" height="${fmt(logoUnits)}" preserveAspectRatio="xMidYMid meet"/>`;
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalUnits} ${totalUnits}" width="${pxWidth}" height="${pxWidth}" role="img" aria-label="QR Code">` +
    defs +
    `<rect width="${totalUnits}" height="${totalUnits}" fill="${style.bg}"/>` +
    (dotsD ? `<path d="${dotsD}" fill="${fillAttr}"/>` : '') +
    eyesSvg +
    logoSvg +
    `</svg>`;

  return {
    svg,
    moduleCount: matrix.size,
    effectiveEcLevel,
  };
}
