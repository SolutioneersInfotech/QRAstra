import { getToolBySlug } from '@/config/tools';
import { StaticQrStudio } from './StaticQrStudio';

export function QrToolPage({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  return (
    <StaticQrStudio
      initialType={tool.initialQrType ?? 'url'}
      heading={tool.title}
      subheading={tool.description}
      toolSlug={tool.slug}
      expandCustomization={Boolean(tool.expandCustomization)}
    />
  );
}
