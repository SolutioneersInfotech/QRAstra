'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/lib/site';
import { useConsent } from '@/shared/consent/ConsentProvider';
import { readStoredConsent } from '@/shared/consent/consentManager';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

/**
 * Privacy-conscious event tracker.
 * Enforces explicit user analytics consent on every call (including after withdrawal)
 * and NEVER transmits raw QR payloads, Wi-Fi passwords, UPI IDs, contact details, scanned text, or filenames.
 */
export function trackToolEvent(
  eventName: 'tool_used' | 'export_downloaded' | 'scan_success',
  params: { tool: string; format?: string; mode?: string },
): void {
  if (typeof window === 'undefined') return;
  if (!siteConfig.analyticsEnabled || typeof window.gtag !== 'function') return;
  const consent = readStoredConsent();
  if (!consent.decided || !consent.analytics) return;

  window.gtag('event', eventName, {
    tool_slug: params.tool,
    export_format: params.format,
    mode: params.mode,
  });
}

export function AnalyticsScript() {
  const pathname = usePathname();
  const { consent } = useConsent();
  const lastTrackedPathRef = useRef<string | null>(null);

  const shouldLoad =
    siteConfig.analyticsEnabled &&
    Boolean(siteConfig.gaMeasurementId) &&
    consent.decided &&
    consent.analytics;

  useEffect(() => {
    if (!siteConfig.gaMeasurementId || typeof window === 'undefined') return;
    window[`ga-disable-${siteConfig.gaMeasurementId}`] = !shouldLoad;

    if (!shouldLoad) {
      lastTrackedPathRef.current = null;
      return;
    }

    const scriptId = 'qrastra-gtag-loader';
    if (!document.getElementById(scriptId)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer!.push(args);
      };
      window.gtag('js', new Date());
      window.gtag('config', siteConfig.gaMeasurementId, {
        anonymize_ip: true,
        send_page_view: false,
      });

      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(siteConfig.gaMeasurementId)}`;
      document.head.appendChild(script);
    }
  }, [shouldLoad]);

  useEffect(() => {
    if (!shouldLoad || typeof window.gtag !== 'function') return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    window.gtag('event', 'page_view', { page_path: pathname });
  }, [pathname, shouldLoad]);

  return null;
}
