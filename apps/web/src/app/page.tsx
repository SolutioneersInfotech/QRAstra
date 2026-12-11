import { StaticQrStudio } from '@/components/StaticQrStudio';
import { ToolSeoContent } from '@/components/ToolSeoContent';
import { getToolBySlug } from '@/config/tools';
import { buildPageMetadata } from '@/lib/site';

const tool = getToolBySlug('home');
export const metadata = buildPageMetadata({
  title: tool.title,
  description: tool.description,
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <StaticQrStudio
        initialType="url"
        heading={tool.title}
        subheading={tool.description}
        toolSlug="home"
      />
      <ToolSeoContent slug="home" />
    </>
  );
}
