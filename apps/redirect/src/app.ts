import { Hono, type Context } from 'hono';
import { eq, or, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import { linkAnalyticsDaily, links } from '@qrastra/db';
import type * as schema from '@qrastra/db';
import { resolveFeatureFlags, validateDestinationUrl, type RedirectChannel } from '@qrastra/shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RedirectDatabase = BaseSQLiteDatabase<any, any, typeof schema>;

export interface RedirectEnv {
  DB: D1Database;
  FEATURE_GATE_C_PUBLIC_REDIRECTS?: string;
}

export interface RedirectDependencies {
  getDb?: (env: RedirectEnv) => RedirectDatabase;
  recordAnalytics?: (db: RedirectDatabase, linkId: string, channel: RedirectChannel) => Promise<void>;
}

async function defaultRecordAnalytics(
  db: RedirectDatabase,
  linkId: string,
  channel: RedirectChannel,
): Promise<void> {
  const now = new Date().toISOString();
  const dateKey = now.slice(0, 10); // YYYY-MM-DD
  const bucketId = `${linkId}:${dateKey}`;

  if (channel === 'qr') {
    await db
      .update(links)
      .set({
        totalClicks: sql`${links.totalClicks} + 1`,
        qrClicks: sql`${links.qrClicks} + 1`,
      })
      .where(eq(links.id, linkId));

    await db
      .insert(linkAnalyticsDaily)
      .values({ id: bucketId, linkId, date: dateKey, directClicks: 0, qrClicks: 1, updatedAt: now })
      .onConflictDoUpdate({
        target: linkAnalyticsDaily.id,
        set: {
          qrClicks: sql`${linkAnalyticsDaily.qrClicks} + 1`,
          updatedAt: now,
        },
      });
  } else {
    await db
      .update(links)
      .set({
        totalClicks: sql`${links.totalClicks} + 1`,
        directClicks: sql`${links.directClicks} + 1`,
      })
      .where(eq(links.id, linkId));

    await db
      .insert(linkAnalyticsDaily)
      .values({ id: bucketId, linkId, date: dateKey, directClicks: 1, qrClicks: 0, updatedAt: now })
      .onConflictDoUpdate({
        target: linkAnalyticsDaily.id,
        set: {
          directClicks: sql`${linkAnalyticsDaily.directClicks} + 1`,
          updatedAt: now,
        },
      });
  }
}

export function createRedirectApp(deps?: RedirectDependencies) {
  const app = new Hono<{ Bindings: RedirectEnv }>();

  const getDb = (env: RedirectEnv): RedirectDatabase => {
    if (deps?.getDb) return deps.getDb(env);
    return drizzle(env.DB);
  };

  app.get('/health', (c) => {
    const flags = resolveFeatureFlags(c.env as unknown as Record<string, string | undefined>);
    return c.json({ status: 'ok', service: 'qrastra-redirect', gateC: flags.gateCPublicRedirects });
  });

  app.get('/robots.txt', (c) => {
    return c.text('User-agent: *\nDisallow: /\n');
  });

  async function handleResolve(
    c: Context<{ Bindings: RedirectEnv }>,
    slug: string,
    defaultChannel: RedirectChannel,
  ) {
    c.header('X-Robots-Tag', 'noindex, nofollow');
    c.header('Cache-Control', 'no-store, no-cache, must-revalidate');

    const flags = resolveFeatureFlags(c.env as unknown as Record<string, string | undefined>);
    if (!flags.gateCPublicRedirects) {
      return c.text('Public redirect service is not active yet.', 503);
    }

    const cleanSlug = slug.trim();
    if (!cleanSlug) {
      return c.text('Short link not found.', 404);
    }

    const db = getDb(c.env);
    const rows = await db
      .select()
      .from(links)
      .where(
        or(
          eq(links.shortCode, cleanSlug),
          eq(links.qrTrackingId, cleanSlug),
          eq(links.customAlias, cleanSlug.toLowerCase()),
        ),
      )
      .limit(1);

    const row = rows[0];
    if (!row || row.deletedAt !== null) {
      return c.text('Short link not found.', 404);
    }

    if (row.status === 'suspended' || row.safetyStatus === 'unsafe') {
      return c.text('This link has been suspended for safety or policy reasons.', 451);
    }

    if (row.status === 'paused') {
      return c.text('This link is currently paused by its owner.', 410);
    }

    const nowIso = new Date().toISOString();
    if (row.status === 'expired' || (row.expiresAt && row.expiresAt <= nowIso)) {
      return c.text('This link has expired.', 410);
    }

    // Re-validate destination URL before redirecting to prevent unsafe redirects
    const urlCheck = validateDestinationUrl(row.destinationUrl);
    if (!urlCheck.valid || !urlCheck.normalizedUrl) {
      return c.text('Destination URL is invalid or unsafe.', 422);
    }

    const chParam = c.req.query('ch');
    const channel: RedirectChannel =
      row.qrTrackingId === cleanSlug || chParam === 'qr' ? 'qr' : defaultChannel;

    // Analytics failure isolation: never block or fail the 302 redirect if analytics fails
    const recordFn = deps?.recordAnalytics ?? defaultRecordAnalytics;
    const analyticsPromise = recordFn(db, row.id, channel).catch((err) => {
      console.warn('[qrastra-redirect] Non-fatal analytics recording failure:', err);
    });

    try {
      if (c.executionCtx && typeof c.executionCtx.waitUntil === 'function') {
        c.executionCtx.waitUntil(analyticsPromise);
      } else {
        await analyticsPromise;
      }
    } catch {
      // Hono throws if executionCtx is absent in Node/Vitest; await best-effort
      await analyticsPromise;
    }

    return c.redirect(urlCheck.normalizedUrl, 302);
  }

  app.get('/u/:slug', (c) => handleResolve(c, c.req.param('slug'), 'direct'));
  app.get('/q/:trackingId', (c) => handleResolve(c, c.req.param('trackingId'), 'qr'));
  app.get('/:slug', (c) => handleResolve(c, c.req.param('slug'), 'direct'));

  return app;
}
