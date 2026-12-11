import { ScannerStudio } from '@/components/ScannerStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Free Local QR Code Scanner',
  description: 'Scan and decode QR codes from images directly in your browser with zero server uploads.',
  path: '/scanner',
});

export default function ScannerPage() {
  return <ScannerStudio />;
}
