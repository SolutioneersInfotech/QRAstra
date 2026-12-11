import { UtmStudio } from '@/components/UtmStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'UTM Campaign URL Builder',
  description: 'Build UTM-tagged campaign URLs and matching QR codes for print, flyers, and digital attribution.',
  path: '/utm-builder',
});

export default function UtmPage() {
  return <UtmStudio />;
}
