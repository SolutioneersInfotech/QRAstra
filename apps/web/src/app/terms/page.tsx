import { buildPageMetadata, siteConfig } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Terms of Use',
  description: 'Terms of use for QRAstra static QR code, barcode, and scanner utilities.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Terms of Use</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">Operated by {siteConfig.legalOwner}</p>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          QRAstra provides free browser-based QR code, barcode, and scanning utilities on an &ldquo;as-is&rdquo; and
          &ldquo;as-available&rdquo; basis.
        </p>
        <p>
          You are solely responsible for verifying the accuracy and scannability of generated QR codes and barcodes
          before mass printing, commercial packaging, or payment distribution.
        </p>
        <p>
          You agree not to use these tools to generate deceptive, phishing, or unlawful payloads. {siteConfig.legalOwner}{' '}
          disclaims liability for any indirect or consequential damages arising from printed or distributed codes.
        </p>
      </div>
    </div>
  );
}
