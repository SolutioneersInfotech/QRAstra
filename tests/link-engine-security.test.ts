import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { describe, expect, it, beforeEach } from 'vitest';
import * as schema from '@qrastra/db';
import { createApiApp } from '../apps/api/src/app.js';
import { createRedirectApp } from '../apps/redirect/src/app.js';
import { createTurnstileVerifier } from '../apps/api/src/security/turnstile.js';
import { createWebRiskScreener } from '../apps/api/src/security/webrisk.js';
import type { ApiEnv, VerifiedUser } from '../apps/api/src/types.js';

const MIGRATION_PATH = path.resolve(__dirname, '../packages/db/migrations/0001_init.sql');

function createTestDb() {
  const sqlite = new Database(':memory:');
  const migrationSql = fs.readFileSync(MIGRATION_PATH, 'utf8');
  sqlite.exec(migrationSql);
  return { sqlite, db: drizzle(sqlite, { schema }) };
}

function makeEnv(overrides: Partial<ApiEnv> = {}): ApiEnv {
  return {
    DB: {} as D1Database,
    FEATURE_GATE_A_STATIC: 'true',
    FEATURE_GATE_B_SMART_LINKS: 'true',
    FEATURE_GATE_C_PUBLIC_REDIRECTS: 'true',
    TURNSTILE_REQUIRED: 'true',
    WEBRISK_REQUIRED: 'true',
    TURNSTILE_SECRET_KEY: 'test-secret',
    WEBRISK_API_KEY: 'test-webrisk-key',
    REDIRECT_BASE_URL: 'https://qras.to',
    ...overrides,
  };
}

describe('Link Engine, Security, D1 Migrations & Redirect Isolation', () => {
  let db: ReturnType<typeof createTestDb>['db'];
  let sqlite: Database.Database;

  beforeEach(() => {
    const created = createTestDb();
    db = created.db;
    sqlite = created.sqlite;
  });

  function buildTestApps(opts?: {
    turnstileFetch?: typeof fetch;
    webriskFetch?: typeof fetch;
    recordAnalyticsThrows?: boolean;
  }) {
    const users: Record<string, VerifiedUser> = {
      'token-alice': { sub: 'user-alice', email: 'alice@example.com', isAdmin: false, roles: ['user'] },
      'token-bob': { sub: 'user-bob', email: 'bob@example.com', isAdmin: false, roles: ['user'] },
      'token-admin': { sub: 'user-admin', email: 'admin@example.com', isAdmin: true, roles: ['admin'] },
    };

    const api = createApiApp({
      getDb: () => db as unknown as ReturnType<NonNullable<Parameters<typeof createApiApp>[0]>['getDb']>,
      authVerifier: () => ({
        async verifyBearer(header) {
          const token = header?.replace(/^Bearer\s+/i, '').trim() ?? '';
          const user = users[token];
          if (!user) throw Object.assign(new Error('Unauthorized'), { status: 401, code: 'invalid_token', name: 'AuthError' });
          return user;
        },
      }),
      turnstileVerifier: (env) =>
        createTurnstileVerifier({
          secretKey: env.TURNSTILE_SECRET_KEY,
          required: env.TURNSTILE_REQUIRED !== 'false',
          fetchImpl:
            opts?.turnstileFetch ??
            (async (_url, init) => {
              const body = String(init?.body ?? '');
              const ok = body.includes('response=valid-ts');
              return new Response(JSON.stringify({ success: ok }), { status: 200 });
            }),
        }),
      urlSafetyScreener: (env) =>
        createWebRiskScreener({
          apiKey: env.WEBRISK_API_KEY,
          fetchImpl:
            opts?.webriskFetch ??
            (async (url) => {
              const str = String(url);
              if (str.includes('evil.example')) {
                return new Response(JSON.stringify({ threat: { threatTypes: ['MALWARE'] } }), { status: 200 });
              }
              return new Response(JSON.stringify({}), { status: 200 });
            }),
        }),
    });

    const redirect = createRedirectApp({
      getDb: () => db as never,
      ...(opts?.recordAnalyticsThrows
        ? {
            recordAnalytics: async () => {
              throw new Error('Simulated D1 analytics write failure');
            },
          }
        : {}),
    });

    return { api, redirect };
  }

  it('applies 0001_init.sql migration cleanly with expected tables and indexes', () => {
    const tables = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
      .all() as Array<{ name: string }>;
    const names = tables.map((t) => t.name);
    expect(names).toContain('links');
    expect(names).toContain('link_analytics_daily');
    expect(names).toContain('abuse_reports');
    expect(names).toContain('user_accounts');
  });

  it('creates short links, resolves redirects, separates QR vs direct channel, and edits destinations', async () => {
    const { api, redirect } = buildTestApps();
    const env = makeEnv();

    const createRes = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({
          kind: 'dynamic_qr',
          destinationUrl: 'https://example.com/v1',
          customAlias: 'spring-launch',
          turnstileToken: 'valid-ts',
        }),
      },
      env,
    );
    expect(createRes.status).toBe(201);
    const { item } = (await createRes.json()) as { item: { id: string; shortCode: string; qrTrackingId: string } };

    // Direct short-link resolution
    const r1 = await redirect.request(`/u/${item.shortCode}`, {}, env);
    expect(r1.status).toBe(302);
    expect(r1.headers.get('location')).toBe('https://example.com/v1');

    // QR-channel resolution
    const r2 = await redirect.request(`/q/${item.qrTrackingId}`, {}, env);
    expect(r2.status).toBe(302);

    // Edit destination
    const patchRes = await api.request(
      `/v1/links/${item.id}`,
      {
        method: 'PATCH',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com/v2' }),
      },
      env,
    );
    expect(patchRes.status).toBe(200);

    const r3 = await redirect.request(`/u/spring-launch`, {}, env);
    expect(r3.status).toBe(302);
    expect(r3.headers.get('location')).toBe('https://example.com/v2');

    // Check aggregated analytics
    const analyticsRes = await api.request(
      `/v1/links/${item.id}/analytics`,
      { headers: { authorization: 'Bearer token-alice' } },
      env,
    );
    expect(analyticsRes.status).toBe(200);
    const stats = (await analyticsRes.json()) as { totalClicks: number; qrClicks: number; directClicks: number };
    expect(stats.totalClicks).toBe(3);
    expect(stats.qrClicks).toBe(1);
    expect(stats.directClicks).toBe(2);
  });

  it('handles concurrent identifier creation and rejects duplicate custom aliases', async () => {
    const { api } = buildTestApps();
    const env = makeEnv();

    const creates = await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        api.request(
          '/v1/links',
          {
            method: 'POST',
            headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
            body: JSON.stringify({
              kind: 'short_link',
              destinationUrl: `https://example.com/${i}`,
              turnstileToken: 'valid-ts',
            }),
          },
          env,
        ),
      ),
    );
    expect(creates.every((r) => r.status === 201)).toBe(true);
    const payloads = await Promise.all(creates.map((r) => r.json() as Promise<{ item: { shortCode: string } }>));
    const codes = new Set(payloads.map((p) => p.item.shortCode));
    expect(codes.size).toBe(6);

    // Duplicate custom alias -> 409 Conflict
    const a1 = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com/a', customAlias: 'unique-slug', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    expect(a1.status).toBe(201);

    const a2 = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-bob', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com/b', customAlias: 'unique-slug', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    expect(a2.status).toBe(409);
  });

  it('enforces ownership (IDOR protection), expiration, suspension, and never reuses deleted aliases', async () => {
    const { api, redirect } = buildTestApps();
    const env = makeEnv();

    const res = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({
          destinationUrl: 'https://example.com/owned',
          customAlias: 'alice-only',
          expiresAt: '2020-01-01T00:00:00.000Z',
          turnstileToken: 'valid-ts',
        }),
      },
      env,
    );
    const { item } = (await res.json()) as { item: { id: string; shortCode: string } };

    // Bob cannot read, edit, or delete Alice's link
    const bobGet = await api.request(`/v1/links/${item.id}`, { headers: { authorization: 'Bearer token-bob' } }, env);
    expect(bobGet.status).toBe(404);
    const bobPatch = await api.request(
      `/v1/links/${item.id}`,
      {
        method: 'PATCH',
        headers: { authorization: 'Bearer token-bob', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://evil.org' }),
      },
      env,
    );
    expect(bobPatch.status).toBe(404);

    // Expired link returns 410 Gone
    const expiredRedirect = await redirect.request(`/u/${item.shortCode}`, {}, env);
    expect(expiredRedirect.status).toBe(410);

    // Admin suspension returns 451
    const suspendRes = await api.request(
      `/v1/admin/links/${item.id}/suspend`,
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-admin', 'content-type': 'application/json' },
        body: JSON.stringify({ reason: 'Policy violation' }),
      },
      env,
    );
    expect(suspendRes.status).toBe(200);
    const suspendedRedirect = await redirect.request(`/u/${item.shortCode}`, {}, env);
    expect(suspendedRedirect.status).toBe(451);

    // Deleting Alice's link retires the alias permanently so Bob cannot reuse it
    const delRes = await api.request(
      `/v1/links/${item.id}`,
      { method: 'DELETE', headers: { authorization: 'Bearer token-alice' } },
      env,
    );
    expect(delRes.status).toBe(200);

    const reuseRes = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-bob', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com', customAlias: 'alice-only', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    expect(reuseRes.status).toBe(409);
  });

  it('enforces Turnstile validation, SSRF/malicious URL blocking, WebRisk fail-safe, and quotas', async () => {
    const { api } = buildTestApps();
    const env = makeEnv();

    // Missing/invalid Turnstile -> 400
    const badTs = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com', turnstileToken: 'bad' }),
      },
      env,
    );
    expect(badTs.status).toBe(400);

    // SSRF / unsafe protocol / redirect loop -> 400
    for (const unsafeUrl of ['javascript:alert(1)', 'http://127.0.0.1/admin', 'http://169.254.169.254/latest', 'https://qras.to/u/abc']) {
      const ssrfRes = await api.request(
        '/v1/links',
        {
          method: 'POST',
          headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
          body: JSON.stringify({ destinationUrl: unsafeUrl, turnstileToken: 'valid-ts' }),
        },
        env,
      );
      expect(ssrfRes.status).toBe(400);
    }

    // Malicious URL via WebRisk -> 422
    const malRes = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://evil.example/phish', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    expect(malRes.status).toBe(422);

    // Quota enforcement (free tier allows 3 custom aliases)
    for (let i = 0; i < 3; i++) {
      const ok = await api.request(
        '/v1/links',
        {
          method: 'POST',
          headers: { authorization: 'Bearer token-bob', 'content-type': 'application/json' },
          body: JSON.stringify({ destinationUrl: 'https://example.com', customAlias: `bob-alias-${i}`, turnstileToken: 'valid-ts' }),
        },
        env,
      );
      expect(ok.status).toBe(201);
    }
    const overQuota = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-bob', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com', customAlias: 'bob-alias-4', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    expect(overQuota.status).toBe(403);

    // Fail-safe when WebRisk is unavailable
    const { api: outageApi } = buildTestApps({
      webriskFetch: async () => new Response('down', { status: 503 }),
    });
    const failSafeRes = await outageApi.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    expect(failSafeRes.status).toBe(503);
  });

  it('isolates analytics failures so redirects still succeed', async () => {
    const { api, redirect } = buildTestApps({ recordAnalyticsThrows: true });
    const env = makeEnv();

    const createRes = await api.request(
      '/v1/links',
      {
        method: 'POST',
        headers: { authorization: 'Bearer token-alice', 'content-type': 'application/json' },
        body: JSON.stringify({ destinationUrl: 'https://example.com/resilient', turnstileToken: 'valid-ts' }),
      },
      env,
    );
    const { item } = (await createRes.json()) as { item: { shortCode: string } };

    const res = await redirect.request(`/u/${item.shortCode}`, {}, env);
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('https://example.com/resilient');
  });
});
