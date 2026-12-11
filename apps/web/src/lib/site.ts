import type { Metadata } from 'next';
import { resolveFeatureFlags } from '@qrastra/shared';

export const siteConfig = {
  name: 'QRAstra',
  legalOwner: 'Solutioneers Infotech Pvt. Ltd.',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'https://qrastra.solutioneers.in').replace(/\/+$/, ''),
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING !== 'false',
  adsenseEnabled: process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true',
  adsensePublisherId: process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '',
  googleCmpEnabled:
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED === 'true' &&
    Boolean(process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID),
  adsenseSlots: {
    'homepage-mid': process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOMEPAGE_MID || '',
    'below-tool': process.env.NEXT_PUBLIC_ADSENSE_SLOT_BELOW_TOOL || '',
    'between-sections': process.env.NEXT_PUBLIC_ADSENSE_SLOT_BETWEEN_SECTIONS || '',
  },
  analyticsEnabled:
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true' &&
    Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@solutioneers.in',
} as const;

export function getWebFeatureFlags() {
  return resolveFeatureFlags({
    NEXT_PUBLIC_FEATURE_GATE_A_STATIC: process.env.NEXT_PUBLIC_FEATURE_GATE_A_STATIC ?? 'true',
    NEXT_PUBLIC_FEATURE_GATE_B_SMART_LINKS: 'false',
    NEXT_PUBLIC_FEATURE_GATE_C_PUBLIC_REDIRECTS: 'false',
    NEXT_PUBLIC_ADSENSE_ENABLED: process.env.NEXT_PUBLIC_ADSENSE_ENABLED ?? 'false',
  });
}

export function buildPageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const cleanPath = opts.path === '/' ? '/' : `${opts.path.replace(/\/+$/, '')}/`;
  const canonical = `${siteConfig.siteUrl}${cleanPath}`;
  const shouldIndex = siteConfig.allowIndexing && !opts.noIndex;

  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical },
    robots: shouldIndex ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: `${opts.title} | ${siteConfig.name}`,
      description: opts.description,
      url: canonical,
      siteName: siteConfig.name,
      type: 'website',
      images: [{ url: `${siteConfig.siteUrl}/og-image.svg`, width: 1200, height: 630, alt: `${siteConfig.name} — QR & Barcode Utilities` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${opts.title} | ${siteConfig.name}`,
      description: opts.description,
      images: [`${siteConfig.siteUrl}/og-image.svg`],
    },
  };
}
