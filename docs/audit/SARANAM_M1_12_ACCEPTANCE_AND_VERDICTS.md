# SARANAM_M1_12 — M1 Acceptance Matrix & Final Verdicts

## 1. Automated Test Results
- `npm --prefix apps/api test` (`apps/api/test/m1-security.spec.ts` with mocked Prisma & Firebase Admin):
  - **1 passed suite, 12 passed tests, 0 failed, 0 skipped** (6.504 s).

## 2. Section 20 Acceptance Matrix

| Requirement | Status | Evidence |
| --- | --- | --- |
| Remove universal OTP (`123456`) & `6302759527` bypasses | **PASS** | `keyed-otp.manager.ts`, `auth.controller.ts`, `firebasePhoneAuth.ts`, Jest tests 1.1–1.2 |
| Remove `userId=1` / `x-user-id` trust & `admin@ayyappa.org` dev fallback | **PASS** | `users.controller.ts`, `notifications.controller.ts`, `dharma-kartha.controller.ts`, `admin.controller.ts`, mobile `api.ts` (0 `x-user-id`), website `apiClient.js` |
| Implement JWT + refresh rotation + replay detection | **PASS** | `token.service.ts`, `auth-session.service.ts`, Jest tests 2.1–2.3 |
| Secure social login (Google & strict Apple `aud` `in.saranamayyappa.app`) | **PASS** | `auth.controller.ts`, `firebase.ts`, Jest test 4.1 |
| Global default-deny guards, RBAC, Admin protection & Temple ownership | **PASS** | `security.module.ts`, `guards.ts`, all 14 controllers, Jest tests 3.1–3.5 |
| Account deletion revokes all sessions | **PASS** | `auth.controller.ts`, Jest test 4.2 |
| Global `ValidationPipe`, `@nestjs/throttler`, restricted CORS, upload MIME/size checks | **PASS** | `main.ts`, `security.module.ts`, `splash.controller.ts` |
| Mobile `expo-secure-store`, single-flight refresh, role switching & DK status banner | **PASS** | `tokenStore.ts`, `api.ts`, `AuthScreen.tsx`, `App.tsx`, `DharmaKarthaDashboardScreen.tsx`, `tsc` exit 0 |
| Admin panel Bearer auth + `DharmaKarthaManager` integration | **PASS** | `adminApi.ts`, `page.tsx`, `DharmaKarthaManager.tsx`, `next build` exit 0 |
| Website Bearer auth & DK portal hardening | **PASS** | `apiClient.js`, `AuthPage.jsx`, `DeleteAccountPage.jsx`, DK pages, `vite build` exit 0 |
| Prisma schema, migration, rollback & legacy backfill | **PASS (Schema) / BLOCKED (Live DB)** | `prisma validate` & `generate` exit 0; live DB unreachable from local workstation |
| Live production deployment & live E2E runtime check | **NOT TESTED** | Out of scope (production deployment & EAS/store builds prohibited in M1) |

## 3. Explicit Verdicts

- **M1 IMPLEMENTATION VERDICT: `PASS (CODE & MOCKED SECURITY SUITE VERIFIED; LIVE DB MIGRATION PENDING)`**
  All M1 identity, authentication, JWT/refresh rotation, RBAC, temple ownership, social token verification, admin panel, website, and mobile client security requirements are implemented on `feature/m1-identity-security-rbac`, with 12/12 Jest security tests passing and all 4 apps (`apps/api`, `apps/mobile`, `apps/admin-panel`, `apps/website`) compiling/building cleanly with exit code 0.

- **M1 PRODUCTION RELEASE VERDICT: `BLOCKED (PENDING LIVE DB MIGRATION, PROD ENV SECRETS & AUTHORIZED DEPLOY)`**
  Production currently still serves the pre-M1 codebase (where `GET /api/v1/admin/dashboard/stats` returned HTTP 200 without auth during M1-A discovery). Before releasing M1 to production, an authorized operator must apply the Prisma migration + backfill to the live MySQL/MariaDB database, configure `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `OTP_HMAC_SECRET`, `CORS_ORIGINS`, and OAuth client IDs on the server, and deploy `apps/api`, `apps/admin-panel`, and `apps/website` together.
