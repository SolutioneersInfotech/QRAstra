import QRCode from 'qrcode';
import { utf8ByteLength } from './payloads.js';

export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export const MIN_QUIET_ZONE_MODULES = 4;

export const MAX_BYTES_BY_EC: Record<QrErrorCorrectionLevel, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

export interface QrRenderOptions {
  errorCorrectionLevel?: QrErrorCorrectionLevel;
  margin?: number;
  width?: number;
  foreground?: string;
  background?: string;
}

export interface QrMatrix {
  size: number;
  version: number;
  ecLevel: QrErrorCorrectionLevel;
  modules: boolean[];
}

export function clampQuietZone(margin?: number): number {
  const n = Number(margin ?? MIN_QUIET_ZONE_MODULES);
  if (!Number.isFinite(n)) return MIN_QUIET_ZONE_MODULES;
  return Math.max(MIN_QUIET_ZONE_MODULES, Math.min(12, Math.round(n)));
}

export async function generateQrSvg(text: string, options: QrRenderOptions = {}): Promise<string> {
  if (!text) throw new Error('QR payload text cannot be empty.');
  const ecl = options.errorCorrectionLevel ?? 'M';
  const bytes = utf8ByteLength(text);
  if (bytes > MAX_BYTES_BY_EC[ecl]) {
    throw new Error(`Payload (${bytes} bytes) exceeds QR capacity for level ${ecl} (${MAX_BYTES_BY_EC[ecl]} bytes).`);
  }
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: ecl,
    margin: clampQuietZone(options.margin),
    width: options.width ?? 512,
    color: {
      dark: options.foreground ?? '#0f172a',
      light: options.background ?? '#ffffff',
    },
  });
}

export async function generateQrDataUrl(text: string, options: QrRenderOptions = {}): Promise<string> {
  if (!text) throw new Error('QR payload text cannot be empty.');
  const ecl = options.errorCorrectionLevel ?? 'M';
  const bytes = utf8ByteLength(text);
  if (bytes > MAX_BYTES_BY_EC[ecl]) {
    throw new Error(`Payload (${bytes} bytes) exceeds QR capacity for level ${ecl} (${MAX_BYTES_BY_EC[ecl]} bytes).`);
  }
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: ecl,
    margin: clampQuietZone(options.margin),
    width: options.width ?? 512,
    color: {
      dark: options.foreground ?? '#0f172a',
      light: options.background ?? '#ffffff',
    },
  });
}

export function generateQrMatrix(text: string, errorCorrectionLevel: QrErrorCorrectionLevel = 'M'): QrMatrix {
  if (!text) throw new Error('QR payload text cannot be empty.');
  const bytes = utf8ByteLength(text);
  if (bytes > MAX_BYTES_BY_EC[errorCorrectionLevel]) {
    throw new Error(
      `Payload (${bytes} bytes) exceeds QR capacity for level ${errorCorrectionLevel} (${MAX_BYTES_BY_EC[errorCorrectionLevel]} bytes).`,
    );
  }
  const qr = QRCode.create(text, { errorCorrectionLevel });
  const size = qr.modules.size;
  const modules: boolean[] = [];
  for (let i = 0; i < qr.modules.data.length; i++) {
    modules.push(Boolean(qr.modules.data[i]));
  }
  return { size, version: qr.version, ecLevel: errorCorrectionLevel, modules };
}

export function isFinderModule(size: number, row: number, col: number): boolean {
  const inBox = (r: number, c: number) => row >= r && row < r + 7 && col >= c && col < c + 7;
  return inBox(0, 0) || inBox(0, size - 7) || inBox(size - 7, 0);
}
