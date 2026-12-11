import { getToolBySlug } from '@/config/tools';
import { StaticQrStudio } from './StaticQrStudio';
import { ToolSeoContent } from './ToolSeoContent';

export function QrToolPageShell({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  return (
    <>
      <StaticQrStudio
        initialType={tool.initialQrType}
        expandCustomization={tool.expandCustomization}
        heading={tool.title}
        subheading={tool.description}
        toolSlug={tool.slug}
      />
      <ToolSeoContent slug={slug} />
    </>
  );
}
