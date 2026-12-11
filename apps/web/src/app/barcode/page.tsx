import { BarcodeStudio } from '@/components/BarcodeStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Free Online Barcode Generator',
  description: 'Create CODE 128, EAN-13, EAN-8, UPC-A, CODE 39, and ITF-14 barcodes locally in your browser with instant SVG download.',
  path: '/barcode',
});

export default function BarcodePage() {
  return <BarcodeStudio />;
}
