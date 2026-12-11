'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  buildEmailPayload,
  buildLocationPayload,
  buildSmsPayload,
  buildTextPayload,
  buildUpiPayload,
  buildUrlPayload,
  buildVcardPayload,
  buildWhatsappPayload,
  buildWifiPayload,
  type QrErrorCorrectionLevel,
  type QrPayloadType,
} from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from './AdSlot';

const TABS: Array<{ id: QrPayloadType; label: string }> = [
  { id: 'url', label: 'URL' },
  { id: 'text', label: 'Text' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'vcard', label: 'vCard' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'upi', label: 'UPI' },
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'location', label: 'Location' },
];

export function StaticQrStudio() {
  const [type, setType] = useState<QrPayloadType>('url');
  const [url, setUrl] = useState('https://qrastra.com');
  const [text, setText] = useState('');
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [waMsg, setWaMsg] = useState('');
  const [upiVpa, setUpiVpa] = useState('');
  const [upiName, setUpiName] = useState('');
  const [upiAmount, setUpiAmount] = useState('');
  const [mailTo, setMailTo] = useState('');
  const [mailSubj, setMailSubj] = useState('');
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMsg, setSmsMsg] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');

  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#ffffff');
  const [ecl, setEcl] = useState<QrErrorCorrectionLevel>('M');

  const result = useMemo(() => {
    switch (type) {
      case 'url':
        return buildUrlPayload({ url });
      case 'text':
        return buildTextPayload({ text });
      case 'wifi':
        return buildWifiPayload({ ssid, password: wifiPass, encryption: wifiEnc, hidden: false });
      case 'vcard':
        return buildVcardPayload({
          firstName,
          lastName,
          org: '',
          title: '',
          phone: '',
          mobile: phone,
          email,
          website: '',
          street: '',
          city: '',
          region: '',
          zip: '',
          country: '',
          note: '',
        });
      case 'whatsapp':
        return buildWhatsappPayload({ phone, message: waMsg });
      case 'upi':
        return buildUpiPayload({ vpa: upiVpa, name: upiName, amount: upiAmount, note: '', currency: 'INR' });
      case 'email':
        return buildEmailPayload({ to: mailTo, subject: mailSubj, body: '' });
      case 'sms':
        return buildSmsPayload({ phone: smsPhone, message: smsMsg });
      case 'location':
        return buildLocationPayload({ lat, lng, label: '', mode: 'maps' });
    }
  }, [type, url, text, ssid, wifiPass, wifiEnc, firstName, lastName, email, phone, waMsg, upiVpa, upiName, upiAmount, mailTo, mailSubj, smsPhone, smsMsg, lat, lng]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Free Static QR Code Generator
        </h1>
        <p className="text-slate-600">
          Generate custom QR codes 100% in your browser — no sign-up, no server uploads, works offline. Need editable
          destinations and scan analytics? Try{' '}
          <Link href="/dynamic-qr-code-generator" className="font-medium text-indigo-600 hover:underline">
            Dynamic QR Codes
          </Link>
          .
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  type === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {type === 'url' && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700">Website URL</span>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          )}

          {type === 'text' && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700">Plain Text</span>
              <textarea
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          )}

          {type === 'wifi' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-sm font-medium text-slate-700">Network SSID</span>
                <input
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-sm font-medium text-slate-700">Encryption</span>
                <select
                  value={wifiEnc}
                  onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None</option>
                </select>
              </label>
              {wifiEnc !== 'nopass' && (
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-sm font-medium text-slate-700">Password</span>
                  <input
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
              )}
            </div>
          )}

          {type === 'vcard' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {type === 'whatsapp' && (
            <div className="space-y-3">
              <input placeholder="Phone with country code (e.g. 14155551234)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Pre-filled message" value={waMsg} onChange={(e) => setWaMsg(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {type === 'upi' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <input placeholder="UPI ID (name@bank)" value={upiVpa} onChange={(e) => setUpiVpa(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Payee name" value={upiName} onChange={(e) => setUpiName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Amount (optional)" value={upiAmount} onChange={(e) => setUpiAmount(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {type === 'email' && (
            <div className="space-y-3">
              <input placeholder="Recipient email" value={mailTo} onChange={(e) => setMailTo(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Subject" value={mailSubj} onChange={(e) => setMailSubj(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {type === 'sms' && (
            <div className="space-y-3">
              <input placeholder="Phone number" value={smsPhone} onChange={(e) => setSmsPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Message" value={smsMsg} onChange={(e) => setSmsMsg(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {type === 'location' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <input placeholder="Latitude (e.g. 37.7749)" value={lat} onChange={(e) => setLat(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Longitude (e.g. -122.4194)" value={lng} onChange={(e) => setLng(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {Object.values(result.errors).map((err, idx) => (
            <p key={idx} className="text-sm text-rose-600">{err}</p>
          ))}

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">Foreground</span>
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-full rounded border border-slate-300" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">Background</span>
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full rounded border border-slate-300" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">Error Correction</span>
              <select value={ecl} onChange={(e) => setEcl(e.target.value as QrErrorCorrectionLevel)} className="h-9 w-full rounded-lg border border-slate-300 px-2 text-sm">
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="lg:col-span-5">
          <QrPreviewCard payload={result.value} foreground={fg} background={bg} errorCorrectionLevel={ecl} />
        </div>
      </div>

      <AdSlot slotId="home-bottom" />
    </div>
  );
}
