import type { RateLimiter } from '../types.js';

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Sliding-window per-isolate rate limiter.
 * In production, pair with Cloudflare WAF Rate Limiting Rules at the edge.
 */
export function createMemoryRateLimiter(): RateLimiter {
  const buckets = new Map<string, Bucket>();

  return {
    async consume(key: string, limit: number, windowSeconds: number) {
      const now = Date.now();
      const windowMs = windowSeconds * 1000;
      const existing = buckets.get(key);

      if (!existing || existing.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true, remaining: Math.max(0, limit - 1) };
      }

      if (existing.count >= limit) {
        return { allowed: false, remaining: 0 };
      }

      existing.count += 1;
      return { allowed: true, remaining: Math.max(0, limit - existing.count) };
    },
  };
}
