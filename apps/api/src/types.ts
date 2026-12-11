import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from '@qrastra/db';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppDatabase = BaseSQLiteDatabase<any, any, typeof schema>;

export interface VerifiedUser {
  sub: string;
  email?: string;
  isAdmin: boolean;
  roles: string[];
}

export interface TurnstileVerifier {
  verify(token: string | undefined, remoteIp?: string): Promise<{ ok: boolean; status: 200 | 400 | 503; error?: string }>;
}

export interface UrlSafetyScreener {
  checkUrl(url: string): Promise<{ status: 'safe' | 'unsafe' | 'unknown'; threats?: string[]; error?: string }>;
}

export interface AuthVerifier {
  verifyBearer(authHeader: string | undefined): Promise<VerifiedUser>;
}

export interface RateLimiter {
  consume(key: string, limit: number, windowSeconds: number): Promise<{ allowed: boolean; remaining: number }>;
}

export interface ApiEnv {
  DB: D1Database;
  AUTH_ISSUER?: string;
  AUTH_AUDIENCE?: string;
  AUTH_JWKS_URI?: string;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_REQUIRED?: string;
  WEBRISK_API_KEY?: string;
  WEBRISK_REQUIRED?: string;
  REDIRECT_BASE_URL?: string;
  ALLOWED_ORIGINS?: string;
  FEATURE_GATE_A_STATIC?: string;
  FEATURE_GATE_B_SMART_LINKS?: string;
  FEATURE_GATE_C_PUBLIC_REDIRECTS?: string;
}

export interface ApiDependencies {
  getDb: (env: ApiEnv) => AppDatabase;
  authVerifier?: (env: ApiEnv) => AuthVerifier;
  turnstileVerifier?: (env: ApiEnv) => TurnstileVerifier;
  urlSafetyScreener?: (env: ApiEnv) => UrlSafetyScreener;
  rateLimiter?: RateLimiter;
}
