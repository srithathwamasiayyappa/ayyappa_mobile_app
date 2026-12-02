# SARANAM M6-08 — QR Check-In & Access Passes

- **Pass Generation (`POST /api/v1/access-passes`):** Issued exclusively for eligible `CONFIRMED` Pooja Bookings, `CONFIRMED` Event Registrations, or `CONFIRMED`/`READY_FOR_PICKUP` Product Reservations. Stores SHA-256 `tokenHash` with zero PII inside the QR token.
- **Check-In (`POST /api/v1/dharma-kartha/temples/:templeId/check-in`):** Enforces temple scope, active status, validity window, and atomic `updateMany({ where: { id, status: 'ACTIVE' }, data: { status: 'CHECKED_IN' } })` to block duplicate QR redemption (`409`).
