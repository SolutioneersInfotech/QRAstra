'use client';

import { useEffect, useRef, useState } from 'react';
import {
  renderBarcodeToSvgElement,
  validateBarcodeValue,
  type BarcodeFormat,
} from '@qrastra/barcode-engine';
import { exportSvgToRasterBlob, triggerBlobDownload } from '@qrastra/qr-engine';
import { AdSlot } from '@/shared/ads/AdSlot';
import { trackToolEvent } from '@/shared/analytics/AnalyticsScript';

const FORMATS: BarcodeFormat[] = ['CODE128', 'EAN13', 'EAN8', 'UPC', 'CODE39', 'ITF14', 'ITF', 'MSI', 'codabar'];

export function BarcodeStudio({ toolSlug = 'barcode-generator' }: { toolSlug?: string } = {}) {
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState('QRASTRA-2026');
  const [renderError, setRenderError] = useState('');
  const [pending, setPending] = useState(false);
  const [renderedArtifact, setRenderedArtifact] = useState<{ svg: string; configKey: string } | null>(null);
  const [exporting, setExporting] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const seqRef = useRef(0);

  const validation = validateBarcodeValue(format, value);
  const currentConfigKey = `${format}::${value.trim()}`;

  useEffect(() => {
    const seq = ++seqRef.current;
    const svg = svgRef.current;
    // Invalidate stale download artifacts immediately on every input/format change
    setRenderedArtifact(null);
    setRenderError('');

    if (!svg || !validation.valid) {
      if (svg) svg.innerHTML = '';
      setPending(false);
      return;
    }

    setPending(true);
    let cancelled = false;

    renderBarcodeToSvgElement(svg, value, { format })
      .then(() => {
        if (cancelled || seqRef.current !== seq) return;
        const xml = new XMLSerializer().serializeToString(svg);
        setRenderedArtifact({ svg: xml, configKey: currentConfigKey });
        setRenderError('');
      })
      .catch((err) => {
        if (cancelled || seqRef.current !== seq) return;
        svg.innerHTML = '';
        setRenderedArtifact(null);
        setRenderError(err instanceof Error ? err.message : 'Render error');
      })
      .finally(() => {
        if (!cancelled && seqRef.current === seq) {
          setPending(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [format, value, validation.valid, currentConfigKey]);

  const canDownload = Boolean(
    renderedArtifact &&
      renderedArtifact.configKey === currentConfigKey &&
      validation.valid &&
      !pending &&
      !renderError,
  );

  const downloadSvg = () => {
    if (!renderedArtifact || !canDownload) return;
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${renderedArtifact.svg}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    triggerBlobDownload(blob, `barcode-${format.toLowerCase()}.svg`);
    trackToolEvent('export_downloaded', { tool: toolSlug, format: 'svg' });
  };

  const downloadPng = async () => {
    if (!renderedArtifact || !canDownload) return;
    setExporting(true);
    try {
      const blob = await exportSvgToRasterBlob(renderedArtifact.svg, 1200, 480, 'png', '#ffffff');
      triggerBlobDownload(blob, `barcode-${format.toLowerCase()}.png`);
      trackToolEvent('export_downloaded', { tool: toolSlug, format: 'png' });
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : 'PNG export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          1D Barcode Generator
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          Generate retail, shipping, and inventory barcodes (CODE 128, EAN-13, UPC-A, CODE 39, ITF-14) locally in your browser with SVG and PNG export.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Barcode Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as BarcodeFormat)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Value</span>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
            />
          </label>

          <p
            role={validation.variant === 'error' ? 'alert' : undefined}
            className={`text-sm ${validation.variant === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {validation.message}
          </p>
          {renderError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{renderError}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!canDownload || exporting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
            >
              Download SVG
            </button>
            <button
              type="button"
              onClick={downloadPng}
              disabled={!canDownload || exporting}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
            >
              Download PNG
            </button>
          </div>
        </div>

        <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-slate-100 dark:border-slate-800 bg-white p-6">
          <svg ref={svgRef} className="max-w-full" aria-label="Generated barcode preview" />
        </div>
      </div>

      <AdSlot placement="below-tool" />
    </div>
  );
}
