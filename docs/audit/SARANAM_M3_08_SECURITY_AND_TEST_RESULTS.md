# SARANAM_M3_08 — Security & Automated Test Results

## 1. Executed Test Suites (`npm --prefix apps/api test`)
- **Result**: **PASS — 7 suites passed, 27 tests passed, 0 failed, 0 skipped** (33.285 s).
- **Qualification**: All suites use mocked/in-memory Prisma and mocked `firebase-admin` because DB migration execution is deferred to M7.

| Suite | Tests | Result | Coverage |
| --- | --- | --- | --- |
| `test/m1-security.spec.ts` | 12 | **PASS** | OTP bypass removal, JWT aud/iss/exp, refresh replay, guards, Apple/Google rejection, account deletion revocation |
| `test/m1-http.e2e-spec.ts` | 6 | **PASS** | HTTP `ValidationPipe` mass-assignment, register->refresh->replay, RBAC, BOLA, upload signature |
| `test/m2-temple-management.spec.ts` | 2 | **PASS** | Announcements, FAQs, Facilities/Visitor Info, full-profile sync, staff hierarchy, revocation, BOLA |
| `test/m2-temple-gap-closure.spec.ts` | 2 | **PASS** | Admin->Owner escalation block, last-Owner protection, private PDF/EXE document upload validation |
| `test/m3-temple-discovery.spec.ts` | 3 | **PASS** | Haversine 0 km & pair distance, invalid lat/lng/radius 400, unapproved/missing-coords exclusion, nearest-first + pagination |
| `test/m3-public-temple-profile.spec.ts` | 1 | **PASS** | Public full-profile specialHours, facilities, announcements, FAQs, no private doc leakage |
| `test/m3-favorite-temples.spec.ts` | 1 | **PASS** | 401 unauth rejection, duplicate favorite idempotency, cross-user isolation, delete |
