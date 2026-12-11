import { ReportAbuseStudio } from '@/components/ReportAbuseStudio';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Report Abuse',
  description: 'Report malicious, phishing, or abusive QRAstra short links and dynamic QR codes.',
  path: '/report-abuse',
});

export default function ReportAbusePage() {
  return <ReportAbuseStudio />;
}
