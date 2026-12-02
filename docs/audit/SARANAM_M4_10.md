# SARANAM M4-10 — Security, RBAC & M5 Boundary Verification

- **Authentication & Authorization:**
  - Unauthenticated requests to `/bookings/*`, `/dharma-kartha/*`, `/admin/*` rejected with `401 Unauthorized`.
  - Audience-mismatched user token on `/admin/*` rejected with `401 Unauthorized`.
  - Devotee token on `/dharma-kartha/*` rejected with `403 Forbidden`.
  - Cross-temple Dharmakartha access blocked by `TempleOwnershipGuard` (`403 Forbidden`).
  - Cross-user booking read/cancel/reschedule blocked (`403 Forbidden`).
  - `PRIEST` membership permitted to read bookings and mark `CONFIRMED` bookings `COMPLETED`, blocked from creating/deleting services (`403 Forbidden`).
- **M5/M6 Boundary:**
  - `pooja_paid_booking_enabled` defaults to `false`.
  - Zero payment gateway, UPI QR, bank account, UTR, screenshot, or KYC collection endpoints or fields exist.
- **Test Verification:** `apps/api/test/m4-booking-authorization.spec.ts` PASSED.
