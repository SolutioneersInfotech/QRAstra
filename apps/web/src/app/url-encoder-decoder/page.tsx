import { UrlCodecStudio } from '@/components/UrlCodecStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'URL Encoder & Decoder',
  description: 'Encode or decode URLs and query parameters using standard percent-encoding directly in your browser.',
  path: '/url-encoder-decoder',
});

export default function UrlCodecPage() {
  return <UrlCodecStudio />;
}
