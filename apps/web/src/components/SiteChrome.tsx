'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { siteConfig } from '@/lib/site';
import { useConsent } from '@/shared/consent/ConsentProvider';

const PRIMARY_NAV = [
  { href: '/', label: 'QR Generator' },
  { href: '/qr-code-generator-with-logo', label: 'Logo QR' },
  { href: '/qr-code-scanner', label: 'QR Scanner' },
  { href: '/barcode-generator', label: 'Barcode' },
  { href: '/barcode-scanner', label: 'Barcode Scanner' },
  { href: '/bulk-qr-code-generator', label: 'Bulk CSV' },
  { href: '/qr-code-sticker-generator', label: 'Stickers' },
];

const QR_TOOLS = [
  { href: '/url-qr-code-generator', label: 'URL QR Code' },
  { href: '/wifi-qr-code-generator', label: 'Wi-Fi QR Code' },
  { href: '/upi-qr-code-generator', label: 'UPI Payment QR' },
  { href: '/whatsapp-qr-code-generator', label: 'WhatsApp QR' },
  { href: '/vcard-qr-code-generator', label: 'vCard QR Code' },
  { href: '/phone-qr-code-generator', label: 'Phone QR Code' },
  { href: '/event-qr-code-generator', label: 'Event QR Code' },
  { href: '/email-qr-code-generator', label: 'Email QR Code' },
  { href: '/sms-qr-code-generator', label: 'SMS QR Code' },
  { href: '/location-qr-code-generator', label: 'Location QR Code' },
  { href: '/text-qr-code-generator', label: 'Text QR Code' },
  { href: '/qr-code-templates', label: 'QR Templates' },
];

const BARCODE_AND_SCAN_TOOLS = [
  { href: '/barcode-generator', label: 'Barcode Generator' },
  { href: '/barcode-scanner', label: 'Barcode Scanner' },
  { href: '/qr-code-scanner', label: 'QR Code Scanner' },
  { href: '/bulk-qr-code-generator', label: 'Bulk CSV QR' },
  { href: '/qr-code-sticker-generator', label: 'Sticker Sheets' },
  { href: '/qr-code-for-business-card', label: 'Business Card .vcf' },
  { href: '/whatsapp-link-generator', label: 'WhatsApp Link' },
  { href: '/utm-builder', label: 'UTM Builder' },
  { href: '/url-encoder-decoder', label: 'URL Encoder/Decoder' },
];

const TRUST_LINKS = [
  { href: '/about', label: 'About & Licenses' },
  { href: '/help', label: 'Help & FAQ' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/contact', label: 'Contact' },
];

function QrAstraLogoMark() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className="h-7 w-7 shrink-0" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#4F46E5" />
      <rect x="12" y="12" width="16" height="16" rx="3" stroke="#FFFFFF" strokeWidth="4" />
      <rect x="17" y="17" width="6" height="6" rx="1.5" fill="#FFFFFF" />
      <rect x="36" y="12" width="16" height="16" rx="3" stroke="#FFFFFF" strokeWidth="4" />
      <rect x="41" y="17" width="6" height="6" rx="1.5" fill="#FFFFFF" />
      <rect x="12" y="36" width="16" height="16" rx="3" stroke="#FFFFFF" strokeWidth="4" />
      <rect x="17" y="41" width="6" height="6" rx="1.5" fill="#FFFFFF" />
      <path d="M36 36h6v6h-6zM46 36h6v6h-6zM41 42h6v6h-6zM36 47h6v5h-6zM46 47h6v5h-6z" fill="#A5B4FC" />
    </svg>
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resetConsent } = useConsent();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('qrastra_theme');
      const prefersDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDark(prefersDark);
      document.documentElement.classList.toggle('dark', prefersDark);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('qrastra_theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  const showConsentControls = siteConfig.adsenseEnabled || siteConfig.analyticsEnabled;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900 dark:text-white text-lg">
            <QrAstraLogoMark />
            <span>{siteConfig.name}</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 text-sm">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-2.5 py-1.5 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Mobile" className="lg:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-wrap gap-2 bg-white dark:bg-slate-900">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <QrAstraLogoMark />
                <span>{siteConfig.name}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Browser-only QR code, barcode, and local scanning utilities. Your payloads stay on your device.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                QR Code Tools
              </p>
              <ul className="mt-2 grid grid-cols-2 gap-1.5 text-sm">
                {QR_TOOLS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Barcodes, Scanners & Utilities
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {BARCODE_AND_SCAN_TOOLS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Company & Trust
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {TRUST_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              {showConsentControls && (
                <button
                  type="button"
                  onClick={resetConsent}
                  className="mt-3 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Cookie &amp; Ad Preferences
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} {siteConfig.legalOwner}. All rights reserved.</p>
            <p>Local browser processing — zero QR payload uploads.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
