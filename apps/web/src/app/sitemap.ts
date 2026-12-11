import type { MetadataRoute } from 'next';
import { TOOL_REGISTRY } from '@/config/tools';
import { siteConfig } from '@/lib/site';

export const dynamic = 'force-static';

const STATIC_TRUST_ROUTES = ['/about/', '/privacy/', '/terms/', '/help/', '/contact/'];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteConfig.allowIndexing) {
    return [];
  }

  const now = new Date();
  const toolEntries: MetadataRoute.Sitemap = TOOL_REGISTRY.filter((t) => t.includeInSitemap).map((t) => ({
    url: `${siteConfig.siteUrl}${t.path === '/' ? '/' : `${t.path}/`}`,
    lastModified: now,
    changeFrequency: t.path === '/' ? 'weekly' : 'monthly',
    priority: t.path === '/' ? 1.0 : 0.8,
  }));

  const trustEntries: MetadataRoute.Sitemap = STATIC_TRUST_ROUTES.map((route) => ({
    url: `${siteConfig.siteUrl}${route}`,
    lastModified: now,
    changeFrequency: 'yearly',
    priority: 0.4,
  }));

  return [...toolEntries, ...trustEntries];
}
