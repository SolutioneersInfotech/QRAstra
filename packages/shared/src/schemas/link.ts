import { z } from 'zod';

export const LinkStatusSchema = z.enum(['active', 'paused', 'expired', 'suspended']);
export type LinkStatus = z.infer<typeof LinkStatusSchema>;

export const LinkKindSchema = z.enum(['short_link', 'dynamic_qr']);
export type LinkKind = z.infer<typeof LinkKindSchema>;

export const RedirectChannelSchema = z.enum(['direct', 'qr']);
export type RedirectChannel = z.infer<typeof RedirectChannelSchema>;

export const SafetyStatusSchema = z.enum(['unchecked', 'safe', 'unsafe', 'unknown']);
export type SafetyStatus = z.infer<typeof SafetyStatusSchema>;

export const CreateLinkSchema = z.object({
  destinationUrl: z.string().min(1).max(2048),
  kind: LinkKindSchema.default('short_link'),
  customAlias: z.string().min(4).max(48).optional(),
  title: z.string().max(160).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  turnstileToken: z.string().min(1).optional(),
});
export type CreateLinkInput = z.infer<typeof CreateLinkSchema>;

export const UpdateLinkSchema = z.object({
  destinationUrl: z.string().min(1).max(2048).optional(),
  title: z.string().max(160).nullable().optional(),
  status: z.enum(['active', 'paused']).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});
export type UpdateLinkInput = z.infer<typeof UpdateLinkSchema>;

export const AbuseReportSchema = z.object({
  shortCodeOrUrl: z.string().min(1).max(2048),
  reason: z.enum(['phishing', 'malware', 'spam', 'illegal', 'impersonation', 'other']),
  details: z.string().max(1000).optional(),
  reporterEmail: z.string().email().optional(),
  turnstileToken: z.string().min(1).optional(),
});
export type AbuseReportInput = z.infer<typeof AbuseReportSchema>;

export const AdminSuspendSchema = z.object({
  reason: z.string().min(3).max(500),
});

export interface LinkRecordDto {
  id: string;
  shortCode: string;
  qrTrackingId: string;
  customAlias: string | null;
  kind: LinkKind;
  destinationUrl: string;
  title: string | null;
  status: LinkStatus;
  safetyStatus: SafetyStatus;
  expiresAt: string | null;
  totalClicks: number;
  qrClicks: number;
  directClicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface LinkAnalyticsSummaryDto {
  linkId: string;
  shortCode: string;
  totalClicks: number;
  qrClicks: number;
  directClicks: number;
  dailyBuckets: Array<{
    date: string;
    directClicks: number;
    qrClicks: number;
  }>;
}
