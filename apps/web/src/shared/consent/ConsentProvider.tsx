'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { siteConfig } from '@/lib/site';
import {
  applyGoogleConsentSignals,
  DEFAULT_CONSENT_STATE,
  persistConsentState,
  readStoredConsent,
  type ConsentState,
} from './consentManager';

interface ConsentContextValue {
  consent: ConsentState;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (prefs: { analytics: boolean; ads: boolean }) => void;
  resetConsent: () => void;
}

const ConsentContext = createContext<ConsentContextValue>({
  consent: DEFAULT_CONSENT_STATE,
  acceptAll: () => {},
  rejectAll: () => {},
  savePreferences: () => {},
  resetConsent: () => {},
});

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(DEFAULT_CONSENT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();
    applyGoogleConsentSignals(stored);
    setConsent(stored);
    setHydrated(true);
  }, []);

  const commit = useCallback((next: ConsentState) => {
    persistConsentState(next);
    applyGoogleConsentSignals(next);
    setConsent(next);
  }, []);

  const acceptAll = useCallback(() => commit({ decided: true, analytics: true, ads: true }), [commit]);
  const rejectAll = useCallback(() => commit({ decided: true, analytics: false, ads: false }), [commit]);
  const savePreferences = useCallback(
    (prefs: { analytics: boolean; ads: boolean }) =>
      commit({ decided: true, analytics: prefs.analytics, ads: prefs.ads }),
    [commit],
  );
  const resetConsent = useCallback(() => commit(DEFAULT_CONSENT_STATE), [commit]);

  const showBanner =
    hydrated &&
    !consent.decided &&
    (siteConfig.adsenseEnabled || siteConfig.analyticsEnabled);

  return (
    <ConsentContext.Provider value={{ consent, acceptAll, rejectAll, savePreferences, resetConsent }}>
      {children}
      {showBanner && (
        <div
          role="dialog"
          aria-label="Privacy and cookie preferences"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xl"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              QRAstra processes all QR codes and barcodes locally in your browser. Optional cookies are used only for
              aggregated analytics and ads if you consent.
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={rejectAll}
                className="rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Reject Optional
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  return useContext(ConsentContext);
}
