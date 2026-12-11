import type { Metadata } from 'next';
import { resolveFeatureFlags } from '@qrastra/shared';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://qrastra.com').replace(/\/+$/, '');
export const REDIRECT_BASE_URL = (process.env.NEXT_PUBLIC_REDIRECT_BASE_URL ?? 'https://qras.to').replace(/\/+$/, '');
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/+$/, '');
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '';

export function getWebFeatureFlags() {
  return resolveFeatureFlags({
    NEXT_PUBLIC_FEATURE_GATE_A_STATIC: process.env.NEXT_PUBLIC_FEATURE_GATE_A_STATIC,
    NEXT_PUBLIC_FEATURE_GATE_B_SMART_LINKS: process.env.NEXT_PUBLIC_FEATURE_GATE_B_SMART_LINKS,
    NEXT_PUBLIC_FEATURE_GATE_C_PUBLIC_REDIRECTS: process.env.NEXT_PUBLIC_FEATURE_GATE_C_PUBLIC_REDIRECTS,
    NEXT_PUBLIC_ADSENSE_ENABLED: process.env.NEXT_PUBLIC_ADSENSE_ENABLED,
  });
}

export function buildPageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = `${SITE_URL}${opts.path === '/' ? '/' : `${opts.path.replace(/\/+$/, '')}/`}`;
  return {
    title: `${opts.title} | QRAstra`,
    description: opts.description,
    alternates: { canonical },
    robots: opts.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: `${opts.title} | QRAstra`,
      description: opts.description,
      url: canonical,
      siteName: 'QRAstra',
      type: 'website',
    },
  };
}
