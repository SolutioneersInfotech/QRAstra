'use client';

import { useEffect, useState } from 'react';
import { generateQrDataUrl, generateQrSvg, hasLowContrast, type QrErrorCorrectionLevel } from '@qrastra/qr-engine';

export function QrPreviewCard({
  payload,
  foreground = '#0f172a',
  background = '#ffffff',
  errorCorrectionLevel = 'M',
  filename = 'qrastra-qr',
}: {
  payload: string;
  foreground?: string;
  background?: string;
  errorCorrectionLevel?: QrErrorCorrectionLevel;
  filename?: string;
}) {
  const [svg, setSvg] = useState<string>('');
  const [pngUrl, setPngUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  const lowContrast = hasLowContrast(foreground, background);

  useEffect(() => {
    let active = true;
    if (!payload.trim()) {
      setSvg('');
      setPngUrl('');
      setError('');
      return;
    }
    Promise.all([
      generateQrSvg(payload, { foreground, background, errorCorrectionLevel, width: 280 }),
      generateQrDataUrl(payload, { foreground, background, errorCorrectionLevel, width: 512 }),
    ])
      .then(([svgOut, pngOut]) => {
        if (!active) return;
        setSvg(svgOut);
        setPngUrl(pngOut);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to render QR code.');
      });

    return () => {
      active = false;
    };
  }, [payload, foreground, background, errorCorrectionLevel]);

  const downloadSvg = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex aspect-square w-full max-w-[280px] mx-auto items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-4">
        {error ? (
          <p className="text-sm text-rose-600 text-center">{error}</p>
        ) : svg ? (
          <div className="w-full h-full [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <p className="text-sm text-slate-400 text-center">Enter content to preview QR code</p>
        )}
      </div>

      {lowContrast && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 border border-amber-200">
          Low contrast warning: foreground and background colors may be hard for cameras to scan.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        <button
          type="button"
          onClick={downloadSvg}
          disabled={!svg}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          Download SVG
        </button>
        {pngUrl && (
          <a
            href={pngUrl}
            download={`${filename}.png`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Download PNG
          </a>
        )}
      </div>
    </div>
  );
}
