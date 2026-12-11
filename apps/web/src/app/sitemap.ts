import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

const INDEXABLE_ROUTES = [
  '/',
  '/barcode/',
  '/scanner/',
  '/url-shortener/',
  '/dynamic-qr-code-generator/',
  '/bulk-qr-code-generator/',
  '/qr-code-analytics/',
  '/qr-code-templates/',
  '/whatsapp-link-generator/',
  '/utm-builder/',
  '/url-encoder-decoder/',
  '/qr-code-sticker-generator/',
  '/qr-code-for-business-card/',
  '/pricing/',
  '/report-abuse/',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return INDEXABLE_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '/' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1.0 : 0.8,
  }));
}
