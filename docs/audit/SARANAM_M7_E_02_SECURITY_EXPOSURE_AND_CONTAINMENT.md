# SARANAM M7-E — 02: Security Exposure and Containment

## 1. Non-Destructive Live Exposure Verification
- **Target**: `https://backendapis.saranamayyappa.in`
- **Observed HTTP Status & Headers (Read-Only)**:
  - `GET /api/v1/health` -> `200`, `application/json; charset=utf-8` (`133` bytes)
  - `GET /api/v1/admin/dashboard/stats` -> **`200`**, `application/json; charset=utf-8` (`3784` bytes, unauthenticated)
  - `GET /api/v1/dharma-kartha/dashboard` -> **`200`**, `application/json; charset=utf-8` (`83` bytes, unauthenticated)
- **Conclusion**: Confirmed live pre-M1 backend exposure remains **UNRESOLVED** in production. (Note: no data was enumerated or downloaded; exposure != confirmed exploitation.)

## 2. Immediate Containment Plan (For Administrator Approval — NOT Applied)
1. **Apache `.htaccess` / VirtualHost Temporary Deny** on `backendapis.saranamayyappa.in` for unauthenticated admin/DK/user prefixes until M1+ backend is deployed:
   - Restrict `/api/v1/admin/*` and `/api/v1/dharma-kartha/*` (or require IP allowlist for `/api/v1/admin/*`) at Apache layer if emergency containment is approved prior to M7-F.
   - Preserve public devotional routes (`/api/v1/health`, `/api/v1/temples`, `/api/v1/panchangam`, `/api/v1/festivals`, `/api/v1/slokas`, `/api/v1/categories`, `/api/v1/languages`).
2. **Audit Access Logs**: Inspect `/usr/local/apache/domlogs/backendapis.saranamayyappa.in*` for unauthorized hits to `/api/v1/admin/*` and `/api/v1/dharma-kartha/*`.
3. **Recovery**: Replace pre-M1 build with M1–M7 JWT/RBAC-protected `apps/api` during coordinated M7-F deployment.
