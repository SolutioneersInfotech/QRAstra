import { BulkQrStudio } from '@/components/BulkQrStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Bulk QR Code Generator (CSV to ZIP)',
  description: 'Upload or paste CSV rows to generate and download a ZIP archive of static SVG QR codes completely in your browser.',
  path: '/bulk-qr-code-generator',
});

export default function BulkQrPage() {
  return <BulkQrStudio />;
}
