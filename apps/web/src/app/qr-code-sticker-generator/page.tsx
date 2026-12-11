import { StickerSheetStudio } from '@/components/StickerSheetStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'QR Code Sticker Sheet Generator',
  description: 'Generate printable A4 QR code sticker sheets with cut guides and labels directly in your browser.',
  path: '/qr-code-sticker-generator',
});

export default function StickerSheetPage() {
  return <StickerSheetStudio />;
}
