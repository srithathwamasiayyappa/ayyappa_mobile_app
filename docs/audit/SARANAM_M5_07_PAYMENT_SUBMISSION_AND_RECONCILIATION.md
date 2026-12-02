# SARANAM M5-07 — Payment Submission & Manual Reconciliation

- **Submission (`POST /api/v1/bookings/:id/payment-evidence`):**
  - Validates ownership, `evidenceConfirmed`, idempotency key, amount, normalized transaction reference, and encrypted screenshot/PDF storage.
  - Flags `AMOUNT_MISMATCH`, `LATE_PAYMENT_REVIEW`, and `DUPLICATE_REFERENCE` without auto-confirming.
- **Reconciliation (`POST /api/v1/dharma-kartha/temples/:templeId/payment-verifications/:paymentId/approve`):**
  - Restricted to `OWNER` / `ADMINISTRATOR` (`VIEWER` and `EDITOR` blocked).
  - Requires `confirmedFundsReceived: true`, `receivedAmountInr >= expectedAmountInr`, `reconciliationRef`, and `reconciliationDate`.
  - Rejects duplicate settlement of the same transaction reference across other bookings (`409 Conflict`).
