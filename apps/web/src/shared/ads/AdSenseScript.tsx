'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/lib/site';
import { useConsent } from '@/shared/consent/ConsentProvider';

const NON_AD_ROUTES = new Set(['/privacy', '/privacy/', '/terms', '/terms/']);

export function AdSenseScript() {
  const pathname = usePathname();
  const { consent } = useConsent();

  const shouldLoad =
    !NON_AD_ROUTES.has(pathname) &&
    siteConfig.adsenseEnabled &&
    Boolean(siteConfig.adsensePublisherId) &&
    consent.decided &&
    consent.ads;

  useEffect(() => {
    if (!shouldLoad) return;
    const scriptId = 'qrastra-adsense-loader';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        siteConfig.adsensePublisherId,
      )}`;
      document.head.appendChild(script);
    }
  }, [shouldLoad]);

  return null;
}
