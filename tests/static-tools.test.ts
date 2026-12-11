import { describe, expect, it } from 'vitest';
import {
  buildStickerSheetSvg,
  buildUrlPayload,
  buildUtmUrl,
  buildVcardPayload,
  buildWhatsappPayload,
  buildZipArchive,
  contrastRatio,
  decodeUrlUtility,
  encodeUrlUtility,
  escapeCsvCell,
  generateQrMatrix,
  hasLowContrast,
  parseCsv,
} from '@qrastra/qr-engine';
import { decodeQrFromRgba } from '@qrastra/scanner';
import { validateBarcodeValue } from '@qrastra/barcode-engine';

describe('Gate A: Browser-only static tools (zero backend)', () => {
  it('performs static QR encode/decode round trip', () => {
    const payload = 'https://qrastra.com/qr-code-templates/?ref=test';
    const matrix = generateQrMatrix(payload, 'M');
    const quiet = 4;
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

  it('builds valid WhatsApp, UTM, vCard, URL codec, and sticker sheet outputs', () => {
    const wa = buildWhatsappPayload({ phone: '+1 (415) 555-0199', message: 'Hello QRAstra' });
    expect(wa.value).toBe('https://wa.me/14155550199?text=Hello%20QRAstra');

    const utm = buildUtmUrl({
      baseUrl: 'https://qrastra.com',
      source: 'sticker',
      medium: 'print',
      campaign: 'launch',
    });
    expect(utm.url).toContain('utm_source=sticker');
    expect(utm.url).toContain('utm_medium=print');
    expect(utm.url).toContain('utm_campaign=launch');

    const encoded = encodeUrlUtility('a b&c', 'component');
    expect(encoded).toBe('a%20b%26c');
    expect(decodeUrlUtility(encoded, 'component').value).toBe('a b&c');

    const vcard = buildVcardPayload({
      firstName: 'Ada',
      lastName: 'Lovelace',
      org: 'Solutioneers',
      title: 'Engineer',
      phone: '',
      mobile: '+14155550100',
      email: 'ada@example.com',
      website: 'https://qrastra.com',
      street: '',
      city: '',
      region: '',
      zip: '',
      country: '',
      note: '',
    });
    expect(vcard.value).toContain('BEGIN:VCARD');
    expect(vcard.value).toContain('FN:Ada Lovelace');

    const sheet = buildStickerSheetSvg([{ payload: 'https://qrastra.com', label: 'SCAN' }], {
      columns: 2,
      rows: 2,
    });
    expect(sheet).toContain('<svg');
    expect(sheet).toContain('SCAN');
  });

  it('parses CSV safely, prevents spreadsheet formula injection, and builds valid ZIP archive', () => {
    const csv = parseCsv('label,url\n"promo,1",https://qrastra.com\n"=CMD()",https://example.com');
    expect(csv.headers).toEqual(['label', 'url']);
    expect(csv.rows.length).toBe(2);
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");

    const zip = buildZipArchive([
      { name: '001.svg', data: '<svg></svg>' },
      { name: 'manifest.csv', data: 'a,b\n1,2' },
    ]);
    // ZIP local file header signature PK\x03\x04
    expect(zip[0]).toBe(0x50);
    expect(zip[1]).toBe(0x4b);
    expect(zip[2]).toBe(0x03);
    expect(zip[3]).toBe(0x04);
  });

  it('validates barcode checksums and QR contrast ratios', () => {
    expect(validateBarcodeValue('EAN13', '4006381333931').valid).toBe(true);
    expect(validateBarcodeValue('EAN13', '4006381333932').valid).toBe(false);
    expect(validateBarcodeValue('CODE128', 'QRASTRA-123').valid).toBe(true);
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(hasLowContrast('#cccccc', '#ffffff')).toBe(true);
    expect(buildUrlPayload({ url: 'javascript:alert(1)' }).errors.url).toBeDefined();
  });
});
