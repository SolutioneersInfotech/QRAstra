import { ScannerStudio } from '@/components/ScannerStudio';
import { getToolBySlug } from '@/config/tools';
import { buildPageMetadata } from '@/lib/site';

const tool = getToolBySlug('qr-code-scanner');
export const metadata = buildPageMetadata({ title: tool.title, description: tool.description, path: tool.path });
export default function Page() {
  return <ScannerStudio heading={tool.title} subheading={tool.description} toolSlug={tool.slug} />;
}
