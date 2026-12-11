/**
 * QR payload builders adapted from epifive/qr-code-generator (MIT License, Copyright (c) 2026 EpiFive)
 * and KurutoDenzeru/Barcoda (MIT License, Copyright (c) 2026 Kuruto Denzeru).
 * Preserves pure browser-only execution with zero backend dependencies.
 */

export type QrPayloadType =
  | 'url'
  | 'text'
  | 'upi'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'sms'
  | 'whatsapp'
  | 'location'
  | 'phone'
  | 'event';

export interface UrlFields { url: string; }
export interface TextFields { text: string; }
export interface UpiFields { vpa: string; name: string; amount: string; note: string; currency: string; }
export interface WifiFields { ssid: string; password: string; encryption: 'WPA' | 'WEP' | 'nopass'; hidden: boolean; }
export interface VcardFields {
  firstName: string;
  lastName: string;
  org: string;
  title: string;
  phone: string;
  mobile: string;
  email: string;
  website: string;
  street: string;
  city: string;
  region: string;
  zip: string;
  country: string;
  note: string;
}
export interface EmailFields { to: string; subject: string; body: string; }
export interface SmsFields { phone: string; message: string; }
export interface WhatsappFields { phone: string; message: string; }
export interface LocationFields { lat: string; lng: string; label: string; mode: 'maps' | 'geo'; }
export interface PhoneFields { phone: string; }
export interface EventFields {
  title: string;
  location: string;
  start: string; // YYYY-MM-DDTHH:mm
  end: string;   // YYYY-MM-DDTHH:mm
  description: string;
}

export interface PayloadResult {
  value: string;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VPA_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

export const MAX_TEXT_BYTES = 2953;

export function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function cleanPhone(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

function escapeWifi(v: string): string {
  return v.replace(/([\\;,:"])/g, '\\$1');
}

function escapeVcard(v: string): string {
  return v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function escapeIcs(v: string): string {
  return v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function formatIcsDate(localIso: string): string | null {
  const d = new Date(localIso);
  if (Number.isNaN(d.getTime())) return null;
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

export function buildUrlPayload(f: UrlFields): PayloadResult {
  const raw = f.url.trim();
  if (!raw) return { value: '', errors: {} };
  if (utf8ByteLength(raw) > 2048) {
    return { value: '', errors: { url: 'URL exceeds the 2,048-byte limit.' } };
  }
  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { value: '', errors: { url: 'Only http:// and https:// URLs are supported.' } };
    }
    return { value: parsed.toString(), errors: {} };
  } catch {
    return { value: '', errors: { url: 'Enter a valid URL (for example, https://qrastra.solutioneers.in).' } };
  }
}

export function buildTextPayload(f: TextFields): PayloadResult {
  if (!f.text) return { value: '', errors: {} };
  const bytes = utf8ByteLength(f.text);
  if (bytes > MAX_TEXT_BYTES) {
    return { value: '', errors: { text: `Text is ${bytes} bytes; maximum QR capacity is ${MAX_TEXT_BYTES} bytes.` } };
  }
  return { value: f.text, errors: {} };
}

export function buildWifiPayload(f: WifiFields): PayloadResult {
  const ssid = f.ssid.trim();
  if (!ssid) return { value: '', errors: {} };
  const parts = [`WIFI:T:${f.encryption}`, `S:${escapeWifi(ssid)}`];
  if (f.encryption !== 'nopass' && f.password) {
    parts.push(`P:${escapeWifi(f.password)}`);
  }
  if (f.hidden) parts.push('H:true');
  return { value: `${parts.join(';')};;`, errors: {} };
}

export function buildVcardPayload(f: VcardFields): PayloadResult {
  const errors: Record<string, string> = {};
  const first = f.firstName.trim();
  const last = f.lastName.trim();
  const org = f.org.trim();
  if (!first && !last && !org) return { value: '', errors: {} };
  if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (Object.keys(errors).length > 0) return { value: '', errors };

  const fullName = [first, last].filter(Boolean).join(' ') || org;
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVcard(last)};${escapeVcard(first)};;;`,
    `FN:${escapeVcard(fullName)}`,
  ];
  if (org) lines.push(`ORG:${escapeVcard(org)}`);
  if (f.title.trim()) lines.push(`TITLE:${escapeVcard(f.title.trim())}`);
  if (f.phone.trim()) lines.push(`TEL;TYPE=WORK,VOICE:${cleanPhone(f.phone)}`);
  if (f.mobile.trim()) lines.push(`TEL;TYPE=CELL:${cleanPhone(f.mobile)}`);
  if (f.email.trim()) lines.push(`EMAIL;TYPE=INTERNET:${f.email.trim()}`);
  if (f.website.trim()) {
    const site = f.website.trim();
    lines.push(`URL:${/^[a-zA-Z]+:\/\//.test(site) ? site : `https://${site}`}`);
  }
  const adrParts = [f.street, f.city, f.region, f.zip, f.country].map((s) => escapeVcard(s.trim()));
  if (adrParts.some(Boolean)) {
    lines.push(`ADR;TYPE=WORK:;;${adrParts.join(';')}`);
  }
  if (f.note.trim()) lines.push(`NOTE:${escapeVcard(f.note.trim())}`);
  lines.push('END:VCARD');
  const vcard = lines.join('\r\n');
  if (utf8ByteLength(vcard) > MAX_TEXT_BYTES) {
    return { value: '', errors: { note: 'Contact card exceeds maximum QR byte capacity.' } };
  }
  return { value: vcard, errors: {} };
}

export function buildUpiPayload(f: UpiFields): PayloadResult {
  const errors: Record<string, string> = {};
  const vpa = f.vpa.trim();
  if (!vpa) return { value: '', errors: {} };
  if (!VPA_RE.test(vpa)) errors.vpa = 'Enter a valid UPI ID (e.g. name@bank).';
  if (f.amount.trim()) {
    const n = Number(f.amount);
    if (!Number.isFinite(n) || n <= 0) errors.amount = 'Amount must be greater than 0.';
  }
  if (Object.keys(errors).length > 0) return { value: '', errors };

  const params = new URLSearchParams({ pa: vpa, cu: f.currency || 'INR' });
  if (f.name.trim()) params.set('pn', f.name.trim());
  if (f.amount.trim()) params.set('am', Number(f.amount).toFixed(2));
  if (f.note.trim()) params.set('tn', f.note.trim());
  return { value: `upi://pay?${params.toString()}`, errors: {} };
}

export function buildEmailPayload(f: EmailFields): PayloadResult {
  const to = f.to.trim();
  if (!to) return { value: '', errors: {} };
  if (!EMAIL_RE.test(to)) return { value: '', errors: { to: 'Enter a valid email address.' } };
  const params = new URLSearchParams();
  if (f.subject.trim()) params.set('subject', f.subject.trim());
  if (f.body.trim()) params.set('body', f.body.trim());
  const q = params.toString();
  return { value: q ? `mailto:${to}?${q}` : `mailto:${to}`, errors: {} };
}

export function buildSmsPayload(f: SmsFields): PayloadResult {
  const phone = cleanPhone(f.phone);
  if (!phone) return { value: '', errors: {} };
  if (phone.replace(/\D/g, '').length < 5) {
    return { value: '', errors: { phone: 'Enter a valid phone number.' } };
  }
  return {
    value: f.message.trim() ? `smsto:${phone}:${f.message.trim()}` : `smsto:${phone}`,
    errors: {},
  };
}

export function buildPhonePayload(f: PhoneFields): PayloadResult {
  const phone = cleanPhone(f.phone);
  if (!phone) return { value: '', errors: {} };
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 5 || digits.length > 16) {
    return { value: '', errors: { phone: 'Enter a valid phone number (5–16 digits).' } };
  }
  return { value: `tel:${phone}`, errors: {} };
}

export function buildEventPayload(f: EventFields): PayloadResult {
  const title = f.title.trim();
  if (!title) return { value: '', errors: {} };
  const errors: Record<string, string> = {};
  const dtStart = f.start.trim() ? formatIcsDate(f.start.trim()) : null;
  const dtEnd = f.end.trim() ? formatIcsDate(f.end.trim()) : dtStart;
  if (!dtStart) errors.start = 'Valid start date and time is required.';
  if (f.end.trim() && !dtEnd) errors.end = 'End date and time is invalid.';
  if (dtStart && dtEnd && dtEnd < dtStart) errors.end = 'End time must be after start time.';
  if (Object.keys(errors).length > 0) return { value: '', errors };

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${escapeIcs(title)}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
  ];
  if (f.location.trim()) lines.push(`LOCATION:${escapeIcs(f.location.trim())}`);
  if (f.description.trim()) lines.push(`DESCRIPTION:${escapeIcs(f.description.trim())}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return { value: lines.join('\r\n'), errors: {} };
}

export function buildWhatsappPayload(f: WhatsappFields): PayloadResult {
  const digits = f.phone.replace(/\D/g, '');
  if (!digits) return { value: '', errors: {} };
  if (digits.length < 7 || digits.length > 15) {
    return { value: '', errors: { phone: 'Enter a valid phone number with country code (7–15 digits).' } };
  }
  const base = `https://wa.me/${digits}`;
  if (!f.message.trim()) return { value: base, errors: {} };
  return { value: `${base}?text=${encodeURIComponent(f.message.trim())}`, errors: {} };
}

export function buildLocationPayload(f: LocationFields): PayloadResult {
  const latStr = f.lat.trim();
  const lngStr = f.lng.trim();
  if (!latStr || !lngStr) return { value: '', errors: {} };
  const lat = Number(latStr);
  const lng = Number(lngStr);
  const errors: Record<string, string> = {};
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.lat = 'Latitude must be between -90 and 90.';
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) errors.lng = 'Longitude must be between -180 and 180.';
  if (Object.keys(errors).length > 0) return { value: '', errors };
  if (f.mode === 'geo') {
    const q = f.label.trim() ? `?q=${encodeURIComponent(f.label.trim())}` : '';
    return { value: `geo:${lat},${lng}${q}`, errors: {} };
  }
  return { value: `https://maps.google.com/?q=${lat},${lng}`, errors: {} };
}
