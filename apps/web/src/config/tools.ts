import type { QrPayloadType } from '@qrastra/qr-engine';

export type ToolCategory = 'qr' | 'barcode' | 'scanner' | 'utilities';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  path: string;
  title: string;
  shortName: string;
  description: string;
  category: ToolCategory;
  initialQrType?: QrPayloadType;
  expandCustomization?: boolean;
  instructions: string[];
  faqs: ToolFaq[];
  relatedSlugs: string[];
  includeInSitemap: boolean;
}

export const TOOL_REGISTRY: ToolDefinition[] = [
  {
    slug: 'home',
    path: '/',
    title: 'Free QR Code Generator',
    shortName: 'QR Generator',
    description:
      'Create custom QR codes for URLs, Wi-Fi, UPI, WhatsApp, vCards, phone numbers, and events locally in your browser with SVG, PNG, JPG, and PDF exports.',
    category: 'qr',
    initialQrType: 'url',
    instructions: [
      'Choose a QR content type (URL, Wi-Fi, UPI, WhatsApp, vCard, Phone, Event, Email, SMS, Location, or Text).',
      'Enter your details and optionally customize colors, module shapes, center logo, and output resolution.',
      'Confirm the local scannability check passes, then download in SVG, PNG, JPG, or printable PDF.',
    ],
    faqs: [
      {
        question: 'Does QRAstra upload my QR data to a server?',
        answer: 'No. All QR generation, styling, logo embedding, and local decode verification happen directly inside your browser.',
      },
      {
        question: 'What is the quiet zone and why does QRAstra enforce 4 modules?',
        answer: 'The quiet zone is the blank border around a QR code. A minimum 4-module quiet zone is required by ISO/IEC 18004 so smartphone cameras can reliably detect the code.',
      },
    ],
    relatedSlugs: ['url-qr-code-generator', 'wifi-qr-code-generator', 'qr-code-generator-with-logo', 'qr-code-scanner'],
    includeInSitemap: true,
  },
  {
    slug: 'url-qr-code-generator',
    path: '/url-qr-code-generator',
    title: 'URL QR Code Generator',
    shortName: 'URL QR Code',
    description: 'Convert any website link into a scannable, high-resolution QR code with custom colors, center logo, and SVG/PNG/JPG/PDF export.',
    category: 'qr',
    initialQrType: 'url',
    instructions: [
      'Paste or type your website URL (https://...) into the URL field.',
      'Adjust foreground/background colors or select a resolution up to 4096 px.',
      'Download the verified QR code as vector SVG for print or PNG/JPG/PDF for digital use.',
    ],
    faqs: [
      {
        question: 'Which format should I use for printed flyers or posters?',
        answer: 'Download SVG or PDF for print because vector graphics scale to any physical size without pixelation.',
      },
      {
        question: 'Do URL QR codes created here expire?',
        answer: 'No. Static URL QR codes encode your destination directly inside the pattern and never expire.',
      },
    ],
    relatedSlugs: ['qr-code-generator-with-logo', 'utm-builder', 'qr-code-sticker-generator', 'bulk-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'wifi-qr-code-generator',
    path: '/wifi-qr-code-generator',
    title: 'Wi-Fi QR Code Generator',
    shortName: 'Wi-Fi QR Code',
    description: 'Generate a scannable Wi-Fi QR code so guests can join your WPA/WPA2, WEP, or open network without typing the password.',
    category: 'qr',
    initialQrType: 'wifi',
    instructions: [
      'Enter your exact Wi-Fi network name (SSID) and select the security protocol (WPA/WPA2, WEP, or None).',
      'Type the network password and check Hidden Network if your router does not broadcast the SSID.',
      'Print or display the QR code so iOS and Android cameras can connect with one tap.',
    ],
    faqs: [
      {
        question: 'Is my Wi-Fi password sent over the internet?',
        answer: 'Never. The WIFI:T:...;S:...;P:...;; string is encoded entirely inside your browser.',
      },
      {
        question: 'Does this work on both iPhone and Android?',
        answer: 'Yes. Modern iOS Camera and Android Camera apps natively recognize standard Wi-Fi QR codes.',
      },
    ],
    relatedSlugs: ['qr-code-sticker-generator', 'qr-code-templates', 'qr-code-scanner', 'url-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'upi-qr-code-generator',
    path: '/upi-qr-code-generator',
    title: 'UPI QR Code Generator',
    shortName: 'UPI Payment QR',
    description: 'Create standard India UPI payment QR codes (upi://pay) with VPA, payee name, optional fixed amount, and transaction note.',
    category: 'qr',
    initialQrType: 'upi',
    instructions: [
      'Enter your UPI ID (Virtual Payment Address such as name@bank) and payee display name.',
      'Optionally set a fixed INR amount and payment note.',
      'Download the high-contrast QR code or print it as a counter sticker.',
    ],
    faqs: [
      {
        question: 'Which UPI apps can scan this QR code?',
        answer: 'Any BHIM-UPI compliant app including Google Pay, PhonePe, Paytm, BHIM, and banking apps.',
      },
      {
        question: 'Can I leave the amount blank?',
        answer: 'Yes. Leaving the amount blank lets the payer enter any amount at checkout.',
      },
    ],
    relatedSlugs: ['qr-code-sticker-generator', 'whatsapp-qr-code-generator', 'qr-code-generator-with-logo', 'qr-code-scanner'],
    includeInSitemap: true,
  },
  {
    slug: 'whatsapp-qr-code-generator',
    path: '/whatsapp-qr-code-generator',
    title: 'WhatsApp QR Code Generator',
    shortName: 'WhatsApp QR',
    description: 'Generate a WhatsApp click-to-chat QR code with your international phone number and optional pre-filled greeting.',
    category: 'qr',
    initialQrType: 'whatsapp',
    instructions: [
      'Enter your phone number including country code (digits only, e.g. 919876543210).',
      'Add an optional pre-filled message that opens in the customer’s WhatsApp chat box.',
      'Download the QR code for packaging, store windows, or business cards.',
    ],
    faqs: [
      {
        question: 'Should I include the + sign or spaces in the phone number?',
        answer: 'The generator automatically strips spaces and symbols to build a valid https://wa.me/ link.',
      },
    ],
    relatedSlugs: ['whatsapp-link-generator', 'phone-qr-code-generator', 'vcard-qr-code-generator', 'qr-code-templates'],
    includeInSitemap: true,
  },
  {
    slug: 'text-qr-code-generator',
    path: '/text-qr-code-generator',
    title: 'Text QR Code Generator',
    shortName: 'Text QR Code',
    description: 'Encode plain text, serial numbers, coupon codes, or instructions into a static QR code up to 2,953 bytes.',
    category: 'qr',
    initialQrType: 'text',
    instructions: [
      'Type or paste your plain text content into the editor.',
      'Select an error correction level (M or Q recommended for printed labels).',
      'Export the verified QR code as SVG, PNG, JPG, or PDF.',
    ],
    faqs: [
      {
        question: 'How much text fits inside a single QR code?',
        answer: 'Up to 2,953 UTF-8 bytes at Error Correction Level L, or 1,273 bytes at Level H.',
      },
    ],
    relatedSlugs: ['bulk-qr-code-generator', 'barcode-generator', 'qr-code-scanner', 'url-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'vcard-qr-code-generator',
    path: '/vcard-qr-code-generator',
    title: 'vCard QR Code Generator',
    shortName: 'vCard Contact QR',
    description: 'Create a standard vCard 3.0 digital business card QR code with name, organization, phone, email, and website.',
    category: 'qr',
    initialQrType: 'vcard',
    instructions: [
      'Fill in your first name, last name, company, job title, phone, email, and website.',
      'Review the live QR preview and confirm local scannability.',
      'Download the QR code for your business card or export a .vcf contact file.',
    ],
    faqs: [
      {
        question: 'Why use Error Correction Q or H for business card QR codes?',
        answer: 'Higher error correction keeps compact business card QR codes scannable even after minor scuffs or creases.',
      },
    ],
    relatedSlugs: ['qr-code-for-business-card', 'phone-qr-code-generator', 'email-qr-code-generator', 'qr-code-generator-with-logo'],
    includeInSitemap: true,
  },
  {
    slug: 'email-qr-code-generator',
    path: '/email-qr-code-generator',
    title: 'Email QR Code Generator',
    shortName: 'Email QR Code',
    description: 'Generate a mailto: QR code with recipient address, pre-filled subject line, and body text.',
    category: 'qr',
    initialQrType: 'email',
    instructions: [
      'Enter the recipient email address.',
      'Add an optional subject line and body template.',
      'Download the QR code for support desks, brochures, or event signage.',
    ],
    faqs: [
      {
        question: 'What happens when someone scans an Email QR code?',
        answer: 'Their device prompts to open their default mail app with the recipient, subject, and message pre-populated.',
      },
    ],
    relatedSlugs: ['sms-qr-code-generator', 'vcard-qr-code-generator', 'phone-qr-code-generator', 'url-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'sms-qr-code-generator',
    path: '/sms-qr-code-generator',
    title: 'SMS QR Code Generator',
    shortName: 'SMS QR Code',
    description: 'Create an smsto: QR code that opens the user’s messaging app with a pre-filled phone number and text message.',
    category: 'qr',
    initialQrType: 'sms',
    instructions: [
      'Enter the destination phone number with country code.',
      'Type the pre-filled SMS keyword or message.',
      'Download the QR code for offline opt-ins, support, or feedback.',
    ],
    faqs: [
      {
        question: 'Does scanning an SMS QR code send the message automatically?',
        answer: 'No. The user’s messaging app opens with the draft ready so they can review and tap Send.',
      },
    ],
    relatedSlugs: ['whatsapp-qr-code-generator', 'phone-qr-code-generator', 'email-qr-code-generator', 'qr-code-sticker-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'location-qr-code-generator',
    path: '/location-qr-code-generator',
    title: 'Location QR Code Generator',
    shortName: 'Location QR Code',
    description: 'Generate a GPS coordinate or Google Maps QR code for store directions, venues, and trailheads.',
    category: 'qr',
    initialQrType: 'location',
    instructions: [
      'Enter latitude (-90 to 90) and longitude (-180 to 180) coordinates.',
      'Choose Google Maps link mode or standard geo: URI mode.',
      'Download the QR code for invitations, flyers, or delivery instructions.',
    ],
    faqs: [
      {
        question: 'Should I choose Maps URL or geo: URI?',
        answer: 'Google Maps URLs open reliably across all mobile browsers and map apps; geo: URIs open native map apps on Android.',
      },
    ],
    relatedSlugs: ['event-qr-code-generator', 'url-qr-code-generator', 'qr-code-sticker-generator', 'qr-code-templates'],
    includeInSitemap: true,
  },
  {
    slug: 'phone-qr-code-generator',
    path: '/phone-qr-code-generator',
    title: 'Phone Call QR Code Generator',
    shortName: 'Phone QR Code',
    description: 'Create a tel: QR code that lets customers dial your support, booking, or emergency phone number in one scan.',
    category: 'qr',
    initialQrType: 'phone',
    instructions: [
      'Enter your phone number with international country code (e.g. +919876543210).',
      'Verify the live QR code preview.',
      'Download SVG or high-DPI PNG for posters, vehicle wraps, or receipts.',
    ],
    faqs: [
      {
        question: 'Why include the international + country code?',
        answer: 'Including the + prefix ensures callers from any region or roaming SIM dial the exact number.',
      },
    ],
    relatedSlugs: ['whatsapp-qr-code-generator', 'sms-qr-code-generator', 'vcard-qr-code-generator', 'qr-code-sticker-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'event-qr-code-generator',
    path: '/event-qr-code-generator',
    title: 'Calendar Event QR Code Generator',
    shortName: 'Event QR Code',
    description: 'Generate an iCalendar (VEVENT) QR code so attendees can save event title, date, time, and location to their calendar.',
    category: 'qr',
    initialQrType: 'event',
    instructions: [
      'Enter the event title, start date/time, and optional end date/time.',
      'Add a venue location and brief description.',
      'Print the QR code on conference badges, posters, or wedding invitations.',
    ],
    faqs: [
      {
        question: 'Which calendar apps support VEVENT QR codes?',
        answer: 'Apple Calendar, Google Calendar, and Outlook support standard iCalendar VEVENT payloads.',
      },
    ],
    relatedSlugs: ['location-qr-code-generator', 'url-qr-code-generator', 'qr-code-templates', 'qr-code-sticker-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'qr-code-generator-with-logo',
    path: '/qr-code-generator-with-logo',
    title: 'QR Code Generator with Logo',
    shortName: 'QR with Logo',
    description: 'Embed your brand logo into the center of a customized QR code with automatic error-correction boosting and local decode verification.',
    category: 'qr',
    initialQrType: 'url',
    expandCustomization: true,
    instructions: [
      'Enter your QR payload (URL, Wi-Fi, vCard, or text).',
      'Upload a PNG, JPG, or WebP logo — QRAstra automatically bumps error correction and excavates center modules safely.',
      'Verify the automatic local decode check reports Scannable before downloading.',
    ],
    faqs: [
      {
        question: 'Why does QRAstra cap logo size at 24%?',
        answer: 'Covering more than ~24% of the QR grid risks exceeding error-correction recovery capacity and breaking camera scans.',
      },
      {
        question: 'Are SVG logos allowed?',
        answer: 'For security, only raster PNG, JPG, and WebP logos are embedded so exported SVGs never contain external scripts.',
      },
    ],
    relatedSlugs: ['qr-code-templates', 'url-qr-code-generator', 'vcard-qr-code-generator', 'qr-code-scanner'],
    includeInSitemap: true,
  },
  {
    slug: 'qr-code-scanner',
    path: '/qr-code-scanner',
    title: 'QR Code Scanner (Camera & Image)',
    shortName: 'QR Scanner',
    description: 'Scan QR codes using your device camera or upload a PNG, JPG, or WebP image — processed 100% locally in your browser.',
    category: 'scanner',
    instructions: [
      'Click Start Camera and grant browser camera permission, or choose an image file from your device.',
      'Point your camera at a QR code; decoding happens continuously on-device.',
      'Copy the decoded result or stop the camera to immediately release the hardware track.',
    ],
    faqs: [
      {
        question: 'Are camera frames or uploaded images sent to a server?',
        answer: 'No. Decoding runs locally in your browser using JavaScript canvas pixel processing.',
      },
    ],
    relatedSlugs: ['barcode-scanner', 'home', 'barcode-generator', 'url-encoder-decoder'],
    includeInSitemap: true,
  },
  {
    slug: 'scanner',
    path: '/scanner',
    title: 'Local QR & Barcode Scanner',
    shortName: 'Scanner',
    description: 'Scan QR codes and 1D barcodes from camera or image files directly in your browser.',
    category: 'scanner',
    instructions: [
      'Start your camera or upload an image file (up to 10 MB).',
      'View the decoded payload and format immediately.',
    ],
    faqs: [
      {
        question: 'Which formats are supported?',
        answer: 'QR Code, EAN-13, EAN-8, UPC-A, CODE 128, CODE 39, ITF, and Codabar.',
      },
    ],
    relatedSlugs: ['qr-code-scanner', 'barcode-scanner', 'home', 'barcode-generator'],
    includeInSitemap: false, // Canonicalized / deduplicated in favor of /qr-code-scanner
  },
  {
    slug: 'barcode-generator',
    path: '/barcode-generator',
    title: 'Online Barcode Generator (EAN-13, CODE 128, UPC)',
    shortName: 'Barcode Generator',
    description: 'Generate retail, inventory, and shipping barcodes (CODE 128, EAN-13, EAN-8, UPC-A, CODE 39, ITF-14) locally with SVG and PNG export.',
    category: 'barcode',
    instructions: [
      'Select your barcode symbology (CODE 128, EAN-13, UPC-A, etc.).',
      'Enter the numeric or alphanumeric value; checksum digits are validated automatically.',
      'Download the crisp barcode as vector SVG or high-DPI PNG.',
    ],
    faqs: [
      {
        question: 'Does the EAN-13 generator calculate the check digit?',
        answer: 'Yes. Enter 12 digits to auto-calculate the 13th checksum digit, or enter 13 digits to validate an existing checksum.',
      },
    ],
    relatedSlugs: ['barcode-scanner', 'bulk-qr-code-generator', 'qr-code-scanner', 'home'],
    includeInSitemap: true,
  },
  {
    slug: 'barcode',
    path: '/barcode',
    title: '1D Barcode Generator',
    shortName: 'Barcode',
    description: 'Generate CODE 128, EAN-13, EAN-8, UPC-A, CODE 39, and ITF-14 barcodes locally in your browser.',
    category: 'barcode',
    instructions: ['Choose a barcode format, enter your code, and download SVG or PNG.'],
    faqs: [],
    relatedSlugs: ['barcode-generator', 'barcode-scanner', 'home'],
    includeInSitemap: false, // Deduplicated in favor of /barcode-generator
  },
  {
    slug: 'barcode-scanner',
    path: '/barcode-scanner',
    title: 'Online Barcode Scanner (EAN, UPC, CODE 128)',
    shortName: 'Barcode Scanner',
    description: 'Decode 1D retail and logistics barcodes (EAN-13, UPC-A, CODE 128, CODE 39, ITF) and QR codes across Chrome, Firefox, and Safari.',
    category: 'scanner',
    instructions: [
      'Upload a clear photo of a product barcode or start your device camera.',
      'Cross-browser ZXing decoding extracts the barcode value and symbology on-device.',
    ],
    faqs: [
      {
        question: 'Does this work on browsers without native BarcodeDetector (like Firefox)?',
        answer: 'Yes. QRAstra bundles a cross-browser ZXing decoder so barcode scanning works without relying exclusively on native BarcodeDetector.',
      },
    ],
    relatedSlugs: ['barcode-generator', 'qr-code-scanner', 'home', 'bulk-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'bulk-qr-code-generator',
    path: '/bulk-qr-code-generator',
    title: 'Bulk QR Code Generator (CSV to ZIP)',
    shortName: 'Bulk CSV QR',
    description: 'Generate up to 500 static SVG QR codes from CSV or TSV data with 4-module quiet zones and download them in a single ZIP archive.',
    category: 'utilities',
    instructions: [
      'Paste CSV/TSV rows or upload a .csv file (up to 1 MB / 500 rows).',
      'Preview the detected rows and click Download ZIP.',
      'Extract your numbered SVG QR codes alongside a formula-safe manifest.csv.',
    ],
    faqs: [
      {
        question: 'Is spreadsheet formula injection prevented in manifest.csv?',
        answer: 'Yes. Cells starting with =, +, -, @, tab, or CR are neutralized following OWASP CSV injection guidance.',
      },
    ],
    relatedSlugs: ['qr-code-sticker-generator', 'url-qr-code-generator', 'barcode-generator', 'qr-code-templates'],
    includeInSitemap: true,
  },
  {
    slug: 'qr-code-templates',
    path: '/qr-code-templates',
    title: 'QR Code Design Templates',
    shortName: 'QR Templates',
    description: 'Choose from curated, high-contrast QR code templates for business cards, menus, retail packaging, and WhatsApp.',
    category: 'qr',
    instructions: [
      'Enter your target URL or text.',
      'Select a contrast-verified design template.',
      'Download SVG or PNG directly in your browser.',
    ],
    faqs: [
      {
        question: 'Are all templates tested for camera contrast?',
        answer: 'Yes. Every preset maintains high foreground-to-background luminance contrast and a 4-module quiet zone.',
      },
    ],
    relatedSlugs: ['qr-code-generator-with-logo', 'qr-code-sticker-generator', 'home', 'vcard-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'qr-code-sticker-generator',
    path: '/qr-code-sticker-generator',
    title: 'QR Code Sticker Sheet Generator',
    shortName: 'Sticker Sheets',
    description: 'Build printable A4 QR code sticker sheets with cut guides, custom labels, and 4-module quiet zones.',
    category: 'utilities',
    instructions: [
      'Enter the QR payload and optional sticker label text.',
      'Set the grid columns and rows for your sticker paper.',
      'Download the A4 vector SVG sheet and print at 100% scale.',
    ],
    faqs: [
      {
        question: 'Do sticker cells include a proper quiet zone?',
        answer: 'Yes. Every sticker cell enforces a minimum 4-module quiet zone around the QR matrix.',
      },
    ],
    relatedSlugs: ['bulk-qr-code-generator', 'wifi-qr-code-generator', 'upi-qr-code-generator', 'qr-code-templates'],
    includeInSitemap: true,
  },
  {
    slug: 'qr-code-for-business-card',
    path: '/qr-code-for-business-card',
    title: 'QR Code for Business Card (vCard & .vcf)',
    shortName: 'Business Card QR',
    description: 'Generate a digital vCard 3.0 business card QR code and downloadable .vcf contact file in your browser.',
    category: 'qr',
    instructions: [
      'Enter your contact details (name, company, title, phone, email, website).',
      'Download the SVG QR code for your printed card or export the .vcf file.',
    ],
    faqs: [
      {
        question: 'What is the difference between this and the vCard QR page?',
        answer: 'Both generate standard vCard 3.0 QR codes; this tool also lets you download a standalone .vcf contact file.',
      },
    ],
    relatedSlugs: ['vcard-qr-code-generator', 'qr-code-generator-with-logo', 'whatsapp-qr-code-generator', 'qr-code-templates'],
    includeInSitemap: true,
  },
  {
    slug: 'whatsapp-link-generator',
    path: '/whatsapp-link-generator',
    title: 'WhatsApp Click-to-Chat Link Generator',
    shortName: 'WhatsApp Link',
    description: 'Build a wa.me click-to-chat URL with a pre-filled message and matching QR code locally in your browser.',
    category: 'utilities',
    instructions: [
      'Enter your phone number with country code and optional welcome message.',
      'Copy the generated wa.me link or download the accompanying QR code.',
    ],
    faqs: [
      {
        question: 'Can I use this link in Instagram bios or email signatures?',
        answer: 'Yes. Copy the generated wa.me URL and paste it anywhere you want visitors to start a WhatsApp chat.',
      },
    ],
    relatedSlugs: ['whatsapp-qr-code-generator', 'utm-builder', 'phone-qr-code-generator', 'home'],
    includeInSitemap: true,
  },
  {
    slug: 'utm-builder',
    path: '/utm-builder',
    title: 'UTM Campaign URL & QR Builder',
    shortName: 'UTM Builder',
    description: 'Tag marketing URLs with utm_source, utm_medium, and utm_campaign parameters and generate campaign QR codes locally.',
    category: 'utilities',
    instructions: [
      'Enter your destination URL and standard UTM campaign parameters.',
      'Copy the tagged URL or download its matching QR code for print attribution.',
    ],
    faqs: [
      {
        question: 'Why pair UTM parameters with static QR codes?',
        answer: 'You can track print flyer or packaging scans in your existing analytics platform without needing a redirect server.',
      },
    ],
    relatedSlugs: ['url-qr-code-generator', 'url-encoder-decoder', 'qr-code-sticker-generator', 'bulk-qr-code-generator'],
    includeInSitemap: true,
  },
  {
    slug: 'url-encoder-decoder',
    path: '/url-encoder-decoder',
    title: 'URL Encoder & Decoder',
    shortName: 'URL Codec',
    description: 'Percent-encode or decode URLs and query parameters using encodeURIComponent or encodeURI locally in your browser.',
    category: 'utilities',
    instructions: [
      'Select Encode or Decode and choose component or full-URI mode.',
      'Paste your text or URL to see the instant result.',
    ],
    faqs: [
      {
        question: 'When should I use encodeURIComponent vs encodeURI?',
        answer: 'Use encodeURIComponent for query parameter values (encodes ?, &, =); use encodeURI for complete URLs.',
      },
    ],
    relatedSlugs: ['utm-builder', 'url-qr-code-generator', 'text-qr-code-generator', 'home'],
    includeInSitemap: true,
  },
];

export function getToolBySlug(slug: string): ToolDefinition {
  const found = TOOL_REGISTRY.find((t) => t.slug === slug);
  if (!found) {
    throw new Error(`Unknown tool slug: ${slug}`);
  }
  return found;
}

export function getRelatedTools(slug: string): ToolDefinition[] {
  const tool = getToolBySlug(slug);
  return tool.relatedSlugs
    .map((s) => TOOL_REGISTRY.find((t) => t.slug === s))
    .filter((t): t is ToolDefinition => Boolean(t));
}
