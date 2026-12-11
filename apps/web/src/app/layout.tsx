import type { Metadata } from 'next';
import './globals.css';
import { SiteChrome } from '@/components/SiteChrome';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ConsentProvider } from '@/shared/consent/ConsentProvider';
import { AdSenseScript } from '@/shared/ads/AdSenseScript';
import { AnalyticsScript } from '@/shared/analytics/AnalyticsScript';
import { siteConfig } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: 'QRAstra — Free QR Code, Barcode & Scanner Utilities',
    template: '%s | QRAstra',
  },
  description:
    'Generate verified QR codes, retail barcodes, and printable sticker sheets or scan codes locally in your browser with zero server uploads.',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
  ...(siteConfig.gscVerification
    ? { verification: { google: siteConfig.gscVerification } }
    : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <ConsentProvider>
            <AdSenseScript />
            <AnalyticsScript />
            <SiteChrome>{children}</SiteChrome>
          </ConsentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
