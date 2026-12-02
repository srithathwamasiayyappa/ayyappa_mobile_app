# SARANAM_M1_08 — Production Exposure & Containment Status

## 1. Read-Only Production Exposure Check
- During M1-A baseline discovery, `GET https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` returned HTTP `200` without authentication.
- This confirms the currently deployed production backend predates M1 security hardening.

## 2. Containment & Deployment Constraints
- No production deployment was performed during M1 (explicitly prohibited by task scope).
- All M1 security fixes are isolated on branch `feature/m1-identity-security-rbac`.
- **Required before production release**:
  1. Configure `JWT_ACCESS_SECRET` (>= 32 chars), `JWT_REFRESH_SECRET` (>= 32 chars), `OTP_HMAC_SECRET`, `CORS_ORIGINS`, `GOOGLE_*_CLIENT_ID`, and `APPLE_CLIENT_ID` (`in.saranamayyappa.app`) on production.
  2. Apply `apps/api/prisma/migrations/20261202000000_m1_identity_roles_sessions/migration.sql` and run `backfill_legacy_meta.ts` against the production DB.
  3. Deploy the M1 API, Admin Panel, and Website builds together, and verify `GET /api/v1/admin/dashboard/stats` returns `401 Unauthorized` without a valid Admin Bearer JWT.
