export interface QrTemplate {
  id: string;
  name: string;
  category: 'business' | 'marketing' | 'print' | 'social';
  description: string;
  foreground: string;
  background: string;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  margin: number;
  frameLabel?: string;
}

export const QR_TEMPLATES: QrTemplate[] = [
  {
    id: 'classic-mono',
    name: 'Classic Monochrome',
    category: 'print',
    description: 'Maximum scannability for flyers, packaging, and receipts.',
    foreground: '#0f172a',
    background: '#ffffff',
    errorCorrectionLevel: 'M',
    margin: 2,
  },
  {
    id: 'solutioneers-indigo',
    name: 'Astra Indigo',
    category: 'business',
    description: 'Deep indigo modules on crisp white for SaaS & product cards.',
    foreground: '#312e81',
    background: '#ffffff',
    errorCorrectionLevel: 'Q',
    margin: 2,
    frameLabel: 'SCAN ME',
  },
  {
    id: 'emerald-retail',
    name: 'Emerald Retail',
    category: 'marketing',
    description: 'High-contrast forest green suited for checkout counters and menus.',
    foreground: '#064e3b',
    background: '#ffffff',
    errorCorrectionLevel: 'Q',
    margin: 3,
    frameLabel: 'VIEW MENU',
  },
  {
    id: 'crimson-promo',
    name: 'Crimson Promo',
    category: 'marketing',
    description: 'Bold burgundy accent for event posters and discount stickers.',
    foreground: '#881337',
    background: '#fff1f2',
    errorCorrectionLevel: 'H',
    margin: 2,
    frameLabel: 'CLAIM OFFER',
  },
  {
    id: 'slate-vcard',
    name: 'Executive Slate',
    category: 'business',
    description: 'Refined charcoal tone designed for digital business cards.',
    foreground: '#1e293b',
    background: '#f8fafc',
    errorCorrectionLevel: 'H',
    margin: 2,
    frameLabel: 'SAVE CONTACT',
  },
  {
    id: 'whatsapp-connect',
    name: 'WhatsApp Connect',
    category: 'social',
    description: 'Recognizable dark-teal contrast for instant chat stickers.',
    foreground: '#075e54',
    background: '#ffffff',
    errorCorrectionLevel: 'Q',
    margin: 2,
    frameLabel: 'CHAT ON WHATSAPP',
  },
];
