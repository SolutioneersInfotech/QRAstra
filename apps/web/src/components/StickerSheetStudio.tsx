'use client';

import { useMemo, useState } from 'react';
import { buildStickerSheetSvg } from '@qrastra/qr-engine';
import { AdSlot } from './AdSlot';

export function StickerSheetStudio() {
  const [payload, setPayload] = useState('https://qrastra.com');
  const [label, setLabel] = useState('SCAN ME');
  const [columns, setColumns] = useState(3);
  const [rows, setRows] = useState(4);

  const svg = useMemo(() => {
    if (!payload.trim()) return '';
    const count = columns * rows;
    const items = Array.from({ length: count }, () => ({
      payload: payload.trim(),
      label: label.trim() || undefined,
    }));
    return buildStickerSheetSvg(items, { columns, rows });
  }, [payload, label, columns, rows]);

  const downloadSvg = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrastra-stickers-${columns}x${rows}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">QR Code Sticker Sheet Generator</h1>
        <p className="mt-1 text-slate-600">
          Create print-ready A4 SVG sticker sheets with cut guides and custom labels — 100% in your browser.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">QR Payload / URL</span>
            <input value={payload} onChange={(e) => setPayload(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Sticker Label (optional)</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Columns</span>
              <input type="number" min={1} max={6} value={columns} onChange={(e) => setColumns(Number(e.target.value) || 1)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700">Rows</span>
              <input type="number" min={1} max={10} value={rows} onChange={(e) => setRows(Number(e.target.value) || 1)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
          </div>
          <button
            type="button"
            onClick={downloadSvg}
            disabled={!svg}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            Download A4 Sticker Sheet (SVG)
          </button>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-center">
          {svg ? (
            <div className="w-full max-w-md border border-slate-200 [&>svg]:w-full [&>svg]:h-auto" dangerouslySetInnerHTML={{ __html: svg }} />
          ) : (
            <p className="text-sm text-slate-400">Enter a payload to preview sheet</p>
          )}
        </div>
      </div>

      <AdSlot slotId="sticker-bottom" />
    </div>
  );
}
