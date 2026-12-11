-- Versioned Migration 0001: Initial QRAstra D1 Schema
-- Note: Expired and soft-deleted links retain their short_code and custom_alias
-- so previously distributed QR codes are NEVER redirected to unrelated destinations.

CREATE TABLE IF NOT EXISTS `links` (
  `id` text PRIMARY KEY NOT NULL,
  `owner_id` text NOT NULL,
  `short_code` text NOT NULL,
  `qr_tracking_id` text NOT NULL,
  `custom_alias` text,
  `kind` text DEFAULT 'short_link' NOT NULL,
  `destination_url` text NOT NULL,
  `title` text,
  `status` text DEFAULT 'active' NOT NULL,
  `safety_status` text DEFAULT 'safe' NOT NULL,
  `safety_reason` text,
  `expires_at` text,
  `deleted_at` text,
  `total_clicks` integer DEFAULT 0 NOT NULL,
  `qr_clicks` integer DEFAULT 0 NOT NULL,
  `direct_clicks` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS `idx_links_short_code` ON `links` (`short_code`);
CREATE UNIQUE INDEX IF NOT EXISTS `idx_links_qr_tracking_id` ON `links` (`qr_tracking_id`);
CREATE UNIQUE INDEX IF NOT EXISTS `idx_links_custom_alias` ON `links` (`custom_alias`);
CREATE INDEX IF NOT EXISTS `idx_links_owner_id` ON `links` (`owner_id`);
CREATE INDEX IF NOT EXISTS `idx_links_status_expires` ON `links` (`status`, `expires_at`);

CREATE TABLE IF NOT EXISTS `link_analytics_daily` (
  `id` text PRIMARY KEY NOT NULL,
  `link_id` text NOT NULL REFERENCES `links`(`id`) ON DELETE CASCADE,
  `date` text NOT NULL,
  `direct_clicks` integer DEFAULT 0 NOT NULL,
  `qr_clicks` integer DEFAULT 0 NOT NULL,
  `updated_at` text NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS `idx_analytics_link_date` ON `link_analytics_daily` (`link_id`, `date`);
CREATE INDEX IF NOT EXISTS `idx_analytics_date` ON `link_analytics_daily` (`date`);

CREATE TABLE IF NOT EXISTS `abuse_reports` (
  `id` text PRIMARY KEY NOT NULL,
  `link_id` text REFERENCES `links`(`id`) ON DELETE SET NULL,
  `short_code_or_url` text NOT NULL,
  `reason` text NOT NULL,
  `details` text,
  `reporter_email` text,
  `status` text DEFAULT 'open' NOT NULL,
  `created_at` text NOT NULL,
  `reviewed_at` text,
  `reviewed_by` text
);

CREATE INDEX IF NOT EXISTS `idx_abuse_reports_status` ON `abuse_reports` (`status`);

CREATE TABLE IF NOT EXISTS `user_accounts` (
  `user_id` text PRIMARY KEY NOT NULL,
  `plan_tier` text DEFAULT 'free' NOT NULL,
  `suspended` integer DEFAULT 0 NOT NULL,
  `suspension_reason` text,
  `updated_at` text NOT NULL
);
