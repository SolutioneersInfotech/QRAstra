import { StaticQrStudio } from '@/components/StaticQrStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Free QR Code Generator',
  description:
    'Generate static QR codes for URLs, WiFi, vCard, WhatsApp, UPI, and text completely inside your browser with SVG and PNG exports.',
  path: '/',
});

export default function HomePage() {
  return <StaticQrStudio />;
}
