# SARANAM M7-F.0 — 09: Website Release Package

- **Archive**: `release-candidate/saranam-m7/website-release.zip`
- **Source**: `apps/website/dist/` (`vite build`, `1708` modules).
- **Apache SPA Config**: `release-candidate/saranam-m7/server-setup/website.htaccess` (`index.html` fallback + `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy: camera=(self), geolocation=(self)`).
- **Production API URL**: `https://backendapis.saranamayyappa.in/api/v1` (no QA mock URLs).
