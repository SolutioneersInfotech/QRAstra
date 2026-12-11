# QRAstra Agent Guidelines

- **Gate A Scope Freeze:** Only ship static browser-only tools in `apps/web/out`. Do not deploy, wire, or expose `apps/api`, `apps/redirect`, `packages/db`, URL shortening, dynamic QR, auth, payments, or D1.
- **Privacy & Security:** Never transmit raw QR payloads, Wi-Fi credentials, UPI IDs, contacts, scanned data, or filenames in analytics or network requests. Never use `dangerouslySetInnerHTML` for SVG previews.
- **QR Standards:** Always enforce a minimum 4-module quiet zone (`MIN_QUIET_ZONE_MODULES = 4`) and invalidate stale download artifacts immediately when inputs change or validation fails.
- **Verification:** Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build:web`, and `npm run test:e2e` before completing work.
