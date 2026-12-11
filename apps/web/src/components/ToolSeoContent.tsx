import Link from 'next/link';
import { getRelatedTools, getToolBySlug } from '@/config/tools';
import { siteConfig } from '@/lib/site';
import { JsonLd } from './JsonLd';

export function ToolSeoContent({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  const related = getRelatedTools(slug);
  const canonicalUrl = `${siteConfig.siteUrl}${tool.path === '/' ? '/' : `${tool.path}/`}`;

  const appLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${tool.title} — ${siteConfig.name}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    url: canonicalUrl,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: siteConfig.legalOwner },
  };

  const faqLd: Record<string, unknown> | null =
    tool.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tool.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      : null;

  return (
    <section className="mt-10 space-y-8 border-t border-slate-200 dark:border-slate-800 pt-8">
      <JsonLd data={appLd} />
      {faqLd && <JsonLd data={faqLd} />}

      {tool.instructions.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">How to use {tool.shortName}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
            {tool.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {tool.faqs.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <dl className="space-y-4">
            {tool.faqs.map((f, i) => (
              <div key={i}>
                <dt className="font-semibold text-sm text-slate-900 dark:text-slate-100">{f.question}</dt>
                <dd className="mt-1 text-sm text-slate-600 dark:text-slate-300">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {related.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Related Tools
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={rel.path}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-500 transition-colors"
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{rel.shortName}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{rel.description}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
