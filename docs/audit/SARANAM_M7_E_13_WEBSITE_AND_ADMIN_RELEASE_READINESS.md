# SARANAM M7-E — 13: Website and Super Admin Release Readiness

- **Website (`apps/website`)**:
  - `npm --prefix apps/website run build` (`vite build`) **PASS** (`1708` modules).
  - `.env.production` & `.env.example` point to `https://backendapis.saranamayyappa.in/api/v1` (zero QA mock `127.0.0.1:4099` references in source or production bundle).
  - SPA fallback `.htaccess` required on Apache so direct URL refreshes (`/my-bookings`, `/dharma-kartha/operations`) serve `index.html`.
- **Super Admin (`apps/admin-panel`)**:
  - `npm --prefix apps/admin-panel run build` (`next build`, static `out/`) **PASS**.
  - `.env.production` & `.env.example` point to `https://backendapis.saranamayyappa.in/api/v1`.
  - Static export contains zero pre-rendered admin data; authenticated modules fetch live data via Bearer JWT (`adminFetch`).
  - Live authenticated admin browser QA remains **DEFERRED** until M7-B/M7-F database & admin session are available.
