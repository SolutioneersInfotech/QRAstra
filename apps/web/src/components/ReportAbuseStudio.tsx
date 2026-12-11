'use client';

import { useState } from 'react';
import { submitAbuseReport } from '@/lib/api-client';

export function ReportAbuseStudio() {
  const [shortCodeOrUrl, setShortCodeOrUrl] = useState('');
  const [reason, setReason] = useState<'phishing' | 'malware' | 'spam' | 'illegal' | 'impersonation' | 'other'>('phishing');
  const [details, setDetails] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult('');
    setBusy(true);
    try {
      const res = await submitAbuseReport({
        shortCodeOrUrl,
        reason,
        details: details.trim() || undefined,
        reporterEmail: reporterEmail.trim() || undefined,
        turnstileToken: turnstileToken.trim() || undefined,
      });
      setResult(`Report submitted (ID: ${res.id}). Our moderation team will review it.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit abuse report.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Report Abuse or Malicious Link</h1>
        <p className="mt-1 text-slate-600">
          Help keep QRAstra safe. Report phishing, malware, spam, or impersonation links for immediate review and suspension.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">Short URL or Code</span>
          <input
            required
            value={shortCodeOrUrl}
            onChange={(e) => setShortCodeOrUrl(e.target.value)}
            placeholder="https://qras.to/u/AbCd1234"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">Reason</span>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as typeof reason)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="phishing">Phishing / Credential Harvesting</option>
            <option value="malware">Malware / Drive-by Download</option>
            <option value="spam">Spam / Unsolicited Promotion</option>
            <option value="impersonation">Brand or Person Impersonation</option>
            <option value="illegal">Illegal Content</option>
            <option value="other">Other</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">Details (optional)</span>
          <textarea
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">Your Email (optional)</span>
          <input
            type="email"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700">Turnstile Challenge Token</span>
          <input
            value={turnstileToken}
            onChange={(e) => setTurnstileToken(e.target.value)}
            placeholder="Provided by Cloudflare Turnstile widget"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          />
        </label>

        {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {result && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{result}</p>}

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-40"
        >
          {busy ? 'Submitting...' : 'Submit Abuse Report'}
        </button>
      </form>
    </div>
  );
}
