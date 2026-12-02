# SARANAM M5-03 — Temple Payment Account Management & Versioning

- **Service:** `apps/api/src/modules/pooja-payments/temple-payment-accounts.service.ts`
- **Features:**
  - Bank account validation (IFSC `^[A-Z]{4}0[A-Z0-9]{6}$`, 9–18 digit account number, confirmation match, masked `XXXX1234` storage + AES-256-GCM encrypted account number).
  - UPI ID validation (`^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z0-9]{2,64}$`) and UPI QR payload verification against configured UPI ID.
  - Immutable versioning: `requestAccountChange` creates `versionNumber + 1` in `SUBMITTED` state without overwriting the currently active `APPROVED` version; existing bookings preserve their destination snapshot.
  - Supporting document upload (`CANCELLED_CHEQUE`, `BANK_CONFIRMATION`, `TRUST_AUTHORIZATION`, etc.) required before submission.
  - Super Admin approval/rejection/suspension (`AdminAuditLog` + `OwnerNotification`).
