# QRAstra Architecture

## Monorepo Layout

- `apps/web`: Next.js static export (`output: 'export'`). All static tools execute 100% in the browser with zero backend dependencies.
- `apps/api`: Hono + Cloudflare Workers API for authenticated link management, Turnstile verification, quotas, Web Risk screening, and abuse reports.
- `apps/redirect`: Dedicated Cloudflare Worker for short-link (`/u/:slug`) and dynamic-QR (`/q/:trackingId`) resolution on a separate registered domain. Displays no ads or interstitials.
- `packages/shared`: Zod schemas, URL/SSRF validator, reserved slug rules, cryptographic short-code generator, feature flags, and centralized plan entitlements.
- `packages/qr-engine`: Browser-only QR payload builders, SVG/PNG rendering, WCAG contrast checker, templates, CSV/ZIP bulk engine, UTM/WhatsApp/URL codec, and A4 sticker sheet generator.
- `packages/barcode-engine`: Browser-only 1D barcode validation, checksums, and JsBarcode SVG rendering.
- `packages/scanner`: Browser-only local QR & barcode decoder (`jsqr` + `BarcodeDetector` fallback).
- `packages/db`: Drizzle ORM schema for Cloudflare D1 + versioned SQL migrations (`packages/db/migrations/0001_init.sql`).

## Link Engine & Analytics Isolation

- **Unpredictable Identifiers:** `generateShortCode()` uses `crypto.getRandomValues` with rejection sampling over a 57-character unambiguous alphabet ($57^8 \approx 1.11 \times 10^{14}$).
- **Never Reuse Identifiers:** Expired and soft-deleted links retain their `short_code` and `custom_alias` rows in D1 so previously printed QR codes can never be hijacked.
- **Analytics Isolation:** `apps/redirect` records daily aggregated counts (`link_analytics_daily`) inside `executionCtx.waitUntil(...)` with a `try/catch` boundary. If D1 analytics writes fail or time out, the `302 Found` redirect still succeeds immediately.
- **Acceptable Loss & Retry:** Best-effort `waitUntil` analytics may drop individual click increments during transient D1 write outages; redirect availability is strictly prioritized over analytics completeness.

## Future Architecture Only (Not Implemented in Initial Release)

The following capabilities are intentionally deferred and documented for future phases:
- Customer custom domains (CNAME verification, SSL provisioning, hostname routing).
- Hosted PDF and product pages backed by Cloudflare R2.
- Link-in-bio websites and digital restaurant menus.
- Subscription billing (live Stripe/checkout integration).
- Public REST API keys and developer portal.
- Browser extensions and MCP server.
- Advanced geographic and device/OS analytics.
