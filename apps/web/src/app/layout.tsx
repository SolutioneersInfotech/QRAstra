import type { Metadata } from 'next';
import './globals.css';
import { SiteChrome } from '@/components/SiteChrome';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'QRAstra — QR Code Generator, Smart Links & Dynamic QR',
    template: '%s | QRAstra',
  },
  description:
    'Free browser-only QR code generator, barcode generator, local QR scanner, bulk CSV QR builder, and authenticated smart links & dynamic QR codes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
