import { ScannerStudio } from '@/components/ScannerStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Local QR & Barcode Scanner',
  description: 'Scan and decode QR codes and barcodes directly in your browser with zero server uploads.',
  path: '/qr-code-scanner',
  noIndex: true,
});

export default function ScannerPage() {
  return <ScannerStudio toolSlug="qr-code-scanner" />;
}
