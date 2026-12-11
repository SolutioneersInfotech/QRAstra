import Link from 'next/link';
import { buildPageMetadata } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Help & FAQs',
  description: 'Troubleshooting tips for QR quiet zones, center logo sizing, print formats, and browser camera scanning.',
  path: '/help',
});

const HELP_TOPICS = [
  {
    q: 'Why does QRAstra enforce a 4-module quiet zone?',
    a: 'ISO/IEC 18004 requires a clear 4-module border around QR codes so phone cameras can separate the finder patterns from surrounding text or packaging.',
  },
  {
    q: 'How should I choose between SVG, PNG, JPG, and PDF?',
    a: 'Use SVG or PDF for print materials (business cards, stickers, posters) because they scale cleanly. Use PNG for web or presentations, and JPG when a smaller raster file is needed.',
  },
  {
    q: 'Why is my customized QR code showing a decode warning?',
    a: 'Low foreground-to-background contrast or an overly large center logo can make a QR code unreadable. Increase contrast, reduce logo size, or switch Error Correction to Q or H.',
  },
  {
    q: 'Why does the camera scanner require HTTPS?',
    a: 'Modern browsers restrict navigator.mediaDevices.getUserMedia to secure HTTPS origins (or localhost) to protect user privacy.',
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Help &amp; Frequently Asked Questions</h1>
      <div className="space-y-4">
        {HELP_TOPICS.map((item, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-bold text-slate-900 dark:text-white">{item.q}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Still need assistance? Visit our <Link href="/contact" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Contact page</Link>.
      </p>
    </div>
  );
}
