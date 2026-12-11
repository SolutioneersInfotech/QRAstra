import type { UrlSafetyScreener } from '../types.js';

const BLOCKING_THREAT_TYPES = ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'] as const;

/**
 * Commercially permitted malicious URL screening via Google Web Risk API (uris:search).
 * Fails safely (returns 'unknown') when the service is unavailable or unconfigured.
 */
export function createWebRiskScreener(opts: {
  apiKey?: string;
  fetchImpl?: typeof fetch;
}): UrlSafetyScreener {
  const fetchFn = opts.fetchImpl ?? fetch;

  return {
    async checkUrl(url: string) {
      if (!opts.apiKey) {
        return { status: 'unknown', error: 'Web Risk API key is not configured.' };
      }

      try {
        const endpoint = new URL('https://webrisk.googleapis.com/v1/uris:search');
        endpoint.searchParams.set('key', opts.apiKey);
        endpoint.searchParams.set('uri', url);
        for (const threat of BLOCKING_THREAT_TYPES) {
          endpoint.searchParams.append('threatTypes', threat);
        }

        const res = await fetchFn(endpoint.toString(), { method: 'GET' });
        if (!res.ok) {
          return { status: 'unknown', error: `Web Risk lookup failed with HTTP ${res.status}.` };
        }

        const data = (await res.json()) as { threat?: { threatTypes?: string[] } };
        if (data.threat?.threatTypes && data.threat.threatTypes.length > 0) {
          return { status: 'unsafe', threats: data.threat.threatTypes };
        }
        return { status: 'safe' };
      } catch {
        return { status: 'unknown', error: 'Web Risk service unreachable.' };
      }
    },
  };
}
