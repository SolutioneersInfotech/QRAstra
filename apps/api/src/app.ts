import { Hono, type MiddlewareHandler } from 'hono';
import { cors } from 'hono/cors';
import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { abuseReports, linkAnalyticsDaily, links, userAccounts, type LinkRow } from '@qrastra/db';
import {
  AbuseReportSchema,
  AdminSuspendSchema,
  CreateLinkSchema,
  UpdateLinkSchema,
  checkQuota,
  generateShortCode,
  generateTrackingToken,
  getPlanEntitlements,
  resolveFeatureFlags,
  validateCustomAlias,
  validateDestinationUrl,
  type LinkRecordDto,
  type PlanTier,
} from '@qrastra/shared';
import { AuthError, createSolutioneersAuthVerifier } from './security/auth.js';
import { createTurnstileVerifier } from './security/turnstile.js';
import { createWebRiskScreener } from './security/webrisk.js';
import { createMemoryRateLimiter } from './security/rate-limit.js';
import type { ApiDependencies, ApiEnv, AppDatabase, VerifiedUser } from './types.js';

function toLinkDto(row: LinkRow): LinkRecordDto {
  const nowIso = new Date().toISOString();
  const effectiveStatus =
    row.status === 'active' && row.expiresAt && row.expiresAt <= nowIso
      ? 'expired'
      : (row.status as LinkRecordDto['status']);

  return {
    id: row.id,
    shortCode: row.shortCode,
    qrTrackingId: row.qrTrackingId,
    customAlias: row.customAlias,
    kind: row.kind as LinkRecordDto['kind'],
    destinationUrl: row.destinationUrl,
    title: row.title,
    status: effectiveStatus,
    safetyStatus: row.safetyStatus as LinkRecordDto['safetyStatus'],
    expiresAt: row.expiresAt,
    totalClicks: row.totalClicks,
    qrClicks: row.qrClicks,
    directClicks: row.directClicks,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function getDisallowedRedirectHosts(env: ApiEnv): string[] {
  if (!env.REDIRECT_BASE_URL) return [];
  try {
    return [new URL(env.REDIRECT_BASE_URL).hostname];
  } catch {
    return [];
  }
}

function isUniqueConstraintError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('UNIQUE constraint failed') || msg.includes('SQLITE_CONSTRAINT_UNIQUE');
}

export function createApiApp(deps?: Partial<ApiDependencies>) {
  const app = new Hono<{ Bindings: ApiEnv; Variables: { user: VerifiedUser } }>();
  const defaultRateLimiter = deps?.rateLimiter ?? createMemoryRateLimiter();

  const getDb = (env: ApiEnv): AppDatabase => {
    if (deps?.getDb) return deps.getDb(env);
    return drizzle(env.DB);
  };

  app.use('*', async (c, next) => {
    const allowed = (c.env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const corsMiddleware = cors({
      origin: (origin) => {
        if (allowed.length === 0) return origin || '*';
        return allowed.includes(origin) ? origin : allowed[0]!;
      },
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    });
    return corsMiddleware(c, next);
  });

  app.onError((err, c) => {
    if (err instanceof AuthError) {
      return c.json({ error: err.code, message: err.message }, err.status);
    }
    console.error('[qrastra-api] Unhandled error:', err);
    return c.json({ error: 'internal_error', message: 'An unexpected error occurred.' }, 500);
  });

  app.get('/health', (c) => {
    const flags = resolveFeatureFlags(c.env as unknown as Record<string, string | undefined>);
    return c.json({
      status: 'ok',
      service: 'qrastra-api',
      gates: flags,
    });
  });

  // Public abuse report endpoint (Turnstile + rate limit protected)
  app.post('/v1/abuse-reports', async (c) => {
    const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for') ?? 'unknown';
    const rl = await defaultRateLimiter.consume(`abuse:${ip}`, 5, 300);
    if (!rl.allowed) {
      return c.json({ error: 'rate_limited', message: 'Too many abuse reports. Please wait and try again.' }, 429);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = AbuseReportSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'validation_error', issues: parsed.error.issues }, 400);
    }

    const turnstileRequired = c.env.TURNSTILE_REQUIRED !== 'false';
    const turnstile = deps?.turnstileVerifier
      ? deps.turnstileVerifier(c.env)
      : createTurnstileVerifier({ secretKey: c.env.TURNSTILE_SECRET_KEY, required: turnstileRequired });

    const tsCheck = await turnstile.verify(parsed.data.turnstileToken, ip);
    if (!tsCheck.ok) {
      return c.json({ error: 'turnstile_failed', message: tsCheck.error }, tsCheck.status);
    }

    const db = getDb(c.env);
    let matchedLinkId: string | null = null;
    const rawTarget = parsed.data.shortCodeOrUrl.trim();
    const candidateSlug = rawTarget.includes('/')
      ? rawTarget.split('/').filter(Boolean).pop()?.split('?')[0] ?? rawTarget
      : rawTarget;

    const matched = await db
      .select({ id: links.id })
      .from(links)
      .where(or(eq(links.shortCode, candidateSlug), eq(links.customAlias, candidateSlug.toLowerCase())))
      .limit(1);
    if (matched[0]) {
      matchedLinkId = matched[0].id;
    }

    const reportId = crypto.randomUUID();
    await db.insert(abuseReports).values({
      id: reportId,
      linkId: matchedLinkId,
      shortCodeOrUrl: rawTarget,
      reason: parsed.data.reason,
      details: parsed.data.details ?? null,
      reporterEmail: parsed.data.reporterEmail ?? null,
      status: 'open',
      createdAt: new Date().toISOString(),
    });

    return c.json({ id: reportId, status: 'open' }, 201);
  });

  // Authentication middleware for all /v1/links, /v1/entitlements, and /v1/admin/*
  const requireAuth: MiddlewareHandler<{ Bindings: ApiEnv; Variables: { user: VerifiedUser } }> = async (c, next) => {
    const verifier = deps?.authVerifier
      ? deps.authVerifier(c.env)
      : createSolutioneersAuthVerifier({
          issuer: c.env.AUTH_ISSUER,
          audience: c.env.AUTH_AUDIENCE,
          jwksUri: c.env.AUTH_JWKS_URI,
        });
    const user = await verifier.verifyBearer(c.req.header('authorization'));
    c.set('user', user);
    await next();
  };

  const requireGateB: MiddlewareHandler<{ Bindings: ApiEnv; Variables: { user: VerifiedUser } }> = async (c, next) => {
    const flags = resolveFeatureFlags(c.env as unknown as Record<string, string | undefined>);
    if (!flags.gateBSmartLinks) {
      return c.json(
        { error: 'feature_disabled', message: 'Smart links and dynamic QR API are currently gated behind Gate B.' },
        503,
      );
    }
    await next();
  };

  app.use('/v1/entitlements', requireAuth);
  app.use('/v1/links', requireGateB, requireAuth);
  app.use('/v1/links/*', requireGateB, requireAuth);
  app.use('/v1/admin/*', requireAuth);

  app.get('/v1/entitlements', async (c) => {
    const user = c.get('user');
    const db = getDb(c.env);

    const accountRows = await db.select().from(userAccounts).where(eq(userAccounts.userId, user.sub)).limit(1);
    const tier = ((accountRows[0]?.planTier as PlanTier | undefined) ?? 'free');
    const entitlements = getPlanEntitlements(tier);

    const activeLinks = await db
      .select({ kind: links.kind, customAlias: links.customAlias })
      .from(links)
      .where(and(eq(links.ownerId, user.sub), isNull(links.deletedAt)));

    const shortLinksCount = activeLinks.filter((l) => l.kind === 'short_link').length;
    const dynamicQrCount = activeLinks.filter((l) => l.kind === 'dynamic_qr').length;
    const customAliasCount = activeLinks.filter((l) => l.customAlias !== null).length;

    return c.json({
      entitlements,
      usage: {
        managedShortLinks: shortLinksCount,
        dynamicQrCodes: dynamicQrCount,
        customAliases: customAliasCount,
      },
    });
  });

  app.get('/v1/links', async (c) => {
    const user = c.get('user');
    const db = getDb(c.env);
    const rows = await db
      .select()
      .from(links)
      .where(and(eq(links.ownerId, user.sub), isNull(links.deletedAt)))
      .orderBy(desc(links.createdAt))
      .limit(100);

    return c.json({ items: rows.map(toLinkDto) });
  });

  app.post('/v1/links', async (c) => {
    const user = c.get('user');
    const rl = await defaultRateLimiter.consume(`create:${user.sub}`, 20, 60);
    if (!rl.allowed) {
      return c.json({ error: 'rate_limited', message: 'Rate limit exceeded for link creation.' }, 429);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = CreateLinkSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'validation_error', issues: parsed.error.issues }, 400);
    }

    const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for');
    const turnstileRequired = c.env.TURNSTILE_REQUIRED !== 'false';
    const turnstile = deps?.turnstileVerifier
      ? deps.turnstileVerifier(c.env)
      : createTurnstileVerifier({ secretKey: c.env.TURNSTILE_SECRET_KEY, required: turnstileRequired });

    const tsCheck = await turnstile.verify(parsed.data.turnstileToken, ip);
    if (!tsCheck.ok) {
      return c.json({ error: 'turnstile_failed', message: tsCheck.error }, tsCheck.status);
    }

    const db = getDb(c.env);
    const accountRows = await db.select().from(userAccounts).where(eq(userAccounts.userId, user.sub)).limit(1);
    if (accountRows[0]?.suspended === 1) {
      return c.json({ error: 'account_suspended', message: 'Your account is suspended from creating links.' }, 403);
    }

    // Destination URL validation (HTTP/HTTPS only, SSRF & redirect-loop protection)
    const urlCheck = validateDestinationUrl(parsed.data.destinationUrl, {
      disallowedHosts: getDisallowedRedirectHosts(c.env),
    });
    if (!urlCheck.valid || !urlCheck.normalizedUrl) {
      return c.json({ error: 'invalid_destination_url', message: urlCheck.error }, 400);
    }

    // Custom alias validation
    let normalizedAlias: string | null = null;
    if (parsed.data.customAlias !== undefined) {
      const aliasCheck = validateCustomAlias(parsed.data.customAlias);
      if (!aliasCheck.valid || !aliasCheck.normalized) {
        return c.json({ error: 'invalid_custom_alias', message: aliasCheck.error }, 400);
      }
      normalizedAlias = aliasCheck.normalized;
    }

    // Quota enforcement
    const tier = ((accountRows[0]?.planTier as PlanTier | undefined) ?? 'free');
    const entitlements = getPlanEntitlements(tier);
    const existingLinks = await db
      .select({ kind: links.kind, customAlias: links.customAlias })
      .from(links)
      .where(and(eq(links.ownerId, user.sub), isNull(links.deletedAt)));

    if (parsed.data.kind === 'short_link') {
      const q = checkQuota(existingLinks.filter((l) => l.kind === 'short_link').length, entitlements.managedShortLinks);
      if (!q.allowed) {
        return c.json({ error: 'quota_exceeded', message: `Short link quota (${q.limit}) reached.` }, 403);
      }
    } else {
      const q = checkQuota(existingLinks.filter((l) => l.kind === 'dynamic_qr').length, entitlements.dynamicQrCodes);
      if (!q.allowed) {
        return c.json({ error: 'quota_exceeded', message: `Dynamic QR quota (${q.limit}) reached.` }, 403);
      }
    }

    if (normalizedAlias) {
      const q = checkQuota(existingLinks.filter((l) => l.customAlias !== null).length, entitlements.customAliases);
      if (!q.allowed) {
        return c.json({ error: 'quota_exceeded', message: `Custom alias quota (${q.limit}) reached.` }, 403);
      }
    }

    // Malicious URL screening (fail-safe when required)
    const webRiskRequired = c.env.WEBRISK_REQUIRED !== 'false';
    const screener = deps?.urlSafetyScreener
      ? deps.urlSafetyScreener(c.env)
      : createWebRiskScreener({ apiKey: c.env.WEBRISK_API_KEY });

    const safetyResult = await screener.checkUrl(urlCheck.normalizedUrl);
    if (safetyResult.status === 'unsafe') {
      return c.json(
        { error: 'malicious_destination_url', message: 'Destination URL failed malicious URL screening.' },
        422,
      );
    }
    if (safetyResult.status === 'unknown' && webRiskRequired) {
      return c.json(
        { error: 'safety_service_unavailable', message: 'URL safety screening service is temporarily unavailable.' },
        503,
      );
    }

    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const MAX_RETRIES = 5;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const shortCode = generateShortCode();
      const qrTrackingId = generateTrackingToken();
      try {
        await db.insert(links).values({
          id,
          ownerId: user.sub,
          shortCode,
          qrTrackingId,
          customAlias: normalizedAlias,
          kind: parsed.data.kind,
          destinationUrl: urlCheck.normalizedUrl,
          title: parsed.data.title?.trim() || null,
          status: 'active',
          safetyStatus: safetyResult.status,
          safetyReason: null,
          expiresAt: parsed.data.expiresAt ?? null,
          deletedAt: null,
          totalClicks: 0,
          qrClicks: 0,
          directClicks: 0,
          createdAt: now,
          updatedAt: now,
        });

        const created = await db.select().from(links).where(eq(links.id, id)).limit(1);
        return c.json({ item: toLinkDto(created[0]!) }, 201);
      } catch (err) {
        if (!isUniqueConstraintError(err)) throw err;
        // If customAlias collided, fail immediately with 409 Conflict
        if (normalizedAlias) {
          const aliasTaken = await db
            .select({ id: links.id })
            .from(links)
            .where(eq(links.customAlias, normalizedAlias))
            .limit(1);
          if (aliasTaken.length > 0) {
            return c.json({ error: 'alias_taken', message: 'This custom alias is already taken or retired.' }, 409);
          }
        }
        // Otherwise shortCode/qrTrackingId collided concurrently; retry with fresh codes
      }
    }

    return c.json({ error: 'identifier_generation_failed', message: 'Could not allocate unique short identifier.' }, 503);
  });

  app.get('/v1/links/:id', async (c) => {
    const user = c.get('user');
    const db = getDb(c.env);
    const id = c.req.param('id');

    const rows = await db
      .select()
      .from(links)
      .where(and(eq(links.id, id), eq(links.ownerId, user.sub), isNull(links.deletedAt)))
      .limit(1);

    if (!rows[0]) {
      return c.json({ error: 'not_found', message: 'Link not found.' }, 404);
    }
    return c.json({ item: toLinkDto(rows[0]) });
  });

  app.patch('/v1/links/:id', async (c) => {
    const user = c.get('user');
    const db = getDb(c.env);
    const id = c.req.param('id');

    const rows = await db
      .select()
      .from(links)
      .where(and(eq(links.id, id), eq(links.ownerId, user.sub), isNull(links.deletedAt)))
      .limit(1);

    const existing = rows[0];
    if (!existing) {
      return c.json({ error: 'not_found', message: 'Link not found.' }, 404);
    }
    if (existing.status === 'suspended') {
      return c.json({ error: 'link_suspended', message: 'Suspended links cannot be modified by owners.' }, 403);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = UpdateLinkSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'validation_error', issues: parsed.error.issues }, 400);
    }

    let nextDestination = existing.destinationUrl;
    let nextSafetyStatus = existing.safetyStatus;

    if (parsed.data.destinationUrl !== undefined) {
      const urlCheck = validateDestinationUrl(parsed.data.destinationUrl, {
        disallowedHosts: getDisallowedRedirectHosts(c.env),
      });
      if (!urlCheck.valid || !urlCheck.normalizedUrl) {
        return c.json({ error: 'invalid_destination_url', message: urlCheck.error }, 400);
      }

      const webRiskRequired = c.env.WEBRISK_REQUIRED !== 'false';
      const screener = deps?.urlSafetyScreener
        ? deps.urlSafetyScreener(c.env)
        : createWebRiskScreener({ apiKey: c.env.WEBRISK_API_KEY });
      const safetyResult = await screener.checkUrl(urlCheck.normalizedUrl);

      if (safetyResult.status === 'unsafe') {
        return c.json({ error: 'malicious_destination_url', message: 'Destination URL failed safety screening.' }, 422);
      }
      if (safetyResult.status === 'unknown' && webRiskRequired) {
        return c.json({ error: 'safety_service_unavailable', message: 'URL safety screening unavailable.' }, 503);
      }
      nextDestination = urlCheck.normalizedUrl;
      nextSafetyStatus = safetyResult.status;
    }

    const now = new Date().toISOString();
    await db
      .update(links)
      .set({
        destinationUrl: nextDestination,
        safetyStatus: nextSafetyStatus,
        title: parsed.data.title !== undefined ? parsed.data.title : existing.title,
        status: parsed.data.status ?? existing.status,
        expiresAt: parsed.data.expiresAt !== undefined ? parsed.data.expiresAt : existing.expiresAt,
        updatedAt: now,
      })
      .where(and(eq(links.id, id), eq(links.ownerId, user.sub)));

    const updated = await db.select().from(links).where(eq(links.id, id)).limit(1);
    return c.json({ item: toLinkDto(updated[0]!) });
  });

  // Soft delete: retains shortCode & customAlias permanently so identifiers are NEVER reused
  app.delete('/v1/links/:id', async (c) => {
    const user = c.get('user');
    const db = getDb(c.env);
    const id = c.req.param('id');

    const rows = await db
      .select({ id: links.id })
      .from(links)
      .where(and(eq(links.id, id), eq(links.ownerId, user.sub), isNull(links.deletedAt)))
      .limit(1);

    if (!rows[0]) {
      return c.json({ error: 'not_found', message: 'Link not found.' }, 404);
    }

    const now = new Date().toISOString();
    await db
      .update(links)
      .set({ deletedAt: now, status: 'paused', updatedAt: now })
      .where(and(eq(links.id, id), eq(links.ownerId, user.sub)));

    return c.json({ deleted: true, id });
  });

  app.get('/v1/links/:id/analytics', async (c) => {
    const user = c.get('user');
    const db = getDb(c.env);
    const id = c.req.param('id');

    const rows = await db
      .select()
      .from(links)
      .where(and(eq(links.id, id), eq(links.ownerId, user.sub), isNull(links.deletedAt)))
      .limit(1);

    const link = rows[0];
    if (!link) {
      return c.json({ error: 'not_found', message: 'Link not found.' }, 404);
    }

    const daily = await db
      .select()
      .from(linkAnalyticsDaily)
      .where(eq(linkAnalyticsDaily.linkId, id))
      .orderBy(desc(linkAnalyticsDaily.date))
      .limit(90);

    return c.json({
      linkId: link.id,
      shortCode: link.shortCode,
      totalClicks: link.totalClicks,
      qrClicks: link.qrClicks,
      directClicks: link.directClicks,
      dailyBuckets: daily.map((d) => ({
        date: d.date,
        directClicks: d.directClicks,
        qrClicks: d.qrClicks,
      })),
    });
  });

  // Admin moderation endpoints
  app.post('/v1/admin/links/:id/suspend', async (c) => {
    const user = c.get('user');
    if (!user.isAdmin) {
      return c.json({ error: 'forbidden', message: 'Admin privileges required.' }, 403);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = AdminSuspendSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'validation_error', issues: parsed.error.issues }, 400);
    }

    const db = getDb(c.env);
    const id = c.req.param('id');
    const now = new Date().toISOString();
    await db
      .update(links)
      .set({ status: 'suspended', safetyStatus: 'unsafe', safetyReason: parsed.data.reason, updatedAt: now })
      .where(eq(links.id, id));

    return c.json({ suspended: true, id });
  });

  app.post('/v1/admin/links/:id/unsuspend', async (c) => {
    const user = c.get('user');
    if (!user.isAdmin) {
      return c.json({ error: 'forbidden', message: 'Admin privileges required.' }, 403);
    }

    const db = getDb(c.env);
    const id = c.req.param('id');
    const now = new Date().toISOString();
    await db
      .update(links)
      .set({ status: 'active', safetyStatus: 'safe', safetyReason: null, updatedAt: now })
      .where(eq(links.id, id));

    return c.json({ suspended: false, id });
  });

  app.get('/v1/admin/abuse-reports', async (c) => {
    const user = c.get('user');
    if (!user.isAdmin) {
      return c.json({ error: 'forbidden', message: 'Admin privileges required.' }, 403);
    }

    const db = getDb(c.env);
    const items = await db.select().from(abuseReports).orderBy(desc(abuseReports.createdAt)).limit(100);
    return c.json({ items });
  });

  return app;
}
