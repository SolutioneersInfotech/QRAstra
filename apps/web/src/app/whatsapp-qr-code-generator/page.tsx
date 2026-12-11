import { QrToolPage } from '@/components/QrToolPage';
import { getToolBySlug } from '@/config/tools';
import { buildPageMetadata } from '@/lib/site';

const tool = getToolBySlug('whatsapp-qr-code-generator');
export const metadata = buildPageMetadata({ title: tool.title, description: tool.description, path: tool.path });
export default function Page() { return <QrToolPage slug={tool.slug} />; }
