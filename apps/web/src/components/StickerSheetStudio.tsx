'use client';

import { useEffect, useMemo, useState } from 'react';
import { buildStickerSheetSvg, triggerBlobDownload } from '@qrastra/qr-engine';
import { AdSlot } from '@/shared/ads/AdSlot';
import { trackToolEvent } from '@/shared/analytics/AnalyticsScript';
import { ToolSeoContent } from './ToolSeoContent';

export function StickerSheetStudio() {
  const [payload, setPayload] = useState('https://qrastra.solutioneers.in');
  const [label, setLabel] = useState('SCAN ME');
  const [columns, setColumns] = useState(3);
  const [rows, setRows] = useState(4);
  const [previewUrl, setPreviewUrl] = useState('');

  const { svg, error } = useMemo(() => {
    if (!payload.trim()) return { svg: '', error: '' };
    try {
      const count = columns * rows;
      const items = Array.from({ length: count }, () => ({
        payload: payload.trim(),
        label: label.trim() || undefined,
      }));
      return { svg: buildStickerSheetSvg(items, { columns, rows }), error: '' };
    } catch (err) {
      return { svg: '', error: err instanceof Error ? err.message : 'Failed to build sticker sheet.' };
    }
  }, [payload, label, columns, rows]);

  useEffect(() => {
    if (!svg) {
      setPreviewUrl('');
      return;
    }
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [svg]);

  const downloadSvg = () => {
    if (!svg) return;
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${svg}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    triggerBlobDownload(blob, `qrastra-stickers-${columns}x${rows}.svg`);
    trackToolEvent('export_downloaded', { tool: 'qr-code-sticker-generator', format: 'svg' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          QR Code Sticker Sheet Generator
        </h1>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Create print-ready A4 SVG sticker sheets with cut guides, custom labels, and a 4-module quiet zone — 100% in your browser.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">QR Payload / URL</span>
            <input value={payload} onChange={(e) => setPayload(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Sticker Label (optional)</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Columns (1–6)</span>
              <input type="number" min={1} max={6} value={columns} onChange={(e) => setColumns(Math.max(1, Math.min(6, Number(e.target.value) || 1)))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Rows (1–10)</span>
              <input type="number" min={1} max={10} value={rows} onChange={(e) => setRows(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
            </label>
          </div>
          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          <button
            type="button"
            onClick={downloadSvg}
            disabled={!svg}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            Download A4 Sticker Sheet (SVG)
          </button>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex items-center justify-center min-h-[320px]">
          {previewUrl ? (
            <img src={previewUrl} alt="Printable A4 QR sticker sheet preview" className="w-full max-w-md border border-slate-200 rounded" />
          ) : (
            <p className="text-sm text-slate-400">Enter a valid payload to preview sticker sheet</p>
          )}
        </div>
      </div>

      <AdSlot placement="below-tool" />
      <ToolSeoContent slug="qr-code-sticker-generator" />
    </div>
  );
}
