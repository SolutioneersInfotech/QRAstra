import { BarcodeStudio } from '@/components/BarcodeStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: '1D Barcode Generator',
  description: 'Generate CODE 128, EAN-13, EAN-8, UPC-A, CODE 39, and ITF-14 barcodes locally in your browser.',
  path: '/barcode-generator',
  noIndex: true,
});

export default function BarcodePage() {
  return <BarcodeStudio toolSlug="barcode-generator" />;
}
