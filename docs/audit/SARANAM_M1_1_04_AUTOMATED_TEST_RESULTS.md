# SARANAM_M1_1_04 — Automated Test Results

## 1. Executed Suites (`npm --prefix apps/api test`)
- **Result**: **PASS — 2 suites passed, 18 tests passed, 0 failed, 0 skipped** (8.303 s).
- **Important Qualification**: Both suites run against mocked/in-memory stateful Prisma doubles and mocked `firebase-admin`; live MySQL transactions and live Google/Apple network verification remain **BLOCKED** / **NOT TESTED**.

## 2. Suite Breakdown
1. `apps/api/test/m1-security.spec.ts` (**12/12 PASS**):
   - OTP `'123456'` & `'6302759527'` bypass/cooldown removal.
   - User/Admin JWT issuance, audience isolation, refresh rotation & replay family revocation.
   - Default-deny `JwtAuthGuard`, `@Public()` allowlist, `RolesGuard`, `TempleOwnershipGuard` cross-temple BOLA, `@AdminOnly()` metadata.
   - Synthetic Google token rejection, wrong-audience Apple JWT rejection, account deletion session revocation.
2. `apps/api/test/m1-http.e2e-spec.ts` (**6/6 PASS** via NestJS `INestApplication` + `ValidationPipe` + `supertest`):
   - Public endpoints (`/api/v1/health`, `/api/v1/panchangam/locations`, `/api/v1/temples`) return `200` without auth.
   - Protected routes (`/users/me/profile`, `/dharma-kartha/dashboard`, `/admin/dashboard/stats`, `POST /temples`) return `401` without auth.
   - Mass-assignment rejection (`dharmaKarthaStatus: 'APPROVED'` on `/auth/register-otp`) returns `400` via `forbidNonWhitelisted: true`.
   - Full register -> JWT profile (ignoring spoofed `?userId=20`) -> refresh rotation -> replay `401` -> family revocation `401`.
   - RBAC (`401`/`403`), cross-temple BOLA (`200` own vs `403` other), rejected DK denial (`403`), and executable (`MZ`) upload signature rejection (`400`).
