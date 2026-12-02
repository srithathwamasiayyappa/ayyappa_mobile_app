# SARANAM 12 — Final Acceptance Checklist & QA Matrix

**Note:** All runtime QA items remain **Not Tested** until each milestone is implemented and executed on physical Android and iOS devices.

---

## 1. Pre-Release Technical Gates
- [ ] Verified MySQL backup (`mysqldump`) + tested rollback script before every Prisma migration.
- [ ] Zero unguarded mutation or admin/DK/user endpoints (`JwtAuthGuard` + `RolesGuard` + ownership check).
- [ ] Zero hardcoded OTP (`123456`), test phone (`6302759527`), or dev admin login fallbacks in production.
- [ ] Global `ValidationPipe` and `@nestjs/throttler` active on `apps/api`.
- [ ] Automated API test suite (`*.spec.ts`) covering auth, RBAC, BOLA cross-temple attacks, slot concurrency, and duplicate UTR rejection.
- [ ] Apple App Store & Google Play compliance sign-off documented before enabling any paid booking flow on iOS/Android.
- [ ] Physical iPhone QA (including TestFlight Build 28 launch, Google Sign-In, Apple Sign-In, Phone OTP) and physical Android QA completed.

---

## 2. E2E Functional QA Matrix (45 Required Scenarios — Current Status: Not Tested)

| Test ID | Scenario | Target Milestone | Status |
| :--- | :--- | :--- | :--- |
| QA-01 – QA-09 | Registration (Devotee/DK), Google, Apple (iOS), OTP, duplicate/wrong OTP, session expiry, role switching | M1 | **Not Tested** |
| QA-10 – QA-14 | Unapproved DK denial, temple submission, Super Admin approval, rejected correction, unauthorized update block | M1–M2 | **Not Tested** |
| QA-15 – QA-18 | Nearby discovery (GPS granted & denied/manual), Haversine sorting, full temple profile | M3 | **Not Tested** |
| QA-19 – QA-22 | Pooja availability, INR price breakdown, advance slot reservation, capacity conflict atomicity | M4 | **Not Tested** |
| QA-23 – QA-34 | KYC consent & invalid file rejection, verified bank/UPI display, screenshot upload, duplicate UTR/amount mismatch, payment rejection/approval, booking confirmation, notification, cancellation, manual refund | M5 | **Not Tested** |
| QA-35 – QA-39 | Product management, event publishing, gallery upload, FAQ publishing, temple timings update | M2, M6 | **Not Tested** |
| QA-40 – QA-45 | 5-language display, cross-temple permission attack, account deletion, offline recovery, physical Android & iOS device testing | M1–M7 | **Not Tested** |
