'use client';

import { useState } from 'react';
import { decodeImageInBrowser, type ScanResult } from '@qrastra/scanner';
import { AdSlot } from './AdSlot';

export function ScannerStudio() {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setResult(null);

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = async () => {
      try {
        const decoded = await decodeImageInBrowser(img);
        if (!decoded) {
          setError('No QR code or supported barcode detected in this image.');
        } else {
          setResult(decoded);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to decode image.');
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError('Could not load selected image file.');
    };
    img.src = objectUrl;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Local QR & Barcode Scanner</h1>
        <p className="mt-1 text-slate-600">
          Decode QR codes from PNG, JPG, SVG, or WebP images locally in your browser. Zero images are ever uploaded to a server.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Choose an image containing a QR code</span>
          <input
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </label>

        {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        {result && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Decoded ({result.format})
            </p>
            <p className="break-all font-mono text-sm text-slate-900">{result.rawValue}</p>
          </div>
        )}
      </div>

      <AdSlot slotId="scanner-bottom" />
    </div>
  );
}
