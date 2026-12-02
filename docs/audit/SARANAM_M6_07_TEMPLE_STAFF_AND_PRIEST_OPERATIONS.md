# SARANAM M6-07 — Temple Staff & Priest Operations

- **Granular Permissions:** Attached `permissionsJson` (`BOOKING_OPERATOR`, `PAYMENT_VERIFIER`, `INVENTORY_OPERATOR`, `EVENT_COORDINATOR`, `PRIEST`, `CHECKIN_OPERATOR`, `SUPPORT_OPERATOR`, `CONTENT_EDITOR`, `VIEWER`) to `TempleMembership`.
- **Safety Controls:** Non-`OWNER` cannot promote to `OWNER` (`403`); last active `OWNER` cannot be demoted or revoked (`409`).
- **Scheduling:** `TempleStaffSchedule` prevents overlapping shifts/leaves (`409 Conflict`).
