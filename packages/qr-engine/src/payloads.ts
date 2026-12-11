/**
 * QR payload builders adapted from epifive/qr-code-generator (MIT License, Copyright (c) 2026 EpiFive).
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
  | 'location';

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

export interface PayloadResult {
  value: string;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VPA_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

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

export function buildUrlPayload(f: UrlFields): PayloadResult {
  const raw = f.url.trim();
  if (!raw) return { value: '', errors: {} };
  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { value: '', errors: { url: 'Only http:// and https:// URLs are supported.' } };
    }
    return { value: parsed.toString(), errors: {} };
  } catch {
    return { value: '', errors: { url: 'Enter a valid URL.' } };
  }
}

export function buildTextPayload(f: TextFields): PayloadResult {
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
  return { value: lines.join('\r\n'), errors: {} };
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
  return {
    value: f.message.trim() ? `smsto:${phone}:${f.message.trim()}` : `smsto:${phone}`,
    errors: {},
  };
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
