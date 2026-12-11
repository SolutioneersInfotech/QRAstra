import { SmartLinkStudio } from '@/components/SmartLinkStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Dynamic QR Code Generator',
  description: 'Generate dynamic QR codes with editable destination URLs, persistent redirect identifiers, and QR-channel scan tracking.',
  path: '/dynamic-qr-code-generator',
});

export default function DynamicQrPage() {
  return <SmartLinkStudio kind="dynamic_qr" />;
}
