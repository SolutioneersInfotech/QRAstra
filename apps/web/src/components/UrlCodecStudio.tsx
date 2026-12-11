'use client';

import { useState } from 'react';
import { decodeUrlUtility, encodeUrlUtility } from '@qrastra/qr-engine';
import { AdSlot } from '@/shared/ads/AdSlot';
import { ToolSeoContent } from './ToolSeoContent';

export function UrlCodecStudio() {
  const [input, setInput] = useState('https://qrastra.solutioneers.in/?utm_source=print flyer&ref=1');
  const [mode, setMode] = useState<'component' | 'uri'>('component');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');

  const output =
    direction === 'encode'
      ? { value: encodeUrlUtility(input, mode), error: undefined }
      : decodeUrlUtility(input, mode);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">URL Encoder & Decoder</h1>
        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
          Percent-encode or decode URLs and query parameters locally in your browser.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setDirection('encode')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${direction === 'encode' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
          >
            Encode
          </button>
          <button
            type="button"
            onClick={() => setDirection('decode')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${direction === 'decode' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
          >
            Decode
          </button>
          <select
            aria-label="Encoding mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as 'component' | 'uri')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
          >
            <option value="component">encodeURIComponent / decodeURIComponent</option>
            <option value="uri">encodeURI / decodeURI</option>
          </select>
        </div>

        <textarea
          aria-label="URL input"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 font-mono text-sm"
        />

        {output.error ? (
          <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{output.error}</p>
        ) : (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Result</p>
            <p className="break-all font-mono text-sm text-slate-900 dark:text-slate-100">{output.value}</p>
          </div>
        )}
      </div>

      <AdSlot placement="below-tool" />
      <ToolSeoContent slug="url-encoder-decoder" />
    </div>
  );
}
