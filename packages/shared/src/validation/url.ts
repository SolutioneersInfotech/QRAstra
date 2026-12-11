export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
}

const MAX_URL_LENGTH = 2048;

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'broadcasthost',
  'metadata.google.internal',
  'metadata.goog',
  '169.254.169.254',
  '100.100.100.200',
]);

const BLOCKED_HOSTNAME_SUFFIXES = [
  '.local',
  '.internal',
  '.localhost',
  '.localdomain',
  '.arpa',
  '.home',
  '.corp',
  '.lan',
];

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  const [a, b] = parts as [number, number, number, number];
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && parts[2] === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
  if (a === 198 && b === 51 && parts[2] === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (a === 203 && b === 0 && parts[2] === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isSuspiciousNumericIpHost(hostname: string): boolean {
  // Reject bare integer (e.g., 2130706433), hex (0x7f000001), or octal (0177.0.0.1) IP forms
  if (/^\d+$/.test(hostname)) return true;
  if (/^0x[0-9a-f]+$/i.test(hostname)) return true;
  const parts = hostname.split('.');
  if (parts.length >= 2 && parts.length <= 4 && parts.every((p) => /^(0x[0-9a-f]+|0[0-7]+|\d+)$/i.test(p))) {
    // Standard dotted decimal is checked by isPrivateOrReservedIpv4; non-standard radix/shorthand is blocked
    if (parts.length !== 4 || parts.some((p) => (p.length > 1 && p.startsWith('0')) || p.toLowerCase().startsWith('0x'))) {
      return true;
    }
  }
  return false;
}

function isPrivateOrReservedIpv6(hostname: string): boolean {
  const raw = hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : hostname;
  if (!raw.includes(':')) return false;
  const lower = raw.toLowerCase().split('%')[0] ?? raw.toLowerCase();

  if (lower === '::' || lower === '::1') return true;
  if (lower.startsWith('fe80:') || lower.startsWith('fe90:') || lower.startsWith('fea0:') || lower.startsWith('feb0:')) {
    return true; // Link-local fe80::/10
  }
  if (lower.startsWith('fc') || lower.startsWith('fd')) {
    return true; // Unique local fc00::/7
  }
  if (lower.startsWith('ff')) {
    return true; // Multicast
  }
  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (lower.startsWith('::ffff:')) {
    const rest = lower.slice('::ffff:'.length);
    if (isPrivateOrReservedIpv4(rest)) return true;
    // Hex form e.g. 7f00:0001
    const hexMatch = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(rest);
    if (hexMatch) {
      const hi = Number.parseInt(hexMatch[1]!, 16);
      const lo = Number.parseInt(hexMatch[2]!, 16);
      const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      if (isPrivateOrReservedIpv4(ipv4)) return true;
    }
  }
  return false;
}

export interface ValidateDestinationOptions {
  /** Disallowed redirect hosts (e.g. QRAstra's own redirect domain) to prevent redirect loops. */
  disallowedHosts?: string[];
}

export function validateDestinationUrl(
  rawUrl: string,
  options: ValidateDestinationOptions = {},
): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Destination URL is required.' };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return { valid: false, error: `Destination URL must not exceed ${MAX_URL_LENGTH} characters.` };
  }
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    return { valid: false, error: 'Destination URL contains invalid control characters.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Destination URL is not a valid URL.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { valid: false, error: 'Only http:// and https:// URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, error: 'URLs containing embedded credentials are not permitted.' };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!hostname) {
    return { valid: false, error: 'Destination URL must include a valid hostname.' };
  }

  if (BLOCKED_HOSTNAMES.has(hostname)) {
    return { valid: false, error: 'Local or internal hostnames are not permitted.' };
  }

  if (BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) {
    return { valid: false, error: 'Private network hostname suffixes are not permitted.' };
  }

  if (isSuspiciousNumericIpHost(hostname)) {
    return { valid: false, error: 'Obfuscated or non-standard IP hostnames are not permitted.' };
  }

  if (isPrivateOrReservedIpv4(hostname) || isPrivateOrReservedIpv6(hostname)) {
    return { valid: false, error: 'Private, loopback, or reserved IP addresses are not permitted.' };
  }

  if (!hostname.includes('.') && !hostname.includes(':')) {
    return { valid: false, error: 'Destination hostname must be a fully qualified domain name.' };
  }

  if (options.disallowedHosts?.some((h) => h.toLowerCase() === hostname)) {
    return { valid: false, error: 'Destination URL cannot point to the redirect service itself (redirect loop).' };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}
