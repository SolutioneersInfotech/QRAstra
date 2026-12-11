/**
 * RFC 4180 CSV parser & OWASP formula-injection-safe CSV writer
 * Adapted from timoheimonen/qrturbo (MIT License, Copyright (c) 2025 Timo Heimonen).
 */

export const MAX_BULK_CSV_ROWS = 500;
export const MAX_BULK_CSV_BYTES = 1_048_576; // 1 MiB

const FORMULA_START = /^[=+\-@\t\r]/;
const NEEDS_QUOTES = /[",\r\n]/;

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
  truncated: boolean;
  error?: string;
}

export function parseCsv(text: string, maxRows = MAX_BULK_CSV_ROWS): ParsedCsv {
  const safeMaxRows = Math.max(1, Math.min(MAX_BULK_CSV_ROWS, maxRows));
  const byteLength = new TextEncoder().encode(text).length;
  if (byteLength > MAX_BULK_CSV_BYTES) {
    return {
      headers: [],
      rows: [],
      truncated: false,
      error: `CSV input (${Math.round(byteLength / 1024)} KB) exceeds the 1 MB browser processing limit.`,
    };
  }

  const clean = text.startsWith('\uFEFF') ? text.slice(1) : text;
  if (!clean.trim()) return { headers: [], rows: [], truncated: false };

  const delimiter = detectDelimiter(clean);
  const { records, hitLimit } = splitRecords(clean, delimiter, safeMaxRows + 1);
  if (records.length === 0) return { headers: [], rows: [], truncated: false };

  const headers = records[0]!.map((h) => h.trim());
  const rows = records.slice(1).filter((r) => r.some((cell) => cell.trim() !== ''));
  return { headers, rows, truncated: hitLimit };
}

function detectDelimiter(sample: string): string {
  const firstLine = sample.split(/\r\n|\r|\n/, 1)[0] ?? '';
  const candidates = ['\t', ';', ','];
  let best = ',';
  let bestCount = 0;
  for (const delim of candidates) {
    const count = firstLine.split(delim).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = delim;
    }
  }
  return best;
}

function splitRecords(
  text: string,
  delimiter: string,
  maxRecords: number,
): { records: string[][]; hitLimit: boolean } {
  const records: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let hitLimit = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      records.push(row);
      row = [];
      field = '';
      if (records.length >= maxRecords) {
        hitLimit = i < text.length - 1;
        break;
      }
    } else {
      field += ch;
    }
  }

  if (!hitLimit && (field.length > 0 || row.length > 0)) {
    row.push(field);
    records.push(row);
  }
  return { records, hitLimit };
}

export function escapeCsvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  if (NEEDS_QUOTES.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function sanitizeFilename(raw: string, fallback = 'qr-code'): string {
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (!cleaned || /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\..*)?$/i.test(cleaned)) {
    return fallback;
  }
  return cleaned;
}
