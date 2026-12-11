import jsQR from 'jsqr';

export interface ScanResult {
  rawValue: string;
  format: 'qr_code' | string;
}

/**
 * Decodes a QR code from raw RGBA pixel data (browser Canvas ImageData or test buffer).
 * Purely local — zero backend or network calls.
 */
export function decodeQrFromRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): ScanResult | null {
  const result = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  if (!result || !result.data) return null;
  return {
    rawValue: result.data,
    format: 'qr_code',
  };
}

/**
 * Decodes a QR code or barcode from an HTMLImageElement, HTMLCanvasElement, or ImageBitmap in the browser.
 */
export async function decodeImageInBrowser(
  source: HTMLImageElement | HTMLCanvasElement | ImageBitmap,
): Promise<ScanResult | null> {
  if (typeof document === 'undefined') {
    throw new Error('decodeImageInBrowser requires a browser DOM environment.');
  }

  const width = 'naturalWidth' in source ? source.naturalWidth : source.width;
  const height = 'naturalHeight' in source ? source.naturalHeight : source.height;
  if (!width || !height) return null;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);

  const qrResult = decodeQrFromRgba(imageData.data, width, height);
  if (qrResult) return qrResult;

  // Fallback to native BarcodeDetector when available for 1D barcodes (EAN-13, Code128, etc.)
  const globalAny = globalThis as unknown as {
    BarcodeDetector?: new () => { detect: (img: ImageBitmapSource) => Promise<Array<{ rawValue: string; format: string }>> };
  };
  if (globalAny.BarcodeDetector) {
    const detector = new globalAny.BarcodeDetector();
    const detected = await detector.detect(canvas);
    const first = detected[0];
    if (first?.rawValue) {
      return { rawValue: first.rawValue, format: first.format };
    }
  }

  return null;
}
