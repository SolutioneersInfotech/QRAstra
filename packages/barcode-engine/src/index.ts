/**
 * Barcode validation, checksum helpers, and SVG/PNG rendering
 * adapted from KurutoDenzeru/Barcoda (MIT License, Copyright (c) 2026 Kuruto Denzeru).
 */

export type BarcodeFormat =
  | 'CODE128'
  | 'CODE128A'
  | 'CODE128C'
  | 'EAN13'
  | 'EAN8'
  | 'UPC'
  | 'CODE39'
  | 'ITF14'
  | 'ITF'
  | 'MSI'
  | 'codabar';

export type ValidationTone = 'info' | 'error';

export interface BarcodeValidation {
  valid: boolean;
  variant: ValidationTone;
  message: string;
}

export const MAX_BARCODE_VALUE_LENGTH = 80;

const DIGITS_ONLY = /^\d+$/;
const CODE39_ALLOWED = /^[0-9A-Z \-.$/+%]*$/;
const CODABAR_ALLOWED = /^[A-D][0-9$:/.+-]*[A-D]?$/i;

export function eanChecksum(digits: string, firstWeight: 1 | 3): number {
  const sum = digits.split('').reduce((total, digit, index) => {
    const weight = index % 2 === 0 ? firstWeight : 4 - firstWeight;
    return total + Number(digit) * weight;
  }, 0);
  return (10 - (sum % 10)) % 10;
}

export function validateBarcodeValue(format: BarcodeFormat, value: string): BarcodeValidation {
  const trimmed = value.trim();
  const normalized = trimmed.toUpperCase();

  if (!trimmed) {
    return { valid: false, variant: 'info', message: 'Add a value to preview the barcode.' };
  }
  if (trimmed.length > MAX_BARCODE_VALUE_LENGTH) {
    return {
      valid: false,
      variant: 'error',
      message: `Barcode value must not exceed ${MAX_BARCODE_VALUE_LENGTH} characters.`,
    };
  }

  switch (format) {
    case 'EAN13': {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { valid: false, variant: 'error', message: 'EAN-13 accepts digits only.' };
      }
      if (trimmed.length === 12) {
        return {
          valid: true,
          variant: 'info',
          message: `12 digits set; checksum ${eanChecksum(trimmed, 1)} will be appended.`,
        };
      }
      if (trimmed.length === 13) {
        if (Number(trimmed[12]) !== eanChecksum(trimmed.slice(0, 12), 1)) {
          return { valid: false, variant: 'error', message: 'EAN-13 checksum does not match.' };
        }
        return { valid: true, variant: 'info', message: 'Valid 13-digit EAN-13.' };
      }
      return { valid: false, variant: 'error', message: 'EAN-13 requires 12 or 13 digits.' };
    }
    case 'EAN8': {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { valid: false, variant: 'error', message: 'EAN-8 accepts digits only.' };
      }
      if (trimmed.length === 7) {
        return {
          valid: true,
          variant: 'info',
          message: `7 digits set; checksum ${eanChecksum(trimmed, 3)} will be appended.`,
        };
      }
      if (trimmed.length === 8) {
        if (Number(trimmed[7]) !== eanChecksum(trimmed.slice(0, 7), 3)) {
          return { valid: false, variant: 'error', message: 'EAN-8 checksum does not match.' };
        }
        return { valid: true, variant: 'info', message: 'Valid 8-digit EAN-8.' };
      }
      return { valid: false, variant: 'error', message: 'EAN-8 requires 7 or 8 digits.' };
    }
    case 'UPC': {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { valid: false, variant: 'error', message: 'UPC-A accepts digits only.' };
      }
      if (trimmed.length === 11 || trimmed.length === 12) {
        if (trimmed.length === 12 && Number(trimmed[11]) !== eanChecksum(trimmed.slice(0, 11), 3)) {
          return { valid: false, variant: 'error', message: 'UPC-A checksum does not match.' };
        }
        return { valid: true, variant: 'info', message: 'Valid UPC-A.' };
      }
      return { valid: false, variant: 'error', message: 'UPC-A requires 11 or 12 digits.' };
    }
    case 'CODE39': {
      if (!CODE39_ALLOWED.test(normalized)) {
        return { valid: false, variant: 'error', message: 'CODE 39 supports A-Z, 0-9, space, and - . $ / + %.' };
      }
      return { valid: true, variant: 'info', message: 'Valid CODE 39.' };
    }
    case 'ITF14': {
      if (!DIGITS_ONLY.test(trimmed) || (trimmed.length !== 13 && trimmed.length !== 14)) {
        return { valid: false, variant: 'error', message: 'ITF-14 requires 13 or 14 digits.' };
      }
      return { valid: true, variant: 'info', message: 'Valid ITF-14.' };
    }
    case 'ITF': {
      if (!DIGITS_ONLY.test(trimmed) || trimmed.length % 2 !== 0) {
        return { valid: false, variant: 'error', message: 'ITF requires an even number of digits.' };
      }
      return { valid: true, variant: 'info', message: 'Valid ITF.' };
    }
    case 'MSI': {
      if (!DIGITS_ONLY.test(trimmed)) {
        return { valid: false, variant: 'error', message: 'MSI accepts digits only.' };
      }
      return { valid: true, variant: 'info', message: 'Valid MSI.' };
    }
    case 'codabar': {
      if (!CODABAR_ALLOWED.test(trimmed)) {
        return { valid: false, variant: 'error', message: 'Codabar must start/end with A-D and contain digits or $:/.+-.' };
      }
      return { valid: true, variant: 'info', message: 'Valid Codabar.' };
    }
    default: {
      return { valid: true, variant: 'info', message: `Valid ${format}.` };
    }
  }
}

export interface BarcodeRenderOptions {
  format: BarcodeFormat;
  width?: number;
  height?: number;
  displayValue?: boolean;
  lineColor?: string;
  background?: string;
}

/**
 * Renders a barcode into a target SVGElement (browser DOM).
 */
export async function renderBarcodeToSvgElement(
  svgElement: SVGElement,
  value: string,
  options: BarcodeRenderOptions,
): Promise<void> {
  const validation = validateBarcodeValue(options.format, value);
  if (!validation.valid) {
    throw new Error(validation.message);
  }
  const mod = await import('jsbarcode');
  const JsBarcode = mod.default ?? (mod as unknown as (...args: unknown[]) => void);
  (JsBarcode as (el: SVGElement, val: string, opts: Record<string, unknown>) => void)(svgElement, value.trim(), {
    format: options.format,
    width: options.width ?? 2,
    height: options.height ?? 80,
    displayValue: options.displayValue ?? true,
    lineColor: options.lineColor ?? '#0f172a',
    background: options.background ?? '#ffffff',
    margin: 12,
  });
}

/**
 * Converts a rendered barcode SVGElement into a downloadable PNG Blob in the browser.
 */
export async function exportBarcodeSvgToPngBlob(svgElement: SVGElement, scale = 2): Promise<Blob> {
  const xml = new XMLSerializer().serializeToString(svgElement);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not rasterize barcode SVG.'));
      el.src = url;
    });
    const w = Math.max(200, Math.round((img.naturalWidth || 360) * scale));
    const h = Math.max(80, Math.round((img.naturalHeight || 140) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed.'))), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
