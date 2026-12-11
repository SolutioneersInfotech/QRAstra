export const RESERVED_SLUGS = new Set([
  'api',
  'admin',
  'auth',
  'login',
  'logout',
  'signup',
  'register',
  'oauth',
  'oidc',
  'callback',
  'dashboard',
  'pricing',
  'report-abuse',
  'abuse',
  'privacy',
  'terms',
  'legal',
  'security',
  'status',
  'health',
  'ready',
  'metrics',
  'static',
  'assets',
  'public',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'manifest.json',
  'u',
  'q',
  'r',
  's',
  'qr',
  'link',
  'links',
  'url-shortener',
  'dynamic-qr-code-generator',
  'bulk-qr-code-generator',
  'qr-code-analytics',
  'qr-code-templates',
  'whatsapp-link-generator',
  'utm-builder',
  'url-encoder-decoder',
  'qr-code-sticker-generator',
  'qr-code-for-business-card',
  'barcode',
  'barcode-generator',
  'scanner',
  'qr-scanner',
  'support',
  'help',
  'docs',
  'about',
  'contact',
  'well-known',
  '.well-known',
]);

const CUSTOM_ALIAS_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{2,46}[a-zA-Z0-9]$/;

export interface SlugValidationResult {
  valid: boolean;
  normalized?: string;
  error?: string;
}

export function validateCustomAlias(rawAlias: string): SlugValidationResult {
  const trimmed = rawAlias.trim();
  if (!trimmed) {
    return { valid: false, error: 'Custom alias cannot be empty.' };
  }
  if (trimmed.length < 4 || trimmed.length > 48) {
    return { valid: false, error: 'Custom alias must be between 4 and 48 characters.' };
  }
  if (!CUSTOM_ALIAS_RE.test(trimmed)) {
    return {
      valid: false,
      error: 'Custom alias may only contain letters, numbers, hyphens, and underscores, and must start and end with a letter or number.',
    };
  }
  if (trimmed.includes('--') || trimmed.includes('__')) {
    return { valid: false, error: 'Custom alias cannot contain consecutive hyphens or underscores.' };
  }
  const lower = trimmed.toLowerCase();
  if (RESERVED_SLUGS.has(lower)) {
    return { valid: false, error: `The alias "${trimmed}" is reserved.` };
  }
  return { valid: true, normalized: lower };
}

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.trim().toLowerCase());
}
