# SARANAM M5-09 — Manual Refunds & Payment Disputes

- **Refunds:**
  - `POST /api/v1/bookings/:id/refund-request` gated by `pooja_refunds_enabled`, prevents duplicate active requests (`409`), and caps `requestedAmountInr <= verifiedAmountInr` (`400`).
  - `POST /api/v1/dharma-kartha/temples/:id/refunds/:refundId/evidence` transitions to `EVIDENCE_SUBMITTED` without auto-completing; explicit `REFUND_VERIFIED` review updates payment to `PARTIALLY_REFUNDED` or `REFUNDED`.
- **Disputes:**
  - Devotee dispute creation (`POST /api/v1/bookings/:id/disputes`), Dharmakartha temple-scoped review, and Super Admin dispute resolution (`POST /api/v1/admin/payment-disputes/:id/review`).
