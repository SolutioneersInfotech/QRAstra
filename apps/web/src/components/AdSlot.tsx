'use client';

import { ADSENSE_CLIENT, getWebFeatureFlags } from '@/lib/site';

export function AdSlot({ slotId, label = 'Sponsored' }: { slotId: string; label?: string }) {
  const flags = getWebFeatureFlags();
  if (!flags.adsenseEnabled || !ADSENSE_CLIENT) {
    return null;
  }

  return (
    <aside
      aria-label={label}
      className="my-6 rounded-xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-400"
      data-adsense-client={ADSENSE_CLIENT}
      data-adsense-slot={slotId}
    >
      <p className="mb-1 uppercase tracking-wider">{label}</p>
      <div className="min-h-[90px] flex items-center justify-center rounded-lg bg-slate-50">
        AdSense Slot ({slotId})
      </div>
    </aside>
  );
}
