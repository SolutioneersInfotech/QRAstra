'use client';

import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_QR_STYLE,
  exportSvgToPdfBlob,
  exportSvgToRasterBlob,
  hasLowContrast,
  QR_RESOLUTIONS,
  renderStyledQrSvg,
  svgToCanvasInBrowser,
  triggerBlobDownload,
  type QrResolution,
  type QrStyleConfig,
} from '@qrastra/qr-engine';
import { decodeQrFromRgba } from '@qrastra/scanner';
import { trackToolEvent } from '@/shared/analytics/AnalyticsScript';

interface RenderedArtifact {
  configKey: string;
  svg: string;
  svgPreviewUrl: string;
  verifiedDecode: boolean | null;
}

export function QrPreviewCard({
  payload,
  hasValidationError = false,
  styleConfig,
  filename = 'qrastra-qr',
  toolSlug = 'qr-generator',
}: {
  payload: string;
  hasValidationError?: boolean;
  styleConfig?: Partial<QrStyleConfig>;
  filename?: string;
  toolSlug?: string;
}) {
  const [resolution, setResolution] = useState<QrResolution>(1024);
  const [artifact, setArtifact] = useState<RenderedArtifact | null>(null);
  const [pending, setPending] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const renderSeqRef = useRef(0);

  const fg = styleConfig?.fg ?? DEFAULT_QR_STYLE.fg;
  const bg = styleConfig?.bg ?? DEFAULT_QR_STYLE.bg;
  const lowContrast = hasLowContrast(fg, bg);

  const styleKey = JSON.stringify(styleConfig ?? {});
  const currentConfigKey = `${payload.trim()}::${styleKey}::${resolution}`;

  useEffect(() => {
    const seq = ++renderSeqRef.current;
    // Immediately invalidate stale download artifacts when inputs change or validation fails
    setArtifact((prev) => {
      if (prev?.svgPreviewUrl) URL.revokeObjectURL(prev.svgPreviewUrl);
      return null;
    });
    setError('');

    const trimmed = payload.trim();
    if (!trimmed || hasValidationError) {
      setPending(false);
      return;
    }

    setPending(true);
    let cancelled = false;

    const run = async () => {
      try {
        const rendered = renderStyledQrSvg(trimmed, styleConfig, { width: resolution });
        const svgBlob = new Blob([rendered.svg], { type: 'image/svg+xml;charset=utf-8' });
        const previewUrl = URL.createObjectURL(svgBlob);

        let verifiedDecode: boolean | null = null;
        try {
          const canvas = await svgToCanvasInBrowser(rendered.svg, 360, 360, bg);
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const decoded = decodeQrFromRgba(imgData.data, canvas.width, canvas.height);
            verifiedDecode = Boolean(decoded && decoded.rawValue === trimmed);
          }
        } catch {
          verifiedDecode = null;
        }

        if (cancelled || renderSeqRef.current !== seq) {
          URL.revokeObjectURL(previewUrl);
          return;
        }
        setArtifact({ configKey: currentConfigKey, svg: rendered.svg, svgPreviewUrl: previewUrl, verifiedDecode });
      } catch (err) {
        if (cancelled || renderSeqRef.current !== seq) return;
        setError(err instanceof Error ? err.message : 'Failed to render QR code.');
      } finally {
        if (!cancelled && renderSeqRef.current === seq) {
          setPending(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [payload, hasValidationError, styleKey, styleConfig, resolution, bg]);

  const canDownload = Boolean(
    artifact &&
      artifact.configKey === currentConfigKey &&
      artifact.verifiedDecode !== false &&
      !pending &&
      !error &&
      !hasValidationError,
  );

  const handleDownloadSvg = () => {
    if (!artifact || !canDownload) return;
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${artifact.svg}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    triggerBlobDownload(blob, `${filename}.svg`);
    trackToolEvent('export_downloaded', { tool: toolSlug, format: 'svg' });
  };

  const handleDownloadRaster = async (format: 'png' | 'jpeg') => {
    if (!artifact || !canDownload) return;
    setExporting(true);
    try {
      const blob = await exportSvgToRasterBlob(artifact.svg, resolution, resolution, format, bg);
      triggerBlobDownload(blob, `${filename}-${resolution}px.${format === 'jpeg' ? 'jpg' : 'png'}`);
      trackToolEvent('export_downloaded', { tool: toolSlug, format });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!artifact || !canDownload) return;
    setExporting(true);
    try {
      const blob = await exportSvgToPdfBlob(artifact.svg, { title: filename, background: bg });
      triggerBlobDownload(blob, `${filename}.pdf`);
      trackToolEvent('export_downloaded', { tool: toolSlug, format: 'pdf' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
      <div className="flex aspect-square w-full max-w-[300px] mx-auto items-center justify-center rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
        {error ? (
          <p className="text-sm text-rose-600 dark:text-rose-400 text-center" role="alert">{error}</p>
        ) : pending ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Rendering QR code...</p>
        ) : artifact ? (
          // Safe image element instead of dangerouslySetInnerHTML
          <img
            src={artifact.svgPreviewUrl}
            alt="Generated QR code preview"
            className="w-full h-full object-contain rounded"
          />
        ) : (
          <p className="text-sm text-slate-400 dark:text-slate-500 text-center">
            Enter valid content to preview QR code
          </p>
        )}
      </div>

      {artifact?.verifiedDecode === true && (
        <p className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300 text-center font-medium">
          Local decode check passed — 4-module quiet zone enforced
        </p>
      )}

      {artifact?.verifiedDecode === false && (
        <p className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 text-center">
          Local decode check could not verify this customized style. Try higher contrast or a smaller logo.
        </p>
      )}

      {lowContrast && (
        <p className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          Low contrast warning: foreground and background colors may be difficult for cameras to scan.
        </p>
      )}

      <div className="flex items-center justify-between gap-3 pt-1">
        <label htmlFor="qr-resolution-select" className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Export Resolution
        </label>
        <select
          id="qr-resolution-select"
          value={resolution}
          onChange={(e) => setResolution(Number(e.target.value) as QrResolution)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100"
        >
          {QR_RESOLUTIONS.map((res) => (
            <option key={res} value={res}>{res} × {res} px</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleDownloadSvg}
          disabled={!canDownload || exporting}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          Download SVG
        </button>
        <button
          type="button"
          onClick={() => handleDownloadRaster('png')}
          disabled={!canDownload || exporting}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          Download PNG
        </button>
        <button
          type="button"
          onClick={() => handleDownloadRaster('jpeg')}
          disabled={!canDownload || exporting}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          Download JPG
        </button>
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={!canDownload || exporting}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
}
