# Deployment & Delivery Gates

## Independent Deployments

1. **`apps/web` (Cloudflare Pages / Static Host):**
   - Build: `npm run build:web` -> outputs static bundle to `apps/web/out/`.
   - Works standalone even when `apps/api` and `apps/redirect` are offline.
2. **`apps/api` (Cloudflare Worker):**
   - Apply D1 migrations: `npx wrangler d1 migrations apply qrastra-db` (using `packages/db/migrations/0001_init.sql`).
   - Configure secrets: `AUTH_ISSUER`, `AUTH_AUDIENCE`, `AUTH_JWKS_URI`, `TURNSTILE_SECRET_KEY`, `WEBRISK_API_KEY`.
   - Deploy: `cd apps/api && npx wrangler deploy`.
3. **`apps/redirect` (Dedicated Cloudflare Worker on Separate Domain):**
   - Bind the same `DB` (Cloudflare D1) database and attach a dedicated redirect domain (e.g., `qras.to`).
   - Deploy: `cd apps/redirect && npx wrangler deploy`.

## Delivery Gates

- **Gate A (`FEATURE_GATE_A_STATIC=true`):** Browser-only static QR, barcode, scanner, bulk CSV, templates, WhatsApp, UTM, URL codec, sticker sheet, and vCard tools.
- **Gate B (`FEATURE_GATE_B_SMART_LINKS=true`):** Authenticated smart links, dynamic QR codes, basic analytics, and `/dashboard`.
- **Gate C (`FEATURE_GATE_C_PUBLIC_REDIRECTS=true`):** Public `302` resolution on `apps/redirect`. Keep `false` until Turnstile, Web Risk, D1 bindings, and dedicated redirect domain DNS are verified.
