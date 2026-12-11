/**
 * RFC 4180 CSV parser & OWASP formula-injection-safe CSV writer
 * Adapted from timoheimonen/qrturbo (MIT License, Copyright (c) 2025 Timo Heimonen).
 */

const FORMULA_START = /^[=+\-@\t\r]/;
const NEEDS_QUOTES = /[",\r\n]/;

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

export function parseCsv(text: string, maxRows = 10000): ParsedCsv {
  const clean = text.startsWith('\uFEFF') ? text.slice(1) : text;
  if (!clean.trim()) return { headers: [], rows: [] };

  const delimiter = detectDelimiter(clean);
  const records = splitRecords(clean, delimiter, maxRows + 1);
  if (records.length === 0) return { headers: [], rows: [] };

  const headers = records[0]!.map((h) => h.trim());
  const rows = records.slice(1).filter((r) => r.some((cell) => cell.trim() !== ''));
  return { headers, rows };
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

function splitRecords(text: string, delimiter: string, maxRecords: number): string[][] {
  const records: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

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
      if (records.length >= maxRecords) break;
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    records.push(row);
  }
  return records;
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
