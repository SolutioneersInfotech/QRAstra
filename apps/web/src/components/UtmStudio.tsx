'use client';

import { useState } from 'react';
import { buildUtmUrl } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from '@/shared/ads/AdSlot';
import { ToolSeoContent } from './ToolSeoContent';

export function UtmStudio() {
  const [baseUrl, setBaseUrl] = useState('https://qrastra.solutioneers.in');
  const [source, setSource] = useState('flyer');
  const [medium, setMedium] = useState('print');
  const [campaign, setCampaign] = useState('spring_launch');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');

  const result = buildUtmUrl({ baseUrl, source, medium, campaign, term, content });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          UTM Campaign URL & QR Builder
        </h1>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Tag marketing URLs with standard <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">utm_*</code> parameters and generate campaign QR codes locally.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <input aria-label="Base URL" placeholder="Base URL" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input aria-label="utm_source" placeholder="utm_source (e.g. flyer)" value={source} onChange={(e) => setSource(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="utm_medium" placeholder="utm_medium (e.g. qr)" value={medium} onChange={(e) => setMedium(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="utm_campaign" placeholder="utm_campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="utm_term" placeholder="utm_term (optional)" value={term} onChange={(e) => setTerm(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="utm_content" placeholder="utm_content (optional)" value={content} onChange={(e) => setContent(e.target.value)} className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
          </div>
          {result.error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{result.error}</p>}
          {result.url && (
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Campaign URL</p>
              <p className="mt-1 break-all font-mono text-sm text-slate-900 dark:text-slate-100">{result.url}</p>
            </div>
          )}
        </div>
        <div className="lg:col-span-5">
          <QrPreviewCard
            payload={result.url}
            hasValidationError={Boolean(result.error)}
            filename="qrastra-utm-campaign"
            toolSlug="utm-builder"
          />
        </div>
      </div>

      <AdSlot placement="below-tool" />
      <ToolSeoContent slug="utm-builder" />
    </div>
  );
}
