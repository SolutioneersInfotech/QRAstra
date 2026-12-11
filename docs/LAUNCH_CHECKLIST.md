# Production Launch Checklist

## Remaining Production Blockers (Before Enabling Gates B & C)

- [ ] Provision Cloudflare D1 database (`qrastra-db`) and set `database_id` in `apps/api/wrangler.toml` and `apps/redirect/wrangler.toml`.
- [ ] Run `packages/db/migrations/0001_init.sql` against production D1.
- [ ] Configure Solutioneers Auth Service secrets (`AUTH_ISSUER`, `AUTH_AUDIENCE`, `AUTH_JWKS_URI`) in `apps/api`.
- [ ] Configure Cloudflare Turnstile (`TURNSTILE_SECRET_KEY` in `apps/api`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in `apps/web`).
- [ ] Configure commercially permitted Google Web Risk API key (`WEBRISK_API_KEY` in `apps/api`).
- [ ] Register and attach the dedicated redirect domain (e.g., `qras.to`) to `apps/redirect` with DNS + SSL verified.
- [ ] Configure Cloudflare WAF Rate Limiting rules on `apps/api` and `apps/redirect`.
- [ ] Enable `FEATURE_GATE_B_SMART_LINKS=true` and `FEATURE_GATE_C_PUBLIC_REDIRECTS=true` only after staging verification passes.
