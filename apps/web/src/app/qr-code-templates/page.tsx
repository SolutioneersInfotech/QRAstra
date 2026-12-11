import { TemplatesStudio } from '@/components/TemplatesStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'QR Code Design Templates',
  description: 'Browse curated high-contrast QR code templates for business cards, menus, retail packaging, and social links.',
  path: '/qr-code-templates',
});

export default function TemplatesPage() {
  return <TemplatesStudio />;
}
