import { buildPageMetadata, siteConfig } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'About QRAstra',
  description: 'About QRAstra by Solutioneers Infotech Pvt. Ltd. and open-source MIT software notices.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">About {siteConfig.name}</h1>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>{siteConfig.name}</strong> is built and maintained by{' '}
          <strong>{siteConfig.legalOwner}</strong> to provide fast, privacy-first QR code, 1D barcode, and scanning
          utilities that run completely inside your browser.
        </p>
        <p>
          Because every tool executes client-side, sensitive inputs like Wi-Fi credentials, UPI payment addresses, and
          business contact cards never leave your device.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Open-Source Attribution &amp; MIT Notices</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          QRAstra incorporates and adapts MIT-licensed modules from the following open-source projects:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
          <li><strong>epifive/qr-code-generator</strong> — Copyright (c) 2026 EpiFive (MIT License): QR payload builders and styled SVG rendering patterns.</li>
          <li><strong>KurutoDenzeru/Barcoda</strong> — Copyright (c) 2026 Kuruto Denzeru (MIT License): 1D barcode validation, checksums, and WCAG contrast checker.</li>
          <li><strong>timoheimonen/qrturbo</strong> — Copyright (c) 2025 Timo Heimonen (MIT License): Client-side RFC 4180 CSV parser and STORE-only ZIP writer.</li>
          <li><strong>qrcode</strong>, <strong>jsbarcode</strong>, <strong>jsqr</strong>, <strong>@zxing/library</strong>, and <strong>jspdf</strong> (MIT-licensed libraries).</li>
        </ul>
      </section>
    </div>
  );
}
