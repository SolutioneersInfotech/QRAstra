'use client';

import { useState } from 'react';
import { buildWhatsappPayload } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from './AdSlot';

export function WhatsAppStudio() {
  const [phone, setPhone] = useState('14155550199');
  const [message, setMessage] = useState('Hi! I would like to learn more.');

  const result = buildWhatsappPayload({ phone, message });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">WhatsApp Click-to-Chat Link & QR Generator</h1>
        <p className="mt-1 text-slate-600">
          Create a pre-filled <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">wa.me</code> link and matching QR code 100% in your browser.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Phone Number (with country code)</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="14155550199"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Pre-filled Message</span>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          {result.errors.phone && <p className="text-sm text-rose-600">{result.errors.phone}</p>}
          {result.value && (
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Generated Link</p>
              <p className="mt-1 break-all font-mono text-sm text-slate-900">{result.value}</p>
            </div>
          )}
        </div>
        <div className="lg:col-span-5">
          <QrPreviewCard payload={result.value} foreground="#075e54" filename="whatsapp-qr" />
        </div>
      </div>

      <AdSlot slotId="whatsapp-bottom" />
    </div>
  );
}
