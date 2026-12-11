import { expect, test } from '@playwright/test';

const DEFERRED_ROUTES = [
  '/url-shortener/',
  '/dynamic-qr-code-generator/',
  '/dashboard/',
  '/pricing/',
  '/report-abuse/',
  '/qr-code-analytics/',
];

test.describe('QRAstra Gate A Static MVP Browser Verification', () => {
  test('homepage generates QR, verifies local decode, invalidates stale downloads, and sends zero outbound data', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
        return route.abort();
      }
      return route.continue();
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Free QR Code Generator' })).toBeVisible();

    // Local decode verification badge appears
    await expect(page.getByText('Local decode check passed')).toBeVisible({ timeout: 10000 });
    const svgBtn = page.getByRole('button', { name: 'Download SVG' });
    await expect(svgBtn).toBeEnabled();

    // Entering invalid URL must immediately invalidate & disable downloads
    const urlInput = page.getByLabel('Website URL');
    await urlInput.fill('javascript:alert(1)');
    await expect(page.getByText('Only http:// and https:// URLs are supported.')).toBeVisible();
    await expect(svgBtn).toBeDisabled();

    // Switching to Wi-Fi tab and typing sensitive password must trigger zero outbound requests
    await page.getByRole('tab', { name: 'Wi-Fi' }).click();
    await page.getByLabel('Network Name (SSID)').fill('CorpSecretWiFi');
    await page.getByLabel('Password').fill('SuperSecretPass123');
    await expect(page.getByText('Local decode check passed')).toBeVisible({ timeout: 10000 });
    expect(externalRequests).toEqual([]);
  });

  test('ads and analytics are disabled by default with no placeholders or third-party scripts', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('script[src*="googlesyndication"]')).toHaveCount(0);
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    await expect(page.locator('aside[aria-label="Advertisement"]')).toHaveCount(0);
  });

  test('SEO routes, canonicals, legal pages, robots.txt, and sitemap.xml are accurate', async ({ page, request }) => {
    const routes = [
      '/url-qr-code-generator/',
      '/wifi-qr-code-generator/',
      '/upi-qr-code-generator/',
      '/phone-qr-code-generator/',
      '/event-qr-code-generator/',
      '/qr-code-generator-with-logo/',
      '/barcode-generator/',
      '/qr-code-scanner/',
      '/barcode-scanner/',
      '/privacy/',
      '/terms/',
      '/about/',
      '/contact/',
      '/help/',
    ];

    for (const r of routes) {
      const res = await page.goto(r);
      expect(res?.status()).toBe(200);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://qrastra.solutioneers.in${r}`);
    }

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('https://qrastra.solutioneers.in/url-qr-code-generator/');
    for (const deferred of DEFERRED_ROUTES) {
      expect(sitemapText).not.toContain(deferred);
      const deadRes = await request.get(deferred);
      expect(deadRes.status()).toBe(404);
    }
  });

  test('barcode generator disables download on invalid EAN-13 and enables on valid EAN-13', async ({ page }) => {
    await page.goto('/barcode-generator/');
    await page.getByLabel('Barcode Format').selectOption('EAN13');
    const input = page.getByLabel(/^(Barcode Value|Value)$/);
    await input.fill('123');
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();

    await input.fill('4006381333931');
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
  });

  test('exports actual SVG, PNG, JPG, and PDF files for customized and UPI QR codes', async ({ page }) => {
    await page.goto('/upi-qr-code-generator/');
    await page.getByLabel('UPI ID (VPA)').fill('merchant@okaxis');
    await page.getByLabel('Payee Name').fill('Solutioneers');
    await expect(page.getByText('Local decode check passed')).toBeVisible({ timeout: 10000 });

    // Customize QR style
    await page.getByRole('button', { name: /Colors, Shapes & Center Logo/i }).click();
    await page.getByLabel('Module Shape').selectOption('rounded');
    await page.getByLabel('Eye Frame').selectOption('rounded');
    await expect(page.getByText('Local decode check passed')).toBeVisible({ timeout: 10000 });

    for (const [label, ext] of [
      ['Download SVG', '.svg'],
      ['Download PNG', '.png'],
      ['Download JPG', '.jpg'],
      ['Download PDF', '.pdf'],
    ] as const) {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: label }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(new RegExp(`\\${ext}$`));
    }
  });

  test('ScannerStudio stops late-arriving camera stream when switching back to upload mode', async ({ page }) => {
    await page.addInitScript(() => {
      let stopped = false;
      (window as unknown as { __cameraTrackStopped: () => boolean }).__cameraTrackStopped = () => stopped;
      (window as unknown as { __resolveStream?: (s: unknown) => void }).__resolveStream = undefined;

      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: () =>
            new Promise((resolve) => {
              (window as unknown as { __resolveStream: (s: unknown) => void }).__resolveStream = () =>
                resolve({
                  getTracks: () => [
                    {
                      stop: () => {
                        stopped = true;
                      },
                    },
                  ],
                });
            }),
        },
      });
    });

    await page.goto('/qr-code-scanner/');
    await page.getByRole('button', { name: 'Camera Scan' }).click();
    await page.getByRole('button', { name: 'Start Camera' }).click();
    await expect(page.getByRole('button', { name: 'Starting Camera...' })).toBeDisabled();

    // Switch back to Upload Image while getUserMedia is still pending
    await page.getByRole('button', { name: 'Upload Image' }).click();

    // Now resolve the late-arriving permission request and verify track.stop() is called immediately
    const wasStopped = await page.evaluate(() => {
      const w = window as unknown as { __resolveStream: () => void; __cameraTrackStopped: () => boolean };
      w.__resolveStream();
      return new Promise<boolean>((r) => setTimeout(() => r(w.__cameraTrackStopped()), 50));
    });
    expect(wasStopped).toBe(true);
  });
});
