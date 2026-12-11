import { buildPageMetadata, siteConfig } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description: 'How QRAstra processes QR codes locally in your browser and handles optional analytics and advertising consent.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">Operated by {siteConfig.legalOwner}</p>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Local Browser-Only Processing</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          All QR code generation, 1D barcode generation, center logo embedding, bulk CSV-to-ZIP processing, and camera or
          image scanning run 100% locally inside your web browser. QRAstra never transmits your URLs, Wi-Fi passwords,
          UPI IDs, vCard contact details, scanned payloads, or uploaded filenames to our servers.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Optional Aggregated Analytics</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          When enabled and consented to, QRAstra may record anonymous page views, tool names, and export formats (such as
          SVG or PNG) to improve reliability. We never log or transmit raw QR payloads, Wi-Fi credentials, UPI IDs,
          contact information, scanned data, or filenames.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Third-Party Advertisements (Google AdSense)</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          When advertising is enabled on public utility pages and you provide consent, Google AdSense may use cookies or
          device identifiers to serve and measure ads. Advertising scripts are never loaded on privacy or terms pages,
          and are disabled unless you consent.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Camera Permissions</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          The QR and Barcode Scanner requests camera access solely when you click Start Camera Scan. Video frames are
          decoded locally in memory and hardware camera tracks are stopped immediately when a code is found or when you
          close the scanner.
        </p>
      </section>
    </div>
  );
}
