# QRAstra Gate A Static MVP — Launch Checklist

## Automated Pre-Launch Verification (Completed)
- [x] Root lockfile (`package-lock.json`) synchronized with all workspace manifests (`drizzle-orm@0.45.4`, `jspdf@4.2.1`) using Node 22 / npm 10.9.0.
- [x] `npm audit --omit=dev --audit-level=high` passed with **0 vulnerabilities** (`postcss@^8.5.35` override, `zod@^4.6.7`, `jspdf@^4.2.1`, `drizzle-orm@^0.45.4`).
- [x] `npm run lint` passed with 0 errors and 0 warnings.
- [x] `npm run typecheck` passed across all 5 packages, `apps/api`, `apps/redirect`, and `apps/web`.
- [x] `npm test` passed (`3` test files, `18` tests), covering 4-module quiet zones, UPI & customized QR rendering, scanner limits/camera cleanup, and link-engine security.
- [x] `npm run build:web` exported `35` static routes to `apps/web/out/` with canonicals pointing to `https://qrastra.solutioneers.in`.
- [x] `npm run test:e2e` passed (`20` Playwright tests across desktop Chromium and mobile Chrome `Pixel 7`), verifying SVG/PNG/JPG/PDF exports, stale download prevention, camera race cleanup, zero outbound data transmission, and deferred Gate B/C exclusion.
- [x] Ads (`NEXT_PUBLIC_ADSENSE_ENABLED=false`) and analytics (`NEXT_PUBLIC_ANALYTICS_ENABLED=false`) disabled by default; consent enforcement & withdrawal verified.

## Outstanding Manual Production Deployment Checks
- [ ] Connect `SolutioneersInfotech/QRAstra` to Cloudflare Pages (`npm ci && npm run build:web`, output directory `apps/web/out`) or deploy via `apps/web/wrangler.toml`.
- [ ] Point DNS for `qrastra.solutioneers.in` to the Cloudflare Pages / Workers Static Assets deployment and verify TLS.
- [ ] Verify live response headers from `apps/web/public/_headers` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `Content-Security-Policy`).
- [ ] Set `NEXT_PUBLIC_GSC_VERIFICATION` and submit `https://qrastra.solutioneers.in/sitemap.xml` in Google Search Console.
- [ ] *(When monetizing)* Replace placeholder publisher ID in `apps/web/public/ads.txt`, configure a Google-certified CMP (`NEXT_PUBLIC_GOOGLE_CMP_ENABLED=true`), and set `NEXT_PUBLIC_ADSENSE_*` variables.
- [ ] *(Deferred — Gates B & C)* Keep `apps/api`, `apps/redirect`, and `packages/db` undeployed and disabled until separately authorized.
