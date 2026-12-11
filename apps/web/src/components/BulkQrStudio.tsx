'use client';

import { useState } from 'react';
import {
  buildZipArchive,
  escapeCsvCell,
  generateQrSvg,
  parseCsv,
  sanitizeFilename,
} from '@qrastra/qr-engine';
import { AdSlot } from './AdSlot';

export function BulkQrStudio() {
  const [csvText, setCsvText] = useState('name,url\nhome,https://qrastra.com\ndocs,https://qrastra.com/pricing');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const parsed = parseCsv(csvText, 100);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvText(await file.text());
  };

  const generateZip = async () => {
    if (parsed.rows.length === 0) return;
    setBusy(true);
    setStatus('');
    try {
      const entries: Array<{ name: string; data: string }> = [];
      const manifestRows = ['filename,payload'];

      for (let i = 0; i < parsed.rows.length; i++) {
        const row = parsed.rows[i]!;
        const label = row[0] || `qr-${i + 1}`;
        const payload = row[1] || row[0] || '';
        if (!payload.trim()) continue;
        const filename = `${String(i + 1).padStart(3, '0')}-${sanitizeFilename(label)}.svg`;
        const svg = await generateQrSvg(payload.trim(), { width: 400 });
        entries.push({ name: filename, data: svg });
        manifestRows.push(`${escapeCsvCell(filename)},${escapeCsvCell(payload.trim())}`);
      }

      entries.push({ name: 'manifest.csv', data: manifestRows.join('\n') });
      const zipBytes = buildZipArchive(entries);
      const blob = new Blob([zipBytes as BlobPart], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qrastra-bulk-qr.zip';
      a.click();
      URL.revokeObjectURL(url);
      setStatus(`Generated ${entries.length - 1} SVG QR codes in qrastra-bulk-qr.zip.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Bulk generation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bulk QR Code Generator (CSV to ZIP)</h1>
        <p className="mt-1 text-slate-600">
          Generate up to 100 static SVG QR codes at once from CSV or TSV data — 100% in your browser with formula-safe manifest export.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input type="file" accept=".csv,.tsv,.txt" onChange={handleFile} className="text-sm text-slate-600" />
          <span className="text-xs font-medium text-slate-500">
            Detected {parsed.rows.length} rows (column 1 = filename, column 2 = QR payload)
          </span>
        </div>

        <textarea
          rows={8}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full rounded-xl border border-slate-300 p-3 font-mono text-sm"
        />

        <button
          type="button"
          onClick={generateZip}
          disabled={busy || parsed.rows.length === 0}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          {busy ? 'Generating ZIP...' : `Download ZIP (${parsed.rows.length} QR codes)`}
        </button>

        {status && <p className="text-sm text-emerald-700">{status}</p>}
      </div>

      <AdSlot slotId="bulk-bottom" />
    </div>
  );
}
