# QRAstra — Browser-Only QR & Barcode Utilities

Production URL: **https://qrastra.solutioneers.in**  
Owned & operated by **Solutioneers Infotech Pvt. Ltd.**

## Overview

QRAstra Gate A is a 100% browser-only, static-exported suite of QR code, 1D barcode, bulk CSV, printable sticker sheet, and local camera/image scanning tools. No user payloads, Wi-Fi passwords, UPI IDs, contacts, or scanned frames are ever uploaded to a server.

> `apps/api`, `apps/redirect`, and `packages/db` are preserved in the monorepo for future Gate B/C milestones and are disabled/excluded from the Gate A static production build.

## Workspace Scripts

```bash
npm ci
npm run build:web       # Builds shared/qr/barcode/scanner packages + static export to apps/web/out
npm run typecheck       # Typechecks all packages, apps/api, apps/redirect, and apps/web
npm run lint            # Runs ESLint / Next lint checks
npm test                # Runs Vitest unit & security tests
npm run test:e2e        # Runs Playwright browser tests against apps/web/out
```

## Build Environment Variables

See [`.env.example`](.env.example) for all supported `NEXT_PUBLIC_*` build-time variables:

- `NEXT_PUBLIC_SITE_URL=https://qrastra.solutioneers.in`
- `NEXT_PUBLIC_ALLOW_INDEXING=true` (`false` for preview deployments)
- `NEXT_PUBLIC_ADSENSE_ENABLED=false` (ads disabled by default)
- `NEXT_PUBLIC_ANALYTICS_ENABLED=false` (analytics disabled by default)

## Cloudflare Deployment

- **Cloudflare Pages:** Build command `npm ci && npm run build:web`, build output directory `apps/web/out`. Security headers & CSP are defined in `apps/web/public/_headers`.
- **Cloudflare Workers Static Assets:** Configured in `apps/web/wrangler.toml` (`directory = "./out"`).

## Licenses & Attributions

See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and `/about/` for MIT and Apache-2.0 upstream attributions.
