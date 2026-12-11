'use client';

import { useState } from 'react';
import { buildVcardPayload, triggerBlobDownload } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from '@/shared/ads/AdSlot';
import { ToolSeoContent } from './ToolSeoContent';

export function VcardStudio() {
  const [firstName, setFirstName] = useState('Ada');
  const [lastName, setLastName] = useState('Lovelace');
  const [org, setOrg] = useState('Solutioneers Infotech Pvt. Ltd.');
  const [title, setTitle] = useState('Principal Engineer');
  const [mobile, setMobile] = useState('+91 98765 43210');
  const [email, setEmail] = useState('ada@example.com');
  const [website, setWebsite] = useState('https://qrastra.solutioneers.in');

  const result = buildVcardPayload({
    firstName,
    lastName,
    org,
    title,
    phone: '',
    mobile,
    email,
    website,
    street: '',
    city: '',
    region: '',
    zip: '',
    country: '',
    note: '',
  });

  const downloadVcf = () => {
    if (!result.value) return;
    const blob = new Blob([result.value], { type: 'text/vcard;charset=utf-8' });
    triggerBlobDownload(blob, `${(firstName || 'contact').toLowerCase()}.vcf`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          QR Code for Business Card (Digital vCard)
        </h1>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Generate a standard vCard 3.0 contact QR code and downloadable <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">.vcf</code> file — 100% locally in your browser.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <input aria-label="First Name" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="Last Name" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="Company or Organization" placeholder="Company / Org" value={org} onChange={(e) => setOrg(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="Job Title" placeholder="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="Mobile Phone" placeholder="Mobile Phone" value={mobile} onChange={(e) => setMobile(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            <input aria-label="Website" placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
          </div>
          {result.errors.email && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{result.errors.email}</p>}
          <button
            type="button"
            onClick={downloadVcf}
            disabled={!result.value}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            Download .vcf Contact File
          </button>
        </div>

        <div className="lg:col-span-5">
          <QrPreviewCard
            payload={result.value}
            hasValidationError={Boolean(result.errors.email)}
            styleConfig={{ fg: '#1e293b', bg: '#ffffff', ecLevel: 'Q' }}
            filename="qrastra-business-card"
            toolSlug="qr-code-for-business-card"
          />
        </div>
      </div>

      <AdSlot placement="below-tool" />
      <ToolSeoContent slug="qr-code-for-business-card" />
    </div>
  );
}
