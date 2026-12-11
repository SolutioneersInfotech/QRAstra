import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const links = sqliteTable(
  'links',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id').notNull(),
    shortCode: text('short_code').notNull(),
    qrTrackingId: text('qr_tracking_id').notNull(),
    customAlias: text('custom_alias'),
    kind: text('kind').notNull().default('short_link'), // 'short_link' | 'dynamic_qr'
    destinationUrl: text('destination_url').notNull(),
    title: text('title'),
    status: text('status').notNull().default('active'), // 'active' | 'paused' | 'expired' | 'suspended'
    safetyStatus: text('safety_status').notNull().default('safe'), // 'unchecked' | 'safe' | 'unsafe' | 'unknown'
    safetyReason: text('safety_reason'),
    expiresAt: text('expires_at'),
    deletedAt: text('deleted_at'),
    totalClicks: integer('total_clicks').notNull().default(0),
    qrClicks: integer('qr_clicks').notNull().default(0),
    directClicks: integer('direct_clicks').notNull().default(0),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_links_short_code').on(table.shortCode),
    uniqueIndex('idx_links_qr_tracking_id').on(table.qrTrackingId),
    uniqueIndex('idx_links_custom_alias').on(table.customAlias),
    index('idx_links_owner_id').on(table.ownerId),
    index('idx_links_status_expires').on(table.status, table.expiresAt),
  ],
);

export const linkAnalyticsDaily = sqliteTable(
  'link_analytics_daily',
  {
    id: text('id').primaryKey(),
    linkId: text('link_id')
      .notNull()
      .references(() => links.id, { onDelete: 'cascade' }),
    date: text('date').notNull(), // YYYY-MM-DD
    directClicks: integer('direct_clicks').notNull().default(0),
    qrClicks: integer('qr_clicks').notNull().default(0),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_analytics_link_date').on(table.linkId, table.date),
    index('idx_analytics_date').on(table.date),
  ],
);

export const abuseReports = sqliteTable(
  'abuse_reports',
  {
    id: text('id').primaryKey(),
    linkId: text('link_id').references(() => links.id, { onDelete: 'set null' }),
    shortCodeOrUrl: text('short_code_or_url').notNull(),
    reason: text('reason').notNull(),
    details: text('details'),
    reporterEmail: text('reporter_email'),
    status: text('status').notNull().default('open'), // 'open' | 'reviewed' | 'actioned' | 'dismissed'
    createdAt: text('created_at').notNull(),
    reviewedAt: text('reviewed_at'),
    reviewedBy: text('reviewed_by'),
  },
  (table) => [index('idx_abuse_reports_status').on(table.status)],
);

export const userAccounts = sqliteTable('user_accounts', {
  userId: text('user_id').primaryKey(),
  planTier: text('plan_tier').notNull().default('free'),
  suspended: integer('suspended').notNull().default(0),
  suspensionReason: text('suspension_reason'),
  updatedAt: text('updated_at').notNull(),
});

export type LinkRow = typeof links.$inferSelect;
export type NewLinkRow = typeof links.$inferInsert;
export type LinkAnalyticsDailyRow = typeof linkAnalyticsDaily.$inferSelect;
export type AbuseReportRow = typeof abuseReports.$inferSelect;
export type UserAccountRow = typeof userAccounts.$inferSelect;
