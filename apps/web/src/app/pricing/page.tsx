import Link from 'next/link';
import { PLAN_ENTITLEMENTS, type PlanTier } from '@qrastra/shared';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Pricing & Plan Limits',
  description: 'Transparent QRAstra plan entitlements for Free static tools, smart links, and planned Pro & Business tiers.',
  path: '/pricing',
});

const TIERS: PlanTier[] = ['free', 'pro', 'business'];

export default function PricingPage() {
  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Plans & Entitlements</h1>
        <p className="mt-2 text-slate-600">
          Browser-only static QR, barcode, scanner, bulk CSV, and sticker tools are free to use without an account.
          Pro and Business tiers are planned for future release and do not accept live payments yet.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {TIERS.map((tier) => {
          const plan = PLAN_ENTITLEMENTS[tier];
          return (
            <div key={tier} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{plan.displayName}</h2>
                <p className="mt-1 text-2xl font-extrabold text-indigo-600">
                  {plan.monthlyPriceUsd === 0 ? '$0 / mo' : 'Coming Soon'}
                </p>
                <ul className="mt-5 space-y-2 text-sm text-slate-600">
                  <li>Managed short links: <strong>{plan.managedShortLinks.toLocaleString()}</strong></li>
                  <li>Dynamic QR codes: <strong>{plan.dynamicQrCodes.toLocaleString()}</strong></li>
                  <li>Custom aliases: <strong>{plan.customAliases.toLocaleString()}</strong></li>
                  <li>Bulk CSV rows: <strong>{plan.bulkProcessingMaxRows.toLocaleString()}</strong></li>
                  <li>Analytics retention: <strong>{plan.analyticsRetentionDays} days</strong></li>
                  <li>Custom domains: <strong>{plan.customDomains === 0 ? 'Planned (future)' : plan.customDomains}</strong></li>
                  <li>REST API keys: <strong>{plan.apiAccess ? 'Included' : 'Planned (future)'}</strong></li>
                </ul>
              </div>
              <div className="mt-6">
                {plan.tier === 'free' ? (
                  <Link href="/" className="block w-full rounded-lg bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700">
                    Start Using Free Tools
                  </Link>
                ) : (
                  <span className="block w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-center text-sm font-semibold text-slate-500">
                    Billing Not Yet Active
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
