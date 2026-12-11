# Third-Party Notices

QRAstra selectively adopts and adapts MIT-licensed code and architectural patterns from the following pinned upstream open-source repositories.

## Upstream Repositories

### 1. epifive/qr-code-generator
- **Repository:** https://github.com/epifive/qr-code-generator
- **Pinned Commit:** `77cd3a161fa944f33d1cff60874d14e8b4096f76`
- **License:** MIT License
- **Copyright:** Copyright (c) 2026 EpiFive
- **Adopted/Adapted Modules:** QR payload builders (`packages/qr-engine/src/payloads.ts` for URL, text, UPI, WiFi, vCard, Email, SMS, WhatsApp, Location) and static Next.js export architecture.

### 2. KurutoDenzeru/Barcoda
- **Repository:** https://github.com/KurutoDenzeru/Barcoda
- **Pinned Commit:** `c68e88f076211799e692e13e202f63f9916670da`
- **License:** MIT License
- **Copyright:** Copyright (c) 2026 Kuruto Denzeru
- **Adopted/Adapted Modules:** Barcode validation & EAN/UPC checksums (`packages/barcode-engine/src/index.ts`) and WCAG contrast ratio checker (`packages/qr-engine/src/contrast.ts`).

### 3. FloB95/qrcodly
- **Repository:** https://github.com/FloB95/qrcodly
- **Pinned Commit:** `dbbb3d7fc1ccb7efa4308c49992324d94a4a065f`
- **License:** MIT License
- **Copyright:** Copyright (c) 2024 Florian Breuer
- **Adopted/Adapted Concepts & Schemas:** Persistent short-URL / dynamic-QR lifecycle, reserved slug protection, Web Risk safety screening model, and Zod DTO contracts adapted for Cloudflare Workers + D1 (`packages/shared`, `apps/api`).

### 4. timoheimonen/qrturbo
- **Repository:** https://github.com/timoheimonen/qrturbo
- **Pinned Commit:** `b15a16d814f76ea3d4025e2e4f5e5fdf2dce621b`
- **License:** MIT License
- **Copyright:** Copyright (c) 2025 Timo Heimonen
- **Adopted/Adapted Modules:** Pure client-side RFC 4180 CSV parser with OWASP formula-injection escaping (`packages/qr-engine/src/csv.ts`) and STORE-only ZIP archive writer with CRC32 (`packages/qr-engine/src/zip.ts`).

---

## MIT License Text (Applicable to All Four Upstream Sources)

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
