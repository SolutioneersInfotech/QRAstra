import Link from 'next/link';
import { buildPageMetadata } from '@/lib/site';
import { AdSlot } from '@/components/AdSlot';

export const metadata = buildPageMetadata({
  title: 'QR Code Analytics',
  description: 'Privacy-conscious aggregated click and QR-channel attribution for dynamic QR codes and smart links.',
  path: '/qr-code-analytics',
});

export default function QrAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Privacy-Conscious QR Code Analytics</h1>
        <p className="mt-2 text-slate-600">
          QRAstra tracks aggregated daily clicks and separates QR-channel scans from direct link clicks without storing
          visitor IP addresses, device fingerprints, or third-party tracking cookies.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Channel Attribution</h2>
          <p className="mt-2 text-sm text-slate-600">
            Every managed link receives a distinct <code className="text-xs bg-slate-100 px-1 rounded">/q/</code> QR tracking
            identifier alongside its <code className="text-xs bg-slate-100 px-1 rounded">/u/</code> short-link slug.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Zero-Block Redirects</h2>
          <p className="mt-2 text-sm text-slate-600">
            Analytics writes execute asynchronously in <code className="text-xs bg-slate-100 px-1 rounded">waitUntil</code> and
            never block or fail a 302 redirect if statistics storage is temporarily unavailable.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">View Your Stats</h2>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with your Solutioneers account and open the{' '}
            <Link href="/dashboard" className="font-medium text-indigo-600 hover:underline">
              Link Dashboard
            </Link>{' '}
            to inspect daily totals.
          </p>
        </div>
      </div>

      <AdSlot slotId="analytics-bottom" />
    </div>
  );
}
