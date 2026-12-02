# SARANAM M5-02 — Database Schema & Pending Migrations

- **Schema File:** `apps/api/prisma/schema.prisma`
- **Migration Folder:** `apps/api/prisma/migrations/20261202040000_m5_kyc_payment_accounts_reconciliation/` (`migration.sql`, `rollback.sql`)
- **Execution Status:** **NOT EXECUTED** (deferred to M7; registered in `docs/audit/CONSOLIDATED_PENDING_MIGRATIONS.md`).
- **New Models Added (13):** `TemplePaymentAccount`, `TemplePaymentAccountVersion`, `TemplePaymentAccountDocument`, `VerificationPolicy`, `UserIdentityVerification`, `UserVerificationDocument`, `PrivateDocumentAccessLog`, `PoojaBookingPayment`, `BookingPaymentSubmission`, `PaymentStatusHistory`, `BookingReceipt`, `BookingRefund`, `PaymentDispute`.
- **Additive Fields on `PoojaBooking`:** `paymentDeadlineAt`, `reviewDeadlineAt`, `paymentAccountVersionId`, `paymentDestinationSnapshotJson`, `kycVerificationId`.
- **Legacy Backfill Prepared:** Normalizes `UNPAID_PENDING_M5` to `AWAITING_PAYMENT` in `migration.sql`.
- **Validation:** `prisma validate` and `prisma generate` PASSED.
