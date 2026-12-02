# SARANAM_M1_1_09 — Production Deployment & Legacy Mobile Compatibility Plan

## 1. Environment Variable Audit (No Secret Values Exposed)
| App | Variable | Status in `.env.production` | Required For |
| --- | --- | --- | --- |
| `apps/api` | `DATABASE_URL` | Configured | Prisma MySQL/MariaDB connection |
| `apps/api` | `OTP_HMAC_SECRET` | Configured | KeyedOtpManager HMAC pepper |
| `apps/api` | `GOOGLE_*_CLIENT_ID` | Configured | Google OAuth audience allowlist |
| `apps/api` | `JWT_ACCESS_SECRET` | **MISSING** | >=32 char access JWT signing key (startup fails in prod without it) |
| `apps/api` | `JWT_REFRESH_SECRET` | **MISSING** | >=32 char refresh HMAC key (startup fails in prod without it) |
| `apps/api` | `CORS_ORIGINS` | **MISSING** | Trusted origin allowlist (`https://saranamayyappa.in,https://www.saranamayyappa.in,https://admin.saranamayyappa.in`) |
| `apps/api` | `MSG91_AUTH_KEY` | **MISSING** | Carrier SMS OTP delivery in production |
| `apps/api` | `APPLE_CLIENT_ID` / `APPLE_BUNDLE_ID` | **MISSING** | Strict Apple `aud` (`in.saranamayyappa.app`) |
| `apps/admin-panel` | `NEXT_PUBLIC_API_BASE_URL` | Configured | Admin API base URL |
| `apps/website` | `VITE_API_BASE_URL` | Configured | Website API base URL |
| `apps/mobile` | `EXPO_PUBLIC_API_URL` | Configured | Mobile API base URL |

## 2. Legacy Mobile Compatibility (`app.json` v1.0.16 / TestFlight Build 28)
- Existing distributed builds send `x-user-id` / `?userId=` without `Authorization: Bearer <jwt>` and lack `TokenStore` / `/auth/refresh`.
- Deploying M1 backend will return `401 Unauthorized` on protected routes for legacy builds (public devotional browsing remains `200`).
- **Coordinated Rollout Sequence**:
  1. Immediate production containment of `/admin/*`, `/dharma-kartha/*`, `/users/*` on live server.
  2. Full `mysqldump` backup of production database.
  3. Configure all missing production env secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGINS`, `MSG91_AUTH_KEY`, `APPLE_CLIENT_ID`).
  4. Apply `20261202000000_m1_identity_roles_sessions/migration.sql` + run `backfill_legacy_meta.ts`.
  5. Deploy M1 `apps/api`, `apps/admin-panel`, and `apps/website`.
  6. Release updated M1 mobile build (with explicit user/store approval) and enforce upgrade notice for pre-M1 mobile clients.
  7. Run production smoke checks (`/health` 200, `/admin/dashboard/stats` 401, login/refresh/RBAC).
  8. Rollback: restore pre-M1 Passenger app + execute `rollback.sql` / restore DB backup if critical failure occurs.
