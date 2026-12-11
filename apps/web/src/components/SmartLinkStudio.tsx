'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createManagedLink, getStoredAccessToken, setStoredAccessToken } from '@/lib/api-client';
import { getWebFeatureFlags, REDIRECT_BASE_URL } from '@/lib/site';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from './AdSlot';

export function SmartLinkStudio({ kind }: { kind: 'short_link' | 'dynamic_qr' }) {
  const flags = getWebFeatureFlags();
  const [token, setToken] = useState(() => getStoredAccessToken());
  const [destinationUrl, setDestinationUrl] = useState('https://example.com');
  const [customAlias, setCustomAlias] = useState('');
  const [title, setTitle] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [createdUrl, setCreatedUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isDynamicQr = kind === 'dynamic_qr';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreatedUrl('');
    setBusy(true);
    try {
      setStoredAccessToken(token);
      const created = await createManagedLink({
        kind,
        destinationUrl,
        customAlias: customAlias.trim() || undefined,
        title: title.trim() || undefined,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
        turnstileToken: turnstileToken.trim() || undefined,
      });
      const targetUrl = isDynamicQr
        ? `${REDIRECT_BASE_URL}/q/${created.qrTrackingId}`
        : `${REDIRECT_BASE_URL}/u/${created.customAlias ?? created.shortCode}`;
      setCreatedUrl(targetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create smart link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {isDynamicQr ? 'Dynamic QR Code Generator' : 'URL Shortener'}
        </h1>
        <p className="mt-1 text-slate-600">
          {isDynamicQr
            ? 'Create persistent, editable QR codes with dedicated QR-channel scan attribution.'
            : 'Shorten URLs with unpredictable identifiers, optional custom aliases, expiration, and safety screening.'}
        </p>
      </div>

      {!flags.gateBSmartLinks && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Gate B Notice:</strong> Persistent smart links and dynamic QR creation are currently disabled by feature flag
          (<code className="font-mono text-xs">FEATURE_GATE_B_SMART_LINKS=false</code>). All{' '}
          <Link href="/" className="underline font-medium">browser-only static tools</Link> remain fully operational.
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Solutioneers Auth Access Token (Bearer JWT)</span>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste OIDC access token from Solutioneers Auth Service"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Destination URL (http/https)</span>
            <input
              type="url"
              required
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Custom Alias (optional, 4–48 chars)</span>
              <input
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="spring-promo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Expiration (optional)</span>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Label / Title (optional)</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Q2 Product Launch"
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
          {createdUrl && (
            <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200">
              <p className="text-xs font-semibold uppercase text-emerald-700">Created Persistent URL</p>
              <p className="mt-1 break-all font-mono text-sm text-slate-900">{createdUrl}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !flags.gateBSmartLinks}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {busy ? 'Creating...' : isDynamicQr ? 'Create Dynamic QR' : 'Shorten URL'}
          </button>
        </form>

        <div className="lg:col-span-5">
          <QrPreviewCard
            payload={createdUrl || destinationUrl}
            filename={isDynamicQr ? 'dynamic-qr' : 'short-link-qr'}
          />
        </div>
      </div>

      <AdSlot slotId={isDynamicQr ? 'dynamic-qr-bottom' : 'shortener-bottom'} />
    </div>
  );
}
