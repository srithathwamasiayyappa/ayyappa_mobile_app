# SARANAM M7-E — 09: SSL, CORS and Security Headers

- **CORS (`apps/api/src/main.ts`)**: Rejects unknown origins when `NODE_ENV=production`; defaults to `https://saranamayyappa.in`, `https://www.saranamayyappa.in`, `https://admin.saranamayyappa.in` (or `CORS_ORIGINS`), with `credentials: true` and no wildcard `*`.
- **HTTPS & Browser Camera**: HTTPS is mandatory for `navigator.mediaDevices.getUserMedia` / `BarcodeDetector` QR scanning and Secure Cookies.
- **Recommended Apache Security Headers**:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN` (allows Admin `<iframe>` PDF blob preview on same origin)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(self), geolocation=(self)`
