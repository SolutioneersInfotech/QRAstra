import { VcardStudio } from '@/components/VcardStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'QR Code for Business Card (vCard Generator)',
  description: 'Create digital vCard 3.0 business card QR codes and .vcf contact files completely in your browser.',
  path: '/qr-code-for-business-card',
});

export default function BusinessCardQrPage() {
  return <VcardStudio />;
}
