import Link from 'next/link';
import { QrCode } from 'lucide-react';

const PRIMARY_NAV = [
  { href: '/', label: 'QR Generator' },
  { href: '/barcode', label: 'Barcode' },
  { href: '/scanner', label: 'Scanner' },
  { href: '/url-shortener', label: 'URL Shortener' },
  { href: '/dynamic-qr-code-generator', label: 'Dynamic QR' },
  { href: '/bulk-qr-code-generator', label: 'Bulk CSV' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/pricing', label: 'Pricing' },
];

const TOOL_LINKS = [
  { href: '/qr-code-templates', label: 'QR Templates' },
  { href: '/qr-code-sticker-generator', label: 'Sticker Sheets' },
  { href: '/qr-code-for-business-card', label: 'Business Card vCard' },
  { href: '/whatsapp-link-generator', label: 'WhatsApp Links' },
  { href: '/utm-builder', label: 'UTM Builder' },
  { href: '/url-encoder-decoder', label: 'URL Encoder/Decoder' },
  { href: '/qr-code-analytics', label: 'QR Analytics' },
  { href: '/report-abuse', label: 'Report Abuse' },
];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-bold text-slate-900 text-lg">
            <QrCode className="h-6 w-6 text-indigo-600" />
            <span>QRAstra</span>
          </Link>
          <nav aria-label="Primary" className="flex flex-wrap items-center gap-1 text-sm">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <p className="font-semibold text-slate-900">QRAstra</p>
              <p className="mt-1 text-sm text-slate-500">
                Browser-first static QR, barcode & scanner tools, plus authenticated smart links and dynamic QR codes.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Static & Marketing Utilities</p>
              <ul className="mt-2 grid grid-cols-2 gap-1.5 text-sm">
                {TOOL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-slate-600 hover:text-indigo-600">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Trust & Architecture</p>
              <p className="mt-2 text-sm text-slate-500">
                Static tools execute 100% in your browser with zero server uploads. Persistent redirects run on an
                ad-free, abuse-screened Cloudflare Worker.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
