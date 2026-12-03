# SARANAM M7-F.1 — 03: Emergency Security Containment (P0)

## 1. Confirmed Live Exposure
- `GET https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` -> HTTP `200` (`application/json`, `3784` bytes, unauthenticated)
- `GET https://backendapis.saranamayyappa.in/api/v1/dharma-kartha/dashboard` -> HTTP `200` (`application/json`, `83` bytes, unauthenticated)

## 2. Exact Proposed Apache Containment (`apache-emergency-containment.conf`)
- **File to Create/Include**: `/etc/apache2/conf.d/userdata/ssl/2_4/<CPANEL_USER>/backendapis.saranamayyappa.in/containment.conf` (and `std/2_4/...` if non-SSL exists).
- **Directive**:
  ```apache
  <IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_URI} ^/api/v1/(admin|dharma-kartha|users/me)(/.*)?$ [NC]
    RewriteRule ^ - [F,L]
  </IfModule>
  ```
- **Preserved Public Routes**: `/api/v1/health`, `/api/v1/temples`, `/api/v1/panchangam`, `/api/v1/festivals`, `/api/v1/slokas`, `/api/v1/categories`, `/api/v1/languages`.
- **Expected Impact**: Legacy Admin & Dharmakartha API calls return `403 Forbidden` until M7-F.3 deploys the M1–M7 JWT-secured backend.
- **Validation, Reload & Verification (Requires Administrator Approval)**:
  ```bash
  /scripts/rebuildhttpdconf && httpd -t && /scripts/restartsrv_httpd
  curl -s -o /dev/null -w "%{http_code}\n" https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats
  # Expected: 403 (never 200)
  ```
- **Rollback**: Remove `containment.conf`, run `/scripts/rebuildhttpdconf && /scripts/restartsrv_httpd`. (Do NOT rollback until M7-F.3 is live.)
- **Status**: **UNRESOLVED** (awaiting administrator execution).
