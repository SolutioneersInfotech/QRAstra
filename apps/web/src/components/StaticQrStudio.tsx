'use client';

import { useMemo, useState } from 'react';
import {
  buildEmailPayload,
  buildEventPayload,
  buildLocationPayload,
  buildPhonePayload,
  buildSmsPayload,
  buildTextPayload,
  buildUpiPayload,
  buildUrlPayload,
  buildVcardPayload,
  buildWhatsappPayload,
  buildWifiPayload,
  DEFAULT_QR_STYLE,
  type DotShape,
  type EyeBallShape,
  type EyeFrameShape,
  type QrErrorCorrectionLevel,
  type QrPayloadType,
  type QrStyleConfig,
} from '@qrastra/qr-engine';
import { QrPreviewCard } from './QrPreviewCard';
import { AdSlot } from '@/shared/ads/AdSlot';

const TABS: Array<{ id: QrPayloadType; label: string }> = [
  { id: 'url', label: 'URL' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'upi', label: 'UPI' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'text', label: 'Text' },
  { id: 'vcard', label: 'vCard' },
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'location', label: 'Location' },
  { id: 'phone', label: 'Phone' },
  { id: 'event', label: 'Event' },
];

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MiB
const ALLOWED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export interface StaticQrStudioProps {
  initialType?: QrPayloadType;
  expandCustomization?: boolean;
  heading?: string;
  subheading?: string;
  toolSlug?: string;
}

export function StaticQrStudio({
  initialType = 'url',
  expandCustomization = false,
  heading = 'Free QR Code Generator',
  subheading = 'Generate custom QR codes 100% locally in your browser with automatic scannability checks, 4-module quiet zones, and SVG, PNG, JPG, or PDF downloads.',
  toolSlug = 'qr-generator',
}: StaticQrStudioProps) {
  const [type, setType] = useState<QrPayloadType>(initialType);
  const [showCustom, setShowCustom] = useState(expandCustomization);

  // Payload fields
  const [url, setUrl] = useState('https://qrastra.solutioneers.in');
  const [text, setText] = useState('');
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [vcardOrg, setVcardOrg] = useState('');
  const [vcardTitle, setVcardTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [waMsg, setWaMsg] = useState('');
  const [upiVpa, setUpiVpa] = useState('');
  const [upiName, setUpiName] = useState('');
  const [upiAmount, setUpiAmount] = useState('');
  const [upiNote, setUpiNote] = useState('');
  const [mailTo, setMailTo] = useState('');
  const [mailSubj, setMailSubj] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMsg, setSmsMsg] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [locMode, setLocMode] = useState<'maps' | 'geo'>('maps');
  const [callPhone, setCallPhone] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventStart, setEventStart] = useState('');
  const [eventEnd, setEventEnd] = useState('');
  const [eventDesc, setEventDesc] = useState('');

  // Style customization
  const [fg, setFg] = useState(DEFAULT_QR_STYLE.fg);
  const [bg, setBg] = useState(DEFAULT_QR_STYLE.bg);
  const [gradientEnabled, setGradientEnabled] = useState(false);
  const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear');
  const [gradientColor2, setGradientColor2] = useState(DEFAULT_QR_STYLE.gradient.color2);
  const [gradientRotation, setGradientRotation] = useState(45);
  const [dotShape, setDotShape] = useState<DotShape>('square');
  const [eyeFrame, setEyeFrame] = useState<EyeFrameShape>('square');
  const [eyeBall, setEyeBall] = useState<EyeBallShape>('square');
  const [ecl, setEcl] = useState<QrErrorCorrectionLevel>('M');
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(0.2);
  const [logoExcavate, setLogoExcavate] = useState(true);
  const [logoError, setLogoError] = useState('');

  const result = useMemo(() => {
    switch (type) {
      case 'url':
        return buildUrlPayload({ url });
      case 'text':
        return buildTextPayload({ text });
      case 'wifi':
        return buildWifiPayload({ ssid, password: wifiPass, encryption: wifiEnc, hidden: wifiHidden });
      case 'vcard':
        return buildVcardPayload({
          firstName,
          lastName,
          org: vcardOrg,
          title: vcardTitle,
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
        return buildUpiPayload({ vpa: upiVpa, name: upiName, amount: upiAmount, note: upiNote, currency: 'INR' });
      case 'email':
        return buildEmailPayload({ to: mailTo, subject: mailSubj, body: mailBody });
      case 'sms':
        return buildSmsPayload({ phone: smsPhone, message: smsMsg });
      case 'location':
        return buildLocationPayload({ lat, lng, label: '', mode: locMode });
      case 'phone':
        return buildPhonePayload({ phone: callPhone });
      case 'event':
        return buildEventPayload({
          title: eventTitle,
          location: eventLocation,
          start: eventStart,
          end: eventEnd,
          description: eventDesc,
        });
    }
  }, [
    type, url, text, ssid, wifiPass, wifiEnc, wifiHidden,
    firstName, lastName, vcardOrg, vcardTitle, email, phone,
    waMsg, upiVpa, upiName, upiAmount, upiNote,
    mailTo, mailSubj, mailBody, smsPhone, smsMsg,
    lat, lng, locMode, callPhone,
    eventTitle, eventLocation, eventStart, eventEnd, eventDesc,
  ]);

  const hasValidationError = Object.keys(result.errors).length > 0;

  const styleConfig = useMemo<Partial<QrStyleConfig>>(
    () => ({
      fg,
      bg,
      gradient: {
        enabled: gradientEnabled,
        type: gradientType,
        color2: gradientColor2,
        rotation: gradientRotation,
      },
      dotShape,
      eyeFrame,
      eyeBall,
      ecLevel: ecl,
      logo: {
        src: logoSrc,
        size: logoSize,
        excavate: logoExcavate,
      },
    }),
    [fg, bg, gradientEnabled, gradientType, gradientColor2, gradientRotation, dotShape, eyeFrame, eyeBall, ecl, logoSrc, logoSize, logoExcavate],
  );

  const onLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setLogoError('');
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.has(file.type)) {
      setLogoError('Center logo must be a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Center logo exceeds the 2 MB file size limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoSrc(reader.result);
      }
    };
    reader.onerror = () => setLogoError('Failed to read selected logo file.');
    reader.readAsDataURL(file);
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500';
  const labelClass = 'block space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {heading}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-3xl">{subheading}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div role="tablist" aria-label="QR Content Types" className="flex flex-wrap gap-1.5">
            {TABS.map((t) => {
              const active = type === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setType(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            {type === 'url' && (
              <label className={labelClass}>
                <span>Website URL</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://qrastra.solutioneers.in"
                  className={inputClass}
                />
              </label>
            )}

            {type === 'text' && (
              <label className={labelClass}>
                <span>Plain Text</span>
                <textarea
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter text, serial number, or instructions..."
                  className={inputClass}
                />
              </label>
            )}

            {type === 'wifi' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>Network Name (SSID)</span>
                  <input value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="Office-Guest" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Security</span>
                  <select value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')} className={inputClass}>
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None (Open)</option>
                  </select>
                </label>
                {wifiEnc !== 'nopass' && (
                  <label className={`${labelClass} sm:col-span-2`}>
                    <span>Password</span>
                    <input type="password" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} placeholder="Network password" className={inputClass} />
                  </label>
                )}
                <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 sm:col-span-2">
                  <input type="checkbox" checked={wifiHidden} onChange={(e) => setWifiHidden(e.target.checked)} className="rounded border-slate-300" />
                  <span>Hidden network (SSID not broadcast)</span>
                </label>
              </div>
            )}

            {type === 'upi' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>UPI ID (VPA)</span>
                  <input value={upiVpa} onChange={(e) => setUpiVpa(e.target.value)} placeholder="merchant@upi" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Payee Name</span>
                  <input value={upiName} onChange={(e) => setUpiName(e.target.value)} placeholder="Acme Store" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Amount (INR, optional)</span>
                  <input value={upiAmount} onChange={(e) => setUpiAmount(e.target.value)} placeholder="499.00" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Transaction Note (optional)</span>
                  <input value={upiNote} onChange={(e) => setUpiNote(e.target.value)} placeholder="Order #1024" className={inputClass} />
                </label>
              </div>
            )}

            {type === 'whatsapp' && (
              <div className="space-y-4">
                <label className={labelClass}>
                  <span>Phone Number (with country code)</span>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+919876543210" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Pre-filled Message (optional)</span>
                  <textarea rows={3} value={waMsg} onChange={(e) => setWaMsg(e.target.value)} placeholder="Hello! I would like to know more..." className={inputClass} />
                </label>
              </div>
            )}

            {type === 'vcard' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>First Name</span>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Aarav" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Last Name</span>
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Sharma" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Organization</span>
                  <input value={vcardOrg} onChange={(e) => setVcardOrg(e.target.value)} placeholder="Solutioneers" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Job Title</span>
                  <input value={vcardTitle} onChange={(e) => setVcardTitle(e.target.value)} placeholder="Product Lead" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Mobile Phone</span>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+919876543210" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Email</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" className={inputClass} />
                </label>
              </div>
            )}

            {type === 'email' && (
              <div className="space-y-4">
                <label className={labelClass}>
                  <span>Recipient Email</span>
                  <input type="email" value={mailTo} onChange={(e) => setMailTo(e.target.value)} placeholder="support@solutioneers.in" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Subject (optional)</span>
                  <input value={mailSubj} onChange={(e) => setMailSubj(e.target.value)} placeholder="Support Inquiry" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Message Body (optional)</span>
                  <textarea rows={3} value={mailBody} onChange={(e) => setMailBody(e.target.value)} placeholder="Write your pre-filled email..." className={inputClass} />
                </label>
              </div>
            )}

            {type === 'sms' && (
              <div className="space-y-4">
                <label className={labelClass}>
                  <span>Recipient Phone</span>
                  <input value={smsPhone} onChange={(e) => setSmsPhone(e.target.value)} placeholder="+919876543210" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>SMS Message</span>
                  <textarea rows={3} value={smsMsg} onChange={(e) => setSmsMsg(e.target.value)} placeholder="JOIN" className={inputClass} />
                </label>
              </div>
            )}

            {type === 'location' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  <span>Latitude</span>
                  <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="28.6139" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Longitude</span>
                  <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="77.2090" className={inputClass} />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  <span>Link Format</span>
                  <select value={locMode} onChange={(e) => setLocMode(e.target.value as 'maps' | 'geo')} className={inputClass}>
                    <option value="maps">Google Maps Link (recommended)</option>
                    <option value="geo">Standard geo: URI</option>
                  </select>
                </label>
              </div>
            )}

            {type === 'phone' && (
              <label className={labelClass}>
                <span>Phone Number (with country code)</span>
                <input value={callPhone} onChange={(e) => setCallPhone(e.target.value)} placeholder="+919876543210" className={inputClass} />
              </label>
            )}

            {type === 'event' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={`${labelClass} sm:col-span-2`}>
                  <span>Event Title</span>
                  <input value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Product Launch Meetup" className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>Start Date & Time</span>
                  <input type="datetime-local" value={eventStart} onChange={(e) => setEventStart(e.target.value)} className={inputClass} />
                </label>
                <label className={labelClass}>
                  <span>End Date & Time (optional)</span>
                  <input type="datetime-local" value={eventEnd} onChange={(e) => setEventEnd(e.target.value)} className={inputClass} />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  <span>Location (optional)</span>
                  <input value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} placeholder="Bengaluru Convention Center" className={inputClass} />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  <span>Description (optional)</span>
                  <textarea rows={2} value={eventDesc} onChange={(e) => setEventDesc(e.target.value)} placeholder="Agenda and check-in notes..." className={inputClass} />
                </label>
              </div>
            )}

            {hasValidationError && (
              <div role="alert" className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-sm text-rose-700 dark:text-rose-300 space-y-1">
                {Object.values(result.errors).map((err, i) => (
                  <p key={i}>{err}</p>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => setShowCustom((prev) => !prev)}
              aria-expanded={showCustom}
              className="flex w-full items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-100"
            >
              <span>Colors, Shapes & Center Logo</span>
              <span className="text-xs text-indigo-600 dark:text-indigo-400">{showCustom ? 'Hide' : 'Customize'}</span>
            </button>

            {showCustom && (
              <div className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className={labelClass}>
                    <span>Foreground Color</span>
                    <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer" />
                  </label>
                  <label className={labelClass}>
                    <span>Background Color</span>
                    <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer" />
                  </label>
                  <label className={labelClass}>
                    <span>Error Correction</span>
                    <select value={ecl} onChange={(e) => setEcl(e.target.value as QrErrorCorrectionLevel)} className={inputClass}>
                      <option value="L">L (7%)</option>
                      <option value="M">M (15%)</option>
                      <option value="Q">Q (25%)</option>
                      <option value="H">H (30%)</option>
                    </select>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className={labelClass}>
                    <span>Module Shape</span>
                    <select value={dotShape} onChange={(e) => setDotShape(e.target.value as DotShape)} className={inputClass}>
                      <option value="square">Square</option>
                      <option value="rounded">Rounded</option>
                      <option value="dots">Dots</option>
                    </select>
                  </label>
                  <label className={labelClass}>
                    <span>Eye Frame</span>
                    <select value={eyeFrame} onChange={(e) => setEyeFrame(e.target.value as EyeFrameShape)} className={inputClass}>
                      <option value="square">Square</option>
                      <option value="rounded">Rounded</option>
                      <option value="circle">Circle</option>
                    </select>
                  </label>
                  <label className={labelClass}>
                    <span>Eye Ball</span>
                    <select value={eyeBall} onChange={(e) => setEyeBall(e.target.value as EyeBallShape)} className={inputClass}>
                      <option value="square">Square</option>
                      <option value="rounded">Rounded</option>
                      <option value="circle">Circle</option>
                    </select>
                  </label>
                </div>

                <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <input type="checkbox" checked={gradientEnabled} onChange={(e) => setGradientEnabled(e.target.checked)} />
                    <span>Enable Foreground Gradient</span>
                  </label>
                  {gradientEnabled && (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className={labelClass}>
                        <span>Gradient Type</span>
                        <select value={gradientType} onChange={(e) => setGradientType(e.target.value as 'linear' | 'radial')} className={inputClass}>
                          <option value="linear">Linear</option>
                          <option value="radial">Radial</option>
                        </select>
                      </label>
                      <label className={labelClass}>
                        <span>Secondary Color</span>
                        <input type="color" value={gradientColor2} onChange={(e) => setGradientColor2(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer" />
                      </label>
                      {gradientType === 'linear' && (
                        <label className={labelClass}>
                          <span>Angle ({gradientRotation}°)</span>
                          <input type="range" min={0} max={360} value={gradientRotation} onChange={(e) => setGradientRotation(Number(e.target.value))} className="w-full" />
                        </label>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Center Logo (PNG, JPG, WebP ≤ 2 MB)</span>
                    {logoSrc && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoSrc(null);
                          setLogoError('');
                        }}
                        className="text-xs font-medium text-rose-600 hover:underline"
                      >
                        Remove logo
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={onLogoUpload}
                    className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 dark:file:bg-indigo-950 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 dark:file:text-indigo-300"
                  />
                  {logoError && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{logoError}</p>}
                  {logoSrc && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className={labelClass}>
                        <span>Logo Size ({Math.round(logoSize * 100)}%)</span>
                        <input
                          type="range"
                          min={0.1}
                          max={0.24}
                          step={0.01}
                          value={logoSize}
                          onChange={(e) => setLogoSize(Number(e.target.value))}
                          className="w-full"
                        />
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 pt-4">
                        <input type="checkbox" checked={logoExcavate} onChange={(e) => setLogoExcavate(e.target.checked)} />
                        <span>Clear modules behind logo</span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <QrPreviewCard
            payload={result.value}
            hasValidationError={hasValidationError}
            styleConfig={styleConfig}
            filename={`qrastra-${type}`}
            toolSlug={toolSlug}
          />
        </div>
      </div>

      <AdSlot placement="below-tool" />
    </div>
  );
}
