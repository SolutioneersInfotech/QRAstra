import { SmartLinkStudio } from '@/components/SmartLinkStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'URL Shortener',
  description: 'Create secure, abuse-screened short links with custom aliases, expiration dates, and channel analytics.',
  path: '/url-shortener',
});

export default function UrlShortenerPage() {
  return <SmartLinkStudio kind="short_link" />;
}
