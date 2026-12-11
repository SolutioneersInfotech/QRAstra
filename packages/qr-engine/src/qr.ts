import QRCode from 'qrcode';

export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrRenderOptions {
  errorCorrectionLevel?: QrErrorCorrectionLevel;
  margin?: number;
  width?: number;
  foreground?: string;
  background?: string;
}

export interface QrMatrix {
  size: number;
  modules: boolean[];
}

export async function generateQrSvg(text: string, options: QrRenderOptions = {}): Promise<string> {
  if (!text) throw new Error('QR payload text cannot be empty.');
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: options.errorCorrectionLevel ?? 'M',
    margin: options.margin ?? 2,
    width: options.width ?? 320,
    color: {
      dark: options.foreground ?? '#111827',
      light: options.background ?? '#ffffff',
    },
  });
}

export async function generateQrDataUrl(text: string, options: QrRenderOptions = {}): Promise<string> {
  if (!text) throw new Error('QR payload text cannot be empty.');
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: options.errorCorrectionLevel ?? 'M',
    margin: options.margin ?? 2,
    width: options.width ?? 512,
    color: {
      dark: options.foreground ?? '#111827',
      light: options.background ?? '#ffffff',
    },
  });
}

export function generateQrMatrix(text: string, errorCorrectionLevel: QrErrorCorrectionLevel = 'M'): QrMatrix {
  if (!text) throw new Error('QR payload text cannot be empty.');
  const qr = QRCode.create(text, { errorCorrectionLevel });
  const size = qr.modules.size;
  const modules: boolean[] = [];
  for (let i = 0; i < qr.modules.data.length; i++) {
    modules.push(Boolean(qr.modules.data[i]));
  }
  return { size, modules };
}
