'use client';

import { useState } from 'react';
import { buildWhatsappPayload } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from '@/shared/ads/AdSlot';
import { ToolSeoContent } from './ToolSeoContent';

export function WhatsAppStudio() {
  const [phone, setPhone] = useState('919876543210');
  const [message, setMessage] = useState('Hi! I would like to learn more.');

  const result = buildWhatsappPayload({ phone, message });
  const hasError = Boolean(result.errors.phone);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          WhatsApp Click-to-Chat Link & QR Generator
        </h1>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Create a pre-filled <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">wa.me</code> link and matching QR code 100% in your browser.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Phone Number (with country code)</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="919876543210"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Pre-filled Message</span>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </label>
          {result.errors.phone && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{result.errors.phone}</p>}
          {result.value && (
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Generated Link</p>
              <p className="mt-1 break-all font-mono text-sm text-slate-900 dark:text-slate-100">{result.value}</p>
            </div>
          )}
        </div>
        <div className="lg:col-span-5">
          <QrPreviewCard
            payload={result.value}
            hasValidationError={hasError}
            styleConfig={{ fg: '#075e54', bg: '#ffffff' }}
            filename="qrastra-whatsapp-qr"
            toolSlug="whatsapp-link-generator"
          />
        </div>
      </div>

      <AdSlot placement="below-tool" />
      <ToolSeoContent slug="whatsapp-link-generator" />
    </div>
  );
}
