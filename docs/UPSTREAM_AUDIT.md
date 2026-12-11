# Upstream Source Audit & Adoption Decision

## Decision Summary

**Selective module adoption and adaptation is significantly more efficient and lower-risk than replacing the QRAstra foundation with QRcodly.**

## Inspection Findings

1. **`FloB95/qrcodly` (`dbbb3d7fc1ccb7efa4308c49992324d94a4a065f`)**
   - **Backend stack:** Fastify, MySQL (`drizzle-orm/mysql2`), Redis + BullMQ job queues, Clerk authentication, AWS S3, PostHog, Umami, Stripe, and Docker/Nixpacks containers.
   - **Why not adopt wholesale:** Deploying QRcodly's backend directly would require continuously running Node containers, MySQL, and Redis, and would conflict with QRAstra's Cloudflare Workers + D1 + Solutioneers Auth Service architecture.
   - **What was selectively adapted:**
     - Short-link & dynamic-QR state machine (`active`, `paused`, `expired`, `suspended`, soft-delete without identifier reuse).
     - Commercially permitted Google Web Risk API (`uris:search`) safety screening design (avoiding non-commercial Google Safe Browsing).
     - Reserved slug lists, custom alias validation, and abuse incident tracking.

2. **`epifive/qr-code-generator` (`77cd3a161fa944f33d1cff60874d14e8b4096f76`)**
   - **Architecture:** Next.js static export (`output: 'export'`), React, Tailwind, `qrcode`, `jspdf`, `zxing-wasm`.
   - **Reused/Adapted:** Pure browser-only payload builders (`URL`, `Text`, `WiFi`, `vCard 3.0`, `UPI`, `Email`, `SMS`, `WhatsApp`, `Location`).

3. **`KurutoDenzeru/Barcoda` (`c68e88f076211799e692e13e202f63f9916670da`)**
   - **Reused/Adapted:** `jsbarcode` 1D barcode validation/checksums (`EAN-13`, `EAN-8`, `UPC-A`, `CODE128`, `CODE39`, `ITF-14`, `Codabar`) and WCAG contrast ratio checker (`contrastRatio`, `hasLowContrast`).

4. **`timoheimonen/qrturbo` (`b15a16d814f76ea3d4025e2e4f5e5fdf2dce621b`)**
   - **Reused/Adapted:** Zero-dependency RFC 4180 CSV parser with OWASP formula-injection protection and STORE-only ZIP archive builder with CRC32 for bulk static QR exports.

5. **Solutioneers Auth Service (`D:\work\Solutioneers\Repos\auth-service`)**
   - **Verified Compatibility:** Issues asymmetric `RS256` JWT access tokens (`typ: "at+jwt"`, `token_use: "access"`) verifiable via JWKS (`/.well-known/jwks.json`) using `jose` Web Crypto APIs — 100% compatible with Cloudflare Workers without Node-only dependencies, MongoDB, or Redis.
