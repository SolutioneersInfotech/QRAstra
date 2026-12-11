'use client';

import { useState } from 'react';
import { buildVcardPayload } from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from './AdSlot';

export function VcardStudio() {
  const [firstName, setFirstName] = useState('Ada');
  const [lastName, setLastName] = useState('Lovelace');
  const [org, setOrg] = useState('Solutioneers');
  const [title, setTitle] = useState('Principal Engineer');
  const [mobile, setMobile] = useState('+1 415 555 0100');
  const [email, setEmail] = useState('ada@example.com');
  const [website, setWebsite] = useState('https://qrastra.com');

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
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(firstName || 'contact').toLowerCase()}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">QR Code for Business Card (Digital vCard)</h1>
        <p className="mt-1 text-slate-600">
          Generate a standard vCard 3.0 contact QR code and downloadable <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">.vcf</code> file — 100% locally in your browser.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Company / Org" value={org} onChange={(e) => setOrg(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Mobile Phone" value={mobile} onChange={(e) => setMobile(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          {result.errors.email && <p className="text-sm text-rose-600">{result.errors.email}</p>}
          <button
            type="button"
            onClick={downloadVcf}
            disabled={!result.value}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            Download .vcf Contact File
          </button>
        </div>

        <div className="lg:col-span-5">
          <QrPreviewCard payload={result.value} foreground="#1e293b" filename="business-card-qr" />
        </div>
      </div>

      <AdSlot slotId="vcard-bottom" />
    </div>
  );
}
