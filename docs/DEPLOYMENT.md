# Deployment, SEO & Monetization Configuration

## Gate A Static MVP Deployment (`apps/web`)

The current production target is the **browser-only static MVP** emitted to `apps/web/out/` for `https://qrastra.solutioneers.in`.

### Option 1: Cloudflare Pages
- **Build command:** `npm ci && npm run build:web`
- **Build output directory:** `apps/web/out`
- **Security headers:** Automatically applied from `apps/web/public/_headers` (copied into `apps/web/out/_headers`).
- **Preview branches:** Set `NEXT_PUBLIC_ALLOW_INDEXING=false` on preview environments so `robots.txt` disallows crawling and pages emit `noindex, nofollow`.

### Option 2: Cloudflare Workers Static Assets
- Uses `apps/web/wrangler.toml` (`assets = { directory = "./out", not_found_handling = "404-page" }`).
- Deploy after building: `npm run build:web && cd apps/web && npx wrangler deploy`.

## Build Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://qrastra.solutioneers.in` | Canonical URL & sitemap origin |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` | Set `false` on preview builds |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `support@solutioneers.in` | Public support address |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | `false` | Master switch for Google AdSense |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | `""` | AdSense `ca-pub-...` ID |
| `NEXT_PUBLIC_ADSENSE_SLOT_*` | `""` | Per-placement AdSense slot IDs |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | `false` | Master switch for GA4 |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `""` | GA4 `G-...` measurement ID |
| `NEXT_PUBLIC_GSC_VERIFICATION` | `""` | Google Search Console verification meta token |

## Search Console, `ads.txt`, Consent & AdSense
1. **Google Search Console:** Set `NEXT_PUBLIC_GSC_VERIFICATION` and submit `https://qrastra.solutioneers.in/sitemap.xml`.
2. **`ads.txt`:** Update `apps/web/public/ads.txt` with your verified `pub-...` publisher ID before enabling ads.
3. **Consent & AdSense:** `ConsentProvider` blocks AdSense/GA4 script loading until explicit consent is recorded; ads are disabled by default and never render on `/privacy` or `/terms`.

## Future Gates B & C (Preserved, Not Deployed)
- `apps/api`, `apps/redirect`, and `packages/db` remain in the repository with `FEATURE_GATE_B_SMART_LINKS=false` and `FEATURE_GATE_C_PUBLIC_REDIRECTS=false` until separately authorized.
