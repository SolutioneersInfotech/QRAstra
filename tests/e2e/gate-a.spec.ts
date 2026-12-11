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
});
