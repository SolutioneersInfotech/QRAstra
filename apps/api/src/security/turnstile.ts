import type { TurnstileVerifier } from '../types.js';

export function createTurnstileVerifier(opts: {
  secretKey?: string;
  required: boolean;
  fetchImpl?: typeof fetch;
}): TurnstileVerifier {
  const fetchFn = opts.fetchImpl ?? fetch;

  return {
    async verify(token: string | undefined, remoteIp?: string) {
      if (!opts.required) {
        return { ok: true, status: 200 };
      }
      if (!opts.secretKey) {
        return { ok: false, status: 503, error: 'Turnstile verification is not configured.' };
      }
      if (!token || !token.trim()) {
        return { ok: false, status: 400, error: 'Turnstile challenge token is required.' };
      }

      try {
        const body = new URLSearchParams({
          secret: opts.secretKey,
          response: token.trim(),
        });
        if (remoteIp) body.set('remoteip', remoteIp);

        const res = await fetchFn('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });

        if (!res.ok) {
          return { ok: false, status: 503, error: 'Turnstile verification service unavailable.' };
        }

        const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
        if (!data.success) {
          return { ok: false, status: 400, error: 'Turnstile challenge failed.' };
        }
        return { ok: true, status: 200 };
      } catch {
        return { ok: false, status: 503, error: 'Turnstile verification service unreachable.' };
      }
    },
  };
}
