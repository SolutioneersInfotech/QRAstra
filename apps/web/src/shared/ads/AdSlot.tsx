'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/lib/site';
import { useConsent } from '@/shared/consent/ConsentProvider';

export type AdPlacement = keyof typeof siteConfig.adsenseSlots;

const NON_AD_ROUTES = new Set(['/privacy', '/privacy/', '/terms', '/terms/']);

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Consent-aware Google AdSense slot.
 * Renders nothing (no placeholder boxes, no scripts) when AdSense is disabled or unconfigured.
 */
export function AdSlot({ placement }: { placement: AdPlacement }) {
  const pathname = usePathname();
  const { consent } = useConsent();
  const pushedRef = useRef(false);

  const slotId = siteConfig.adsenseSlots[placement] || '';
  const shouldRender =
    !NON_AD_ROUTES.has(pathname) &&
    siteConfig.adsenseEnabled &&
    Boolean(siteConfig.adsensePublisherId) &&
    Boolean(slotId) &&
    consent.decided &&
    consent.ads;

  useEffect(() => {
    if (!shouldRender || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push errors when blocked by adblockers
    }
  }, [shouldRender]);

  if (!shouldRender) {
    return null;
  }

  return (
    <aside aria-label="Advertisement" className="my-6 flex justify-center">
      <ins
        className="adsbygoogle block w-full max-w-3xl min-h-[90px]"
        data-ad-client={siteConfig.adsensePublisherId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
