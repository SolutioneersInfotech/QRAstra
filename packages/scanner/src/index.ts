import jsQR from 'jsqr';
import {
  BarcodeFormat,
  BinaryBitmap,
  DecodeHintType,
  HybridBinarizer,
  MultiFormatReader,
  RGBLuminanceSource,
} from '@zxing/library';

export const MAX_SCAN_FILE_BYTES = 10 * 1024 * 1024; // 10 MiB
export const MAX_SCAN_IMAGE_DIMENSION = 4096;

export interface ScanResult {
  rawValue: string;
  format: string;
}

export function validateScanFileSize(file: { size: number }): { valid: boolean; error?: string } {
  if (file.size <= 0) {
    return { valid: false, error: 'Selected file is empty.' };
  }
  if (file.size > MAX_SCAN_FILE_BYTES) {
    return {
      valid: false,
      error: `Image file exceeds the ${Math.round(MAX_SCAN_FILE_BYTES / (1024 * 1024))} MB upload limit.`,
    };
  }
  return { valid: true };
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
  if (width <= 0 || height <= 0 || data.length < width * height * 4) return null;
  const result = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  if (!result || !result.data) return null;
  return {
    rawValue: result.data,
    format: 'qr_code',
  };
}

/**
 * Cross-browser QR and 1D barcode decoder from RGBA pixels using @zxing/library.
 * Works on Firefox, Safari, Chrome, and Node without requiring native BarcodeDetector.
 */
export function decodeAnyBarcodeFromRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): ScanResult | null {
  const qr = decodeQrFromRgba(data, width, height);
  if (qr) return qr;

  if (width <= 0 || height <= 0 || data.length < width * height * 4) return null;

  try {
    // Convert RGBA to grayscale luminance bytes for RGBLuminanceSource
    const luminances = new Uint8ClampedArray(width * height);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      luminances[j] = ((r * 306 + g * 601 + b * 117) >> 10) & 0xff;
    }

    const source = new RGBLuminanceSource(luminances, width, height);
    const bitmap = new BinaryBitmap(new HybridBinarizer(source));
    const reader = new MultiFormatReader();
    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.TRY_HARDER, true);
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.QR_CODE,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.ITF,
      BarcodeFormat.CODABAR,
    ]);
    reader.setHints(hints);

    const decoded = reader.decode(bitmap);
    const text = decoded.getText();
    if (!text) return null;
    return {
      rawValue: text,
      format: BarcodeFormat[decoded.getBarcodeFormat()]?.toLowerCase() ?? 'barcode',
    };
  } catch {
    return null;
  }
}

export function clampImageDimensions(width: number, height: number): { width: number; height: number } {
  if (width <= MAX_SCAN_IMAGE_DIMENSION && height <= MAX_SCAN_IMAGE_DIMENSION) {
    return { width, height };
  }
  const scale = Math.min(MAX_SCAN_IMAGE_DIMENSION / width, MAX_SCAN_IMAGE_DIMENSION / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Decodes a QR code or 1D barcode from an HTMLImageElement, HTMLCanvasElement, or HTMLVideoElement in the browser.
 */
export async function decodeImageInBrowser(
  source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap,
): Promise<ScanResult | null> {
  if (typeof document === 'undefined') {
    throw new Error('decodeImageInBrowser requires a browser DOM environment.');
  }

  const rawWidth =
    'naturalWidth' in source
      ? source.naturalWidth
      : 'videoWidth' in source
        ? source.videoWidth
        : source.width;
  const rawHeight =
    'naturalHeight' in source
      ? source.naturalHeight
      : 'videoHeight' in source
        ? source.videoHeight
        : source.height;
  if (!rawWidth || !rawHeight) return null;

  const { width, height } = clampImageDimensions(rawWidth, rawHeight);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);

  const decoded = decodeAnyBarcodeFromRgba(imageData.data, width, height);
  if (decoded) return decoded;

  // Optional native BarcodeDetector fallback for any additional platform formats
  const globalAny = globalThis as unknown as {
    BarcodeDetector?: new () => { detect: (img: ImageBitmapSource) => Promise<Array<{ rawValue: string; format: string }>> };
  };
  if (globalAny.BarcodeDetector) {
    try {
      const detector = new globalAny.BarcodeDetector();
      const detected = await detector.detect(canvas);
      const first = detected[0];
      if (first?.rawValue) {
        return { rawValue: first.rawValue, format: first.format };
      }
    } catch {
      // Ignore native detector errors
    }
  }

  return null;
}

/**
 * Stops all active media tracks on a MediaStream safely.
 */
export function stopMediaStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // Ignore already-stopped track errors
    }
  }
}
