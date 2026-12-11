'use client';

import { useEffect, useRef, useState } from 'react';
import {
  renderBarcodeToSvgElement,
  validateBarcodeValue,
  type BarcodeFormat,
} from '@qrastra/barcode-engine';
import { AdSlot } from './AdSlot';

const FORMATS: BarcodeFormat[] = ['CODE128', 'EAN13', 'EAN8', 'UPC', 'CODE39', 'ITF14', 'ITF', 'MSI', 'codabar'];

export function BarcodeStudio() {
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState('QRASTRA-2026');
  const [renderError, setRenderError] = useState('');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const validation = validateBarcodeValue(format, value);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !validation.valid) {
      setRenderError('');
      return;
    }
    renderBarcodeToSvgElement(svg, value, { format })
      .then(() => setRenderError(''))
      .catch((err) => setRenderError(err instanceof Error ? err.message : 'Render error'));
  }, [format, value, validation.valid]);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barcode-${format.toLowerCase()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">1D Barcode Generator</h1>
        <p className="mt-1 text-slate-600">
          Generate retail, shipping, and inventory barcodes (CODE 128, EAN-13, UPC-A, CODE 39, ITF-14) 100% locally in your browser.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Barcode Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as BarcodeFormat)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-slate-700">Value</span>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>

          <p className={`text-sm ${validation.variant === 'error' ? 'text-rose-600' : 'text-slate-600'}`}>
            {validation.message}
          </p>
          {renderError && <p className="text-sm text-rose-600">{renderError}</p>}

          <button
            type="button"
            onClick={downloadSvg}
            disabled={!validation.valid || Boolean(renderError)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            Download SVG
          </button>
        </div>

        <div className="flex items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-6">
          <svg ref={svgRef} className="max-w-full" />
        </div>
      </div>

      <AdSlot slotId="barcode-bottom" />
    </div>
  );
}
