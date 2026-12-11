export interface ConsentState {
  decided: boolean;
  analytics: boolean;
  ads: boolean;
}

export const DEFAULT_CONSENT_STATE: ConsentState = {
  decided: false,
  analytics: false,
  ads: false,
};

const STORAGE_KEY = 'qrastra_consent_v1';

export function readStoredConsent(): ConsentState {
  if (typeof window === 'undefined') return DEFAULT_CONSENT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT_STATE;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      decided: Boolean(parsed.decided),
      analytics: Boolean(parsed.analytics),
      ads: Boolean(parsed.ads),
    };
  } catch {
    return DEFAULT_CONSENT_STATE;
  }
}

export function persistConsentState(next: ConsentState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function applyGoogleConsentSignals(state: ConsentState): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag !== 'function') return;
  w.gtag('consent', 'update', {
    analytics_storage: state.analytics ? 'granted' : 'denied',
    ad_storage: state.ads ? 'granted' : 'denied',
    ad_user_data: state.ads ? 'granted' : 'denied',
    ad_personalization: state.ads ? 'granted' : 'denied',
  });
}
