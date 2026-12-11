import { expect, test } from '@playwright/test';

test.describe('QRAstra Static MVP Browser Verification', () => {
  test('renders QR preview, prevents stale downloads on invalid input, and blocks outbound leaks', async ({ page }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('QR Code Generator');

    // Safe <img> preview renders and local decode check passes
    await expect(page.getByAltText('Generated QR code preview')).toBeVisible();
    await expect(page.getByText(/Local decode check passed/i)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeEnabled();

    // Enter invalid URL -> stale downloads must be disabled immediately
    const urlInput = page.getByLabel('Website URL');
    await urlInput.fill('javascript:alert(1)');
    await expect(page.getByText('Only http:// and https:// URLs are supported.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled();

    // Ads & analytics disabled by default -> zero external ad/analytics requests
    expect(externalRequests).toEqual([]);
  });

  test('loads dedicated SEO, barcode, scanner, and legal/trust routes with canonical metadata', async ({ page }) => {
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

    for (const route of routes) {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://qrastra.solutioneers.in${route}`);
    }
  });

  test('excludes deferred Gate B/C routes from export and sitemap.xml', async ({ page, request }) => {
    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();
    expect(xml).toContain('https://qrastra.solutioneers.in/wifi-qr-code-generator/');
    expect(xml).not.toContain('/url-shortener');
    expect(xml).not.toContain('/dynamic-qr-code-generator');
    expect(xml).not.toContain('/dashboard');
    expect(xml).not.toContain('/pricing');

    const deferred = await page.goto('/url-shortener/');
    expect(deferred?.status()).toBe(404);
  });

  test('prevents horizontal overflow on mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
