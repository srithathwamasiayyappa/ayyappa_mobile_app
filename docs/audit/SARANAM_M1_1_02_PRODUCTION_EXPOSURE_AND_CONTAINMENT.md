# SARANAM_M1_1_02 — Production Security Exposure & Containment Plan

## 1. Non-Destructive Production Verification (2026-12-02)
- `GET https://backendapis.saranamayyappa.in/api/v1/health` -> **HTTP 200**
- `GET https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` -> **HTTP 200** (**CRITICAL: Unauthenticated Admin exposure on live prod**)
- `GET https://backendapis.saranamayyappa.in/api/v1/dharma-kartha/dashboard` -> **HTTP 200** (**CRITICAL: Unauthenticated DK default `userId=1` exposure on live prod**)
- `GET https://backendapis.saranamayyappa.in/api/v1/users/me/profile` -> **HTTP 400** (missing `userId` query param; legacy unauthenticated `?userId=` pattern active on prod)
- `GET https://backendapis.saranamayyappa.in/api/v1/categories/services` -> **HTTP 200** (legitimate public devotional endpoint)

## 2. Immediate Containment Plan (Requires Admin Authorization)
1. **Immediate Edge Containment (cPanel / Apache `.htaccess` or Cloudflare WAF)**: Block external unauthenticated access to `/api/v1/admin/*`, `/api/v1/dharma-kartha/admin/*`, `/api/v1/dharma-kartha/dashboard`, `/api/v1/dharma-kartha/temples*` (except `/public/*`), `/api/v1/users/*`, and `POST/PUT/DELETE /api/v1/temples*` until M1 backend is deployed. Keep `/api/v1/health`, `/api/v1/categories/*`, `/api/v1/panchangam/*`, `/api/v1/home/*`, `/api/v1/languages`, `/api/v1/master/*`, and `GET /api/v1/temples*` open.
2. **Forensic Log Review**: Preserve and inspect Apache/Passenger access logs for unauthorized `GET/POST/PUT/DELETE` requests to `/api/v1/admin/*`, `/api/v1/temples*`, and `/api/v1/auth/delete-account`.
3. **Database Audit**: Inspect `admin_audit_logs`, `admin_users`, `app_users`, and `temples` for unexpected mutations or unauthorized accounts.
4. **Credential & Session Rotation**: Rotate DB credentials, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `OTP_HMAC_SECRET`, and Admin passwords upon M1 deployment.
5. **Rollback**: Keep a full pre-M1 cPanel archive + `mysqldump` backup to revert Passenger app and run `rollback.sql` if needed.
