import { isReservedSlug } from './validation/slug.js';

// Unambiguous URL-safe alphabet (omits 0, O, 1, l, I to avoid visual confusion on printed stickers)
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const ALPHABET_LEN = ALPHABET.length; // 57
const DEFAULT_LENGTH = 8; // 57^8 ≈ 1.11e14 combinations

/**
 * Generates a cryptographically random, unpredictable short identifier.
 * Uses rejection sampling to avoid modulo bias.
 */
export function generateShortCode(length = DEFAULT_LENGTH): string {
  const maxValidByte = Math.floor(256 / ALPHABET_LEN) * ALPHABET_LEN;
  let result = '';
  while (result.length < length) {
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < maxValidByte) {
        result += ALPHABET[byte % ALPHABET_LEN]!;
        if (result.length === length) break;
      }
    }
  }
  if (isReservedSlug(result)) {
    return generateShortCode(length);
  }
  return result;
}

/**
 * Generates a distinct tracking identifier for QR-channel vs direct short-link attribution.
 */
export function generateTrackingToken(length = 10): string {
  return generateShortCode(length);
}
