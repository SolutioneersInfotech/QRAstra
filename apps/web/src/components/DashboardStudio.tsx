'use client';

import { useEffect, useState } from 'react';
import type { LinkRecordDto } from '@qrastra/shared';
import {
  deleteManagedLink,
  getStoredAccessToken,
  listManagedLinks,
  setStoredAccessToken,
  updateManagedLink,
} from '@/lib/api-client';
import { getWebFeatureFlags, REDIRECT_BASE_URL } from '@/lib/site';

export function DashboardStudio() {
  const flags = getWebFeatureFlags();
  const [token, setToken] = useState(() => getStoredAccessToken());
  const [items, setItems] = useState<LinkRecordDto[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadLinks = async () => {
    if (!flags.gateBSmartLinks || !token.trim()) return;
    setLoading(true);
    setError('');
    try {
      setStoredAccessToken(token);
      const data = await listManagedLinks();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load links.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleStatus = async (item: LinkRecordDto) => {
    try {
      const next = item.status === 'active' ? 'paused' : 'active';
      const updated = await updateManagedLink(item.id, { status: next });
      setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const editDestination = async (item: LinkRecordDto) => {
    const nextUrl = window.prompt('New destination URL (https://...)', item.destinationUrl);
    if (!nextUrl || nextUrl.trim() === item.destinationUrl) return;
    try {
      const updated = await updateManagedLink(item.id, { destinationUrl: nextUrl.trim() });
      setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Destination update failed.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteManagedLink(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Smart Links & Dynamic QR Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Manage your owned short links and dynamic QR codes, edit destinations, and review aggregated channel clicks.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Solutioneers Auth Bearer JWT"
          className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
        />
        <button
          type="button"
          onClick={loadLinks}
          disabled={!flags.gateBSmartLinks || loading}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          {loading ? 'Loading...' : 'Load My Links'}
        </button>
      </div>

      {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No managed links loaded yet.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                    {item.kind === 'dynamic_qr' ? 'Dynamic QR' : 'Short Link'}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {item.status}
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900">
                    {REDIRECT_BASE_URL}/{item.kind === 'dynamic_qr' ? `q/${item.qrTrackingId}` : `u/${item.customAlias ?? item.shortCode}`}
                  </span>
                </div>
                <p className="truncate text-sm text-slate-600">{item.destinationUrl}</p>
                <p className="text-xs text-slate-500">
                  Total: {item.totalClicks} · QR: {item.qrClicks} · Direct: {item.directClicks}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => editDestination(item)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  Edit Destination
                </button>
                <button type="button" onClick={() => toggleStatus(item)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  {item.status === 'active' ? 'Pause' : 'Activate'}
                </button>
                <button type="button" onClick={() => handleDelete(item.id)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100">
                  Retire
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
