import { BarcodeStudio } from '@/components/BarcodeStudio';
import { getToolBySlug } from '@/config/tools';
import { buildPageMetadata } from '@/lib/site';

const tool = getToolBySlug('barcode-generator');
export const metadata = buildPageMetadata({ title: tool.title, description: tool.description, path: tool.path });
export default function Page() {
  return <BarcodeStudio toolSlug={tool.slug} />;
}
