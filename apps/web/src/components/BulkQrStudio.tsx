'use client';

import { useState } from 'react';
import {
  buildZipArchive,
  escapeCsvCell,
  generateQrSvg,
  MAX_BULK_CSV_BYTES,
  MAX_BULK_CSV_ROWS,
  parseCsv,
  sanitizeFilename,
  triggerBlobDownload,
} from '@qrastra/qr-engine';
import { AdSlot } from '@/shared/ads/AdSlot';
import { trackToolEvent } from '@/shared/analytics/AnalyticsScript';
import { ToolSeoContent } from './ToolSeoContent';

export function BulkQrStudio() {
  const [csvText, setCsvText] = useState(
    'name,url\nhome,https://qrastra.solutioneers.in\nscanner,https://qrastra.solutioneers.in/qr-code-scanner',
  );
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const parsed = parseCsv(csvText, MAX_BULK_CSV_ROWS);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BULK_CSV_BYTES) {
      setError(`CSV file exceeds the 1 MB limit (${Math.round(file.size / 1024)} KB).`);
      return;
    }
    setCsvText(await file.text());
  };

  const generateZip = async () => {
    if (parsed.error || parsed.rows.length === 0) return;
    setBusy(true);
    setStatus('');
    setError('');
    try {
      const entries: Array<{ name: string; data: string }> = [];
      const manifestRows = ['filename,payload'];

      for (let i = 0; i < parsed.rows.length; i++) {
        const row = parsed.rows[i]!;
        const label = row[0] || `qr-${i + 1}`;
        const payload = (row[1] || row[0] || '').trim();
        if (!payload) continue;
        const filename = `${String(i + 1).padStart(3, '0')}-${sanitizeFilename(label)}.svg`;
        const svg = await generateQrSvg(payload, { width: 512, margin: 4 });
        entries.push({ name: filename, data: svg });
        manifestRows.push(`${escapeCsvCell(filename)},${escapeCsvCell(payload)}`);
      }

      if (entries.length === 0) {
        setError('No non-empty QR payloads found in the CSV.');
        return;
      }

      entries.push({ name: 'manifest.csv', data: manifestRows.join('\n') });
      const zipBytes = buildZipArchive(entries);
      const blob = new Blob([zipBytes as BlobPart], { type: 'application/zip' });
      triggerBlobDownload(blob, 'qrastra-bulk-qr.zip');
      trackToolEvent('export_downloaded', { tool: 'bulk-qr-code-generator', format: 'zip' });
      setStatus(`Generated ${entries.length - 1} SVG QR codes (4-module quiet zone) in qrastra-bulk-qr.zip.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk generation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Bulk QR Code Generator (CSV to ZIP)
        </h1>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Generate up to {MAX_BULK_CSV_ROWS} static SVG QR codes from CSV or TSV data — 100% in your browser with 4-module quiet zones and formula-safe manifest export.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Upload CSV / TSV (max 1 MB)
            <input type="file" accept=".csv,.tsv,.txt" onChange={handleFile} className="mt-1 block text-xs text-slate-600 dark:text-slate-300" />
          </label>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Detected {parsed.rows.length} rows {parsed.truncated ? `(capped at ${MAX_BULK_CSV_ROWS})` : ''}
          </span>
        </div>

        <textarea
          aria-label="CSV input rows"
          rows={8}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 font-mono text-sm text-slate-900 dark:text-white"
        />

        {(parsed.error || error) && (
          <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{parsed.error || error}</p>
        )}

        <button
          type="button"
          onClick={generateZip}
          disabled={busy || Boolean(parsed.error) || parsed.rows.length === 0}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          {busy ? 'Generating ZIP...' : `Download ZIP (${parsed.rows.length} QR codes)`}
        </button>

        {status && <p className="text-sm text-emerald-700 dark:text-emerald-400">{status}</p>}
      </div>

      <AdSlot placement="below-tool" />
      <ToolSeoContent slug="bulk-qr-code-generator" />
    </div>
  );
}
