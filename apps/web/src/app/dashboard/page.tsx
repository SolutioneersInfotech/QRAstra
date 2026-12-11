import { DashboardStudio } from '@/components/DashboardStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Dashboard',
  description: 'Manage your QRAstra short links and dynamic QR codes.',
  path: '/dashboard',
  noIndex: true,
});

export default function DashboardPage() {
  return <DashboardStudio />;
}
