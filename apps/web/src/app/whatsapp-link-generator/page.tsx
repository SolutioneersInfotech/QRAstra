import { WhatsAppStudio } from '@/components/WhatsAppStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'WhatsApp Link & QR Code Generator',
  description: 'Build click-to-chat WhatsApp wa.me links with pre-filled messages and instant QR codes in your browser.',
  path: '/whatsapp-link-generator',
});

export default function WhatsAppPage() {
  return <WhatsAppStudio />;
}
