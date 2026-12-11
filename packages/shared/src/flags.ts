export interface FeatureFlags {
  /** Gate A: Browser-only static QR, barcode, scanner, bulk CSV, vCard, sticker sheet tools. */
  gateAStaticTools: boolean;
  /** Gate B: Authenticated smart links, dynamic QR codes, basic analytics, dashboard. */
  gateBSmartLinks: boolean;
  /** Gate C: Public persistent redirects on dedicated redirect domain. */
  gateCPublicRedirects: boolean;
  /** Configurable AdSense on public utility pages (never on redirect service). */
  adsenseEnabled: boolean;
}

export function resolveFeatureFlags(env: Record<string, string | undefined>): FeatureFlags {
  const parseBool = (val: string | undefined, fallback: boolean): boolean => {
    if (val === undefined || val === '') return fallback;
    return val === '1' || val.toLowerCase() === 'true';
  };

  return {
    gateAStaticTools: parseBool(env.FEATURE_GATE_A_STATIC ?? env.NEXT_PUBLIC_FEATURE_GATE_A_STATIC, true),
    gateBSmartLinks: parseBool(env.FEATURE_GATE_B_SMART_LINKS ?? env.NEXT_PUBLIC_FEATURE_GATE_B_SMART_LINKS, false),
    gateCPublicRedirects: parseBool(env.FEATURE_GATE_C_PUBLIC_REDIRECTS ?? env.NEXT_PUBLIC_FEATURE_GATE_C_PUBLIC_REDIRECTS, false),
    adsenseEnabled: parseBool(env.ADSENSE_ENABLED ?? env.NEXT_PUBLIC_ADSENSE_ENABLED, false),
  };
}
