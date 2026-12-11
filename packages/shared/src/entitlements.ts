export type PlanTier = 'free' | 'pro' | 'business';

export interface PlanEntitlements {
  tier: PlanTier;
  displayName: string;
  monthlyPriceUsd: number | null; // null = future / not yet collecting live payments
  managedShortLinks: number;
  dynamicQrCodes: number;
  customAliases: number;
  bulkProcessingMaxRows: number;
  analyticsRetentionDays: number;
  customDomains: number; // Future architecture only (0 in initial release)
  apiAccess: boolean; // Future architecture only (false in initial release)
  adsEnabled: boolean;
}

export const PLAN_ENTITLEMENTS: Record<PlanTier, PlanEntitlements> = {
  free: {
    tier: 'free',
    displayName: 'Free',
    monthlyPriceUsd: 0,
    managedShortLinks: 25,
    dynamicQrCodes: 10,
    customAliases: 3,
    bulkProcessingMaxRows: 100,
    analyticsRetentionDays: 30,
    customDomains: 0,
    apiAccess: false,
    adsEnabled: true,
  },
  pro: {
    tier: 'pro',
    displayName: 'Pro (Planned)',
    monthlyPriceUsd: null,
    managedShortLinks: 500,
    dynamicQrCodes: 250,
    customAliases: 100,
    bulkProcessingMaxRows: 2500,
    analyticsRetentionDays: 365,
    customDomains: 0, // Planned future add-on
    apiAccess: false, // Planned future release
    adsEnabled: false,
  },
  business: {
    tier: 'business',
    displayName: 'Business (Planned)',
    monthlyPriceUsd: null,
    managedShortLinks: 5000,
    dynamicQrCodes: 2500,
    customAliases: 1000,
    bulkProcessingMaxRows: 10000,
    analyticsRetentionDays: 730,
    customDomains: 0, // Planned future release
    apiAccess: false, // Planned future release
    adsEnabled: false,
  },
};

export function getPlanEntitlements(tier: PlanTier = 'free'): PlanEntitlements {
  return PLAN_ENTITLEMENTS[tier] ?? PLAN_ENTITLEMENTS.free;
}

export interface QuotaCheckResult {
  allowed: boolean;
  current: number;
  limit: number;
  remaining: number;
}

export function checkQuota(current: number, limit: number): QuotaCheckResult {
  const safeCurrent = Math.max(0, current);
  const safeLimit = Math.max(0, limit);
  return {
    allowed: safeCurrent < safeLimit,
    current: safeCurrent,
    limit: safeLimit,
    remaining: Math.max(0, safeLimit - safeCurrent),
  };
}
