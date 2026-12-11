import { buildPageMetadata, siteConfig } from '@/lib/site';

export const metadata = buildPageMetadata({
  title: 'Contact Us',
  description: 'Contact Solutioneers Infotech Pvt. Ltd. regarding QRAstra support, feedback, or compliance inquiries.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Contact Us</h1>
      <p className="text-base text-slate-600 dark:text-slate-300">
        {siteConfig.name} is maintained by <strong>{siteConfig.legalOwner}</strong>.
      </p>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          For bug reports, feature requests, or compliance inquiries, please reach out via email:
        </p>
        <p className="text-base font-semibold text-indigo-600 dark:text-indigo-400">
          <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Please do not include sensitive credentials or personal documents in support emails.
        </p>
      </div>
    </div>
  );
}
