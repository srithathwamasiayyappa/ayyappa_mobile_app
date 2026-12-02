# SARANAM_M1_11 — Environment Variables & Deployment Checklist

## Required Backend Environment Variables (`apps/api`)
- `JWT_ACCESS_SECRET` (minimum 32 characters; startup fails in `NODE_ENV=production` if missing)
- `JWT_REFRESH_SECRET` (minimum 32 characters; startup fails in `NODE_ENV=production` if missing)
- `OTP_HMAC_SECRET` (required in `NODE_ENV=production`)
- `CORS_ORIGINS` (comma-separated trusted web origins, e.g. `https://saranamayyappa.in,https://www.saranamayyappa.in,https://admin.saranamayyappa.in`)
- `MSG91_AUTH_KEY` (required in production for real SMS OTP delivery)
- `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_WEB_CLIENT_ID` / `GOOGLE_ANDROID_CLIENT_ID` / `GOOGLE_IOS_CLIENT_ID`
- `APPLE_CLIENT_ID` / `APPLE_BUNDLE_ID` (`in.saranamayyappa.app`)

## Pre-Production Rollout Sequence
1. Set all required environment variables on the production server.
2. Execute `apps/api/prisma/migrations/20261202000000_m1_identity_roles_sessions/migration.sql`.
3. Run `backfill_legacy_meta.ts` (idempotent) to populate `UserRole`, `dharmaKarthaStatus`, and `SocialAuthAccount`.
4. Deploy `apps/api`, `apps/admin-panel`, and `apps/website`.
5. Run smoke checks against `/api/v1/health`, `/api/v1/admin/dashboard/stats` (expect `401`), and authenticated login flows.
