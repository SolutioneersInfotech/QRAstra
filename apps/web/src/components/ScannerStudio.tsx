'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  decodeImageInBrowser,
  stopMediaStream,
  validateScanFileSize,
  type ScanResult,
} from '@qrastra/scanner';
import { AdSlot } from '@/shared/ads/AdSlot';
import { trackToolEvent } from '@/shared/analytics/AnalyticsScript';

export interface ScannerStudioProps {
  heading?: string;
  subheading?: string;
  toolSlug?: string;
}

export function ScannerStudio({
  heading = 'Local QR & Barcode Scanner',
  subheading = 'Decode QR codes and 1D barcodes (EAN-13, UPC-A, CODE 128, CODE 39) from your camera or uploaded images locally in your browser.',
  toolSlug = 'qr-code-scanner',
}: ScannerStudioProps) {
  const [mode, setMode] = useState<'upload' | 'camera'>('upload');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const cameraSeqRef = useRef(0);
  const decodingRef = useRef(false);
  const modeRef = useRef<'upload' | 'camera'>('upload');
  const mountedRef = useRef(true);

  const stopCamera = useCallback(() => {
    cameraSeqRef.current += 1;
    decodingRef.current = false;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (mountedRef.current) {
      setCameraActive(false);
      setCameraStarting(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = async () => {
    if (cameraStarting || cameraActive || streamRef.current) {
      return;
    }

    const seq = ++cameraSeqRef.current;
    setError('');
    setResult(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not supported in this browser or context (HTTPS required).');
      return;
    }

    setCameraStarting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      // Discard late-arriving stream if stopped, switched to upload, or unmounted while permission was pending
      if (!mountedRef.current || cameraSeqRef.current !== seq || modeRef.current !== 'camera') {
        stopMediaStream(stream);
        return;
      }

      streamRef.current = stream;
      setCameraActive(true);
      setCameraStarting(false);

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      if (!mountedRef.current || cameraSeqRef.current !== seq || modeRef.current !== 'camera') {
        stopCamera();
        return;
      }

      const scheduleNextScan = () => {
        if (!mountedRef.current || cameraSeqRef.current !== seq || !streamRef.current) return;
        timerRef.current = window.setTimeout(async () => {
          if (!mountedRef.current || cameraSeqRef.current !== seq || !streamRef.current) return;
          const activeVideo = videoRef.current;
          if (!activeVideo || activeVideo.readyState < 2 || decodingRef.current) {
            scheduleNextScan();
            return;
          }

          decodingRef.current = true;
          try {
            const decoded = await decodeImageInBrowser(activeVideo);
            if (!mountedRef.current || cameraSeqRef.current !== seq) return;
            if (decoded) {
              setResult(decoded);
              trackToolEvent('scan_success', { tool: toolSlug, format: decoded.format, mode: 'camera' });
              stopCamera();
              return;
            }
          } catch {
            // Continue scanning frames
          } finally {
            decodingRef.current = false;
          }

          scheduleNextScan();
        }, 250);
      };

      scheduleNextScan();
    } catch (err) {
      if (cameraSeqRef.current === seq) {
        stopCamera();
        if (mountedRef.current) {
          setError(
            err instanceof Error
              ? `Camera permission denied or unavailable: ${err.message}`
              : 'Camera permission denied or unavailable.',
          );
        }
      }
    }
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    setError('');
    setResult(null);

    const sizeCheck = validateScanFileSize(file);
    if (!sizeCheck.valid) {
      setError(sizeCheck.error ?? 'File exceeds upload limit.');
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = async () => {
      try {
        const decoded = await decodeImageInBrowser(img);
        if (!decoded) {
          setError('No QR code or supported barcode detected in this image.');
        } else {
          setResult(decoded);
          trackToolEvent('scan_success', { tool: toolSlug, format: decoded.format, mode: 'upload' });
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

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.rawValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{heading}</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300">{subheading}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              modeRef.current = 'upload';
              stopCamera();
              setMode('upload');
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === 'upload'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            Upload Image
          </button>
          <button
            type="button"
            onClick={() => {
              modeRef.current = 'camera';
              setMode('camera');
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === 'camera'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            Camera Scan
          </button>
        </div>

        {mode === 'upload' ? (
          <label className="block">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Choose an image (PNG, JPG, WebP, SVG up to 10 MB)
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="mt-2 block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 dark:file:bg-indigo-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 dark:file:text-indigo-300"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={cameraStarting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {cameraStarting ? 'Starting Camera...' : 'Start Camera'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  Stop Camera
                </button>
              )}
              {cameraStarting && (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
              )}
            </div>
            <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 max-w-md">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full aspect-video object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              {!cameraActive && (
                <p className="p-8 text-center text-sm text-slate-400">
                  Click Start Camera to grant permission and scan a QR code or barcode.
                </p>
              )}
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/50 p-3 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </p>
        )}

        {result && (
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Decoded ({result.format})
              </p>
              <button
                type="button"
                onClick={copyResult}
                className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="break-all font-mono text-sm text-slate-900 dark:text-slate-100">{result.rawValue}</p>
          </div>
        )}
      </div>

      <AdSlot placement="below-tool" />
    </div>
  );
}
