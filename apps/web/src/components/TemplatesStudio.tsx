'use client';

import { useState } from 'react';
import { QR_TEMPLATES, type QrTemplate } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from './AdSlot';

export function TemplatesStudio() {
  const [selected, setSelected] = useState<QrTemplate>(QR_TEMPLATES[0]!);
  const [payload, setPayload] = useState('https://qrastra.com');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">QR Code Design Templates</h1>
        <p className="mt-1 text-slate-600">
          Select a high-contrast, scannability-tested preset for business cards, retail counters, or event flyers.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Target URL or Text</span>
            <input
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            {QR_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelected(tpl)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  selected.id === tpl.id
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{tpl.name}</span>
                  <span
                    className="h-4 w-4 rounded-full border border-slate-300"
                    style={{ backgroundColor: tpl.foreground }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">{tpl.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <QrPreviewCard
            payload={payload}
            foreground={selected.foreground}
            background={selected.background}
            errorCorrectionLevel={selected.errorCorrectionLevel}
            filename={`qrastra-${selected.id}`}
          />
        </div>
      </div>

      <AdSlot slotId="templates-bottom" />
    </div>
  );
}
