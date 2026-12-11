import { describe, expect, it, vi } from 'vitest';
import {
  buildEmailPayload,
  buildEventPayload,
  buildLocationPayload,
  buildPhonePayload,
  buildSmsPayload,
  buildTextPayload,
  buildUpiPayload,
  buildUrlPayload,
  buildWifiPayload,
  clampQuietZone,
  MAX_TEXT_BYTES,
  MIN_QUIET_ZONE_MODULES,
  renderStyledQrSvg,
} from '@qrastra/qr-engine';
import { validateBarcodeValue } from '@qrastra/barcode-engine';
import {
  clampImageDimensions,
  MAX_SCAN_FILE_BYTES,
  MAX_SCAN_IMAGE_DIMENSION,
  stopMediaStream,
  validateScanFileSize,
} from '@qrastra/scanner';

describe('QR-02 Production Hardening: Quiet Zone, Customization, Payloads & Scanner Limits', () => {
  it('enforces a minimum 4-module quiet zone even when smaller margin is requested', () => {
    expect(MIN_QUIET_ZONE_MODULES).toBe(4);
    expect(clampQuietZone(0)).toBe(4);
    expect(clampQuietZone(2)).toBe(4);
    expect(clampQuietZone(6)).toBe(6);

    const rendered = renderStyledQrSvg('https://qrastra.solutioneers.in', { margin: 0 });
    const expectedTotal = rendered.moduleCount + 8;
    expect(rendered.svg).toContain(`viewBox="0 0 ${expectedTotal} ${expectedTotal}"`);
  });

  it('supports customized colors, gradients, shapes, and conservative logo embedding', () => {
    const safePngLogo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const res = renderStyledQrSvg('https://qrastra.solutioneers.in', {
      fg: '#1e1b4b',
      bg: '#ffffff',
      gradient: { enabled: true, type: 'linear', color2: '#4f46e5', rotation: 45 },
      dotShape: 'rounded',
      eyeFrame: 'rounded',
      eyeBall: 'circle',
      ecLevel: 'L',
      logo: { src: safePngLogo, size: 0.9, excavate: true },
    });

    // Logo embedding automatically bumps EC level from L to Q
    expect(res.effectiveEcLevel).toBe('Q');
    expect(res.svg).toContain('<linearGradient');
    expect(res.svg).toContain('<image href="data:image/png;base64,');
    expect(res.svg).not.toContain('<script');

    // Rejects SVG/scripted logo data URLs
    expect(() =>
      renderStyledQrSvg('https://qrastra.solutioneers.in', {
        logo: { src: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', size: 0.2, excavate: true },
      }),
    ).toThrow(/PNG, JPG, or WebP/i);

    // Sanitizes malicious color injection
    const sanitized = renderStyledQrSvg('https://qrastra.solutioneers.in', {
      fg: '" onclick="alert(1)',
      bg: 'javascript:alert(1)',
    });
    expect(sanitized.svg).not.toContain('onclick');
    expect(sanitized.svg).not.toContain('javascript:');
  });

  it('builds all supported payload types and rejects oversized payloads', () => {
    expect(buildUrlPayload({ url: 'qrastra.solutioneers.in' }).value).toBe('https://qrastra.solutioneers.in/');
    expect(buildUrlPayload({ url: 'javascript:alert(1)' }).errors.url).toBeDefined();
    expect(buildWifiPayload({ ssid: 'Guest', password: 'secret', encryption: 'WPA', hidden: true }).value).toBe(
      'WIFI:T:WPA;S:Guest;P:secret;H:true;;',
    );
    expect(buildUpiPayload({ vpa: 'shop@upi', name: 'Shop', amount: '100', note: 'Order', currency: 'INR' }).value).toContain(
      'upi://pay?',
    );
    expect(buildEmailPayload({ to: 'support@solutioneers.in', subject: 'Hi', body: 'Hello' }).value).toContain(
      'mailto:support@solutioneers.in',
    );
    expect(buildSmsPayload({ phone: '+919876543210', message: 'JOIN' }).value).toBe('smsto:+919876543210:JOIN');
    expect(buildLocationPayload({ lat: '28.6139', lng: '77.2090', label: '', mode: 'geo' }).value).toBe(
      'geo:28.6139,77.209',
    );
    expect(buildPhonePayload({ phone: '+91 98765 43210' }).value).toBe('tel:+919876543210');
    const event = buildEventPayload({
      title: 'Launch',
      location: 'HQ',
      start: '2026-12-15T10:00',
      end: '2026-12-15T11:00',
      description: 'Demo',
    });
    expect(event.value).toContain('BEGIN:VEVENT');
    expect(event.value).toContain('SUMMARY:Launch');

    const oversized = 'a'.repeat(MAX_TEXT_BYTES + 1);
    expect(buildTextPayload({ text: oversized }).errors.text).toBeDefined();
  });

  it('validates 1D barcodes and rejects malformed values', () => {
    expect(validateBarcodeValue('EAN13', '590123412345').valid).toBe(true);
    expect(validateBarcodeValue('EAN13', 'abc').valid).toBe(false);
    expect(validateBarcodeValue('CODE128', 'QRASTRA-2026').valid).toBe(true);
  });

  it('enforces scanner file size limits, image dimension clamping, and camera track cleanup', () => {
    expect(validateScanFileSize({ size: 0 }).valid).toBe(false);
    expect(validateScanFileSize({ size: MAX_SCAN_FILE_BYTES + 1 }).valid).toBe(false);
    expect(validateScanFileSize({ size: 1024 }).valid).toBe(true);

    const clamped = clampImageDimensions(8192, 4096);
    expect(clamped.width).toBeLessThanOrEqual(MAX_SCAN_IMAGE_DIMENSION);
    expect(clamped.height).toBeLessThanOrEqual(MAX_SCAN_IMAGE_DIMENSION);

    const stopA = vi.fn();
    const stopB = vi.fn();
    stopMediaStream({
      getTracks: () => [{ stop: stopA }, { stop: stopB }],
    } as unknown as MediaStream);
    expect(stopA).toHaveBeenCalledTimes(1);
    expect(stopB).toHaveBeenCalledTimes(1);
  });

  it('generates valid UPI QR SVG with 4-module quiet zone and customized gradient/shapes', () => {
    const upi = buildUpiPayload({
      vpa: 'qrastra@icici',
      name: 'Solutioneers',
      amount: '250.50',
      note: 'Invoice 42',
      currency: 'INR',
    });
    expect(upi.errors).toEqual({});
    expect(upi.value).toBe('upi://pay?pa=qrastra%40icici&cu=INR&pn=Solutioneers&am=250.50&tn=Invoice+42');

    const rendered = renderStyledQrSvg(upi.value, {
      fg: '#0f172a',
      bg: '#ffffff',
      dotShape: 'rounded',
      eyeFrame: 'circle',
      eyeBall: 'circle',
      gradient: { enabled: true, type: 'linear', color2: '#4f46e5', rotation: 45 },
      margin: 2,
    });
    expect(rendered.svg).toContain(`viewBox="0 0 ${rendered.moduleCount + 8} ${rendered.moduleCount + 8}"`);
    expect(rendered.svg).toContain('<linearGradient');
  });
});
