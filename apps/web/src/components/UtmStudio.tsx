'use client';

import { useState } from 'react';
import { buildUtmUrl } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from './AdSlot';

export function UtmStudio() {
  const [baseUrl, setBaseUrl] = useState('https://qrastra.com');
  const [source, setSource] = useState('flyer');
  const [medium, setMedium] = useState('print');
  const [campaign, setCampaign] = useState('spring_launch');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');

  const result = buildUtmUrl({ baseUrl, source, medium, campaign, term, content });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">UTM Campaign URL & QR Builder</h1>
        <p className="mt-1 text-slate-600">
          Tag marketing URLs with standard <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">utm_*</code> parameters and generate campaign QR codes locally.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <input placeholder="Base URL" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="utm_source (e.g. flyer)" value={source} onChange={(e) => setSource(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="utm_medium (e.g. qr)" value={medium} onChange={(e) => setMedium(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="utm_campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="utm_term (optional)" value={term} onChange={(e) => setTerm(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="utm_content (optional)" value={content} onChange={(e) => setContent(e.target.value)} className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          {result.error && <p className="text-sm text-rose-600">{result.error}</p>}
          {result.url && (
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Campaign URL</p>
              <p className="mt-1 break-all font-mono text-sm text-slate-900">{result.url}</p>
            </div>
          )}
        </div>
        <div className="lg:col-span-5">
          <QrPreviewCard payload={result.url} filename="utm-campaign-qr" />
        </div>
      </div>

      <AdSlot slotId="utm-bottom" />
    </div>
  );
}
