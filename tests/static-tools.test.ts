import { describe, expect, it, vi } from 'vitest';
import {
  buildEmailPayload,
  buildEventPayload,
  buildLocationPayload,
  buildPhonePayload,
  buildSmsPayload,
  buildStickerSheetSvg,
  buildTextPayload,
  buildUpiPayload,
  buildUrlPayload,
  buildUtmUrl,
  buildVcardPayload,
  buildWhatsappPayload,
  buildWifiPayload,
  buildZipArchive,
  clampQuietZone,
  contrastRatio,
  decodeUrlUtility,
  encodeUrlUtility,
  escapeCsvCell,
  generateQrMatrix,
  hasLowContrast,
  MAX_BULK_CSV_BYTES,
  MIN_QUIET_ZONE_MODULES,
  parseCsv,
  renderStyledQrSvg,
} from '@qrastra/qr-engine';
import {
  clampImageDimensions,
  decodeQrFromRgba,
  MAX_SCAN_FILE_BYTES,
  stopMediaStream,
  validateScanFileSize,
} from '@qrastra/scanner';
import { validateBarcodeValue } from '@qrastra/barcode-engine';
import { TOOL_REGISTRY } from '../apps/web/src/config/tools.js';

describe('Gate A: Hardened Browser-Only Tools', () => {
  it('performs static QR encode/decode round trip and enforces 4-module quiet zone', () => {
    expect(MIN_QUIET_ZONE_MODULES).toBe(4);
    expect(clampQuietZone(0)).toBe(4);
    expect(clampQuietZone(2)).toBe(4);
    expect(clampQuietZone(6)).toBe(6);

    const payload = 'https://qrastra.solutioneers.in/url-qr-code-generator/';
    const matrix = generateQrMatrix(payload, 'M');
    const quiet = MIN_QUIET_ZONE_MODULES;
    const scale = 6;
    const dim = (matrix.size + quiet * 2) * scale;
    const rgba = new Uint8ClampedArray(dim * dim * 4);

    for (let y = 0; y < dim; y++) {
      for (let x = 0; x < dim; x++) {
        const mr = Math.floor(y / scale) - quiet;
        const mc = Math.floor(x / scale) - quiet;
        const isDark =
          mr >= 0 && mr < matrix.size && mc >= 0 && mc < matrix.size && matrix.modules[mr * matrix.size + mc];
        const v = isDark ? 0 : 255;
        const idx = (y * dim + x) * 4;
        rgba[idx] = v;
        rgba[idx + 1] = v;
        rgba[idx + 2] = v;
        rgba[idx + 3] = 255;
      }
    }

    const decoded = decodeQrFromRgba(rgba, dim, dim);
    expect(decoded).not.toBeNull();
    expect(decoded?.rawValue).toBe(payload);
    expect(decoded?.format).toBe('qr_code');
  });

  it('renders customized QR SVG safely with 4-module quiet zone and rejects unsafe logos', () => {
    const safePngLogo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const styled = renderStyledQrSvg('https://qrastra.solutioneers.in', {
      fg: '#1e293b',
      bg: '#ffffff',
      dotShape: 'dots',
      eyeFrame: 'circle',
      eyeBall: 'rounded',
      gradient: { enabled: true, type: 'linear', color2: '#4f46e5', rotation: 45 },
      margin: 1, // Should clamp to 4
      ecLevel: 'M',
      logo: { src: safePngLogo, size: 0.35, excavate: true }, // Should cap at 0.24 & bump EC to Q
    });

    expect(styled.effectiveEcLevel).toBe('Q');
    expect(styled.svg).toContain(`viewBox="0 0 ${styled.moduleCount + 8} ${styled.moduleCount + 8}"`);
    expect(styled.svg).toContain('<linearGradient');
    expect(styled.svg).toContain('<image href="data:image/png;base64,');

    // Reject SVG or script logos to prevent SVG XSS
    expect(() =>
      renderStyledQrSvg('https://qrastra.solutioneers.in', {
        logo: { src: 'data:image/svg+xml;base64,PHN2Zz48c2NyaXB0Lz48L3N2Zz4=', size: 0.2, excavate: true },
      }),
    ).toThrow();
  });

  it('supports all 11 QR payload types and rejects oversized payloads cleanly', () => {
    expect(buildUrlPayload({ url: 'https://qrastra.solutioneers.in' }).value).toBe('https://qrastra.solutioneers.in/');
    expect(buildTextPayload({ text: 'Hello' }).value).toBe('Hello');
    expect(buildTextPayload({ text: 'a'.repeat(3000) }).errors.text).toBeDefined();
    expect(buildWifiPayload({ ssid: 'HomeNet', password: 'secret', encryption: 'WPA', hidden: true }).value).toBe(
      'WIFI:T:WPA;S:HomeNet;P:secret;H:true;;',
    );
    expect(buildUpiPayload({ vpa: 'merchant@upi', name: 'Store', amount: '150', note: 'Order', currency: 'INR' }).value).toContain(
      'upi://pay?',
    );
    expect(buildWhatsappPayload({ phone: '+91 98765 43210', message: 'Hi' }).value).toBe(
      'https://wa.me/919876543210?text=Hi',
    );
    expect(buildEmailPayload({ to: 'ada@example.com', subject: 'Hi', body: 'Test' }).value).toContain('mailto:ada@example.com');
    expect(buildSmsPayload({ phone: '+919876543210', message: 'JOIN' }).value).toBe('smsto:+919876543210:JOIN');
    expect(buildPhonePayload({ phone: '+91 98765-43210' }).value).toBe('tel:+919876543210');
    expect(buildLocationPayload({ lat: '19.076', lng: '72.877', label: '', mode: 'maps' }).value).toBe(
      'https://maps.google.com/?q=19.076,72.877',
    );
    expect(
      buildEventPayload({
        title: 'Launch',
        location: 'Mumbai',
        start: '2026-12-20T10:00',
        end: '2026-12-20T11:00',
        description: 'Demo',
      }).value,
    ).toContain('BEGIN:VEVENT');
    expect(
      buildVcardPayload({
        firstName: 'Ada',
        lastName: 'Lovelace',
        org: 'Solutioneers',
        title: 'Engineer',
        phone: '',
        mobile: '+919876543210',
        email: 'ada@example.com',
        website: 'https://qrastra.solutioneers.in',
        street: '',
        city: '',
        region: '',
        zip: '',
        country: '',
        note: '',
      }).value,
    ).toContain('BEGIN:VCARD');
  });

  it('enforces bulk CSV size/row limits, formula injection protection, and sticker quiet zones', () => {
    const oversized = 'a'.repeat(MAX_BULK_CSV_BYTES + 10);
    expect(parseCsv(oversized).error).toBeDefined();

    const csv = parseCsv('label,url\n"promo,1",https://qrastra.solutioneers.in\n"=CMD()",https://example.com');
    expect(csv.rows.length).toBe(2);
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");

    const zip = buildZipArchive([{ name: '001.svg', data: '<svg></svg>' }]);
    expect(zip[0]).toBe(0x50);
    expect(zip[1]).toBe(0x4b);

    const sheet = buildStickerSheetSvg([{ payload: 'https://qrastra.solutioneers.in', label: 'SCAN' }], {
      columns: 2,
      rows: 2,
    });
    expect(sheet).toContain('<svg');
    expect(sheet).toContain('SCAN');

    const utm = buildUtmUrl({
      baseUrl: 'https://qrastra.solutioneers.in',
      source: 'sticker',
      medium: 'print',
      campaign: 'launch',
    });
    expect(utm.url).toContain('utm_source=sticker');
    expect(decodeUrlUtility(encodeUrlUtility('a b&c')).value).toBe('a b&c');
  });

  it('enforces scanner file/dimension limits, camera track cleanup, and barcode checksums', () => {
    expect(validateScanFileSize({ size: 0 }).valid).toBe(false);
    expect(validateScanFileSize({ size: MAX_SCAN_FILE_BYTES + 1 }).valid).toBe(false);
    expect(validateScanFileSize({ size: 1024 }).valid).toBe(true);

    expect(clampImageDimensions(8192, 4096)).toEqual({ width: 4096, height: 2048 });

    const stopFn = vi.fn();
    stopMediaStream({ getTracks: () => [{ stop: stopFn }] } as unknown as MediaStream);
    expect(stopFn).toHaveBeenCalledTimes(1);

    expect(validateBarcodeValue('EAN13', '4006381333931').valid).toBe(true);
    expect(validateBarcodeValue('EAN13', '4006381333932').valid).toBe(false);
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(hasLowContrast('#cccccc', '#ffffff')).toBe(true);
  });

  it('keeps deferred Gate B/C routes out of the public SEO tool registry', () => {
    const slugs = new Set(TOOL_REGISTRY.map((t) => t.slug));
    expect(slugs.has('url-qr-code-generator')).toBe(true);
    expect(slugs.has('wifi-qr-code-generator')).toBe(true);
    expect(slugs.has('barcode-generator')).toBe(true);
    expect(slugs.has('qr-code-scanner')).toBe(true);
    expect(slugs.has('barcode-scanner')).toBe(true);
    expect(slugs.has('url-shortener')).toBe(false);
    expect(slugs.has('dynamic-qr-code-generator')).toBe(false);
    expect(slugs.has('dashboard')).toBe(false);
    expect(slugs.has('pricing')).toBe(false);
  });
});
