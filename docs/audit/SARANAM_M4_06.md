# SARANAM M4-06 — Transactional Booking Engine & State Machine

- **Atomic Concurrency Control:** `prisma.$transaction` with conditional `templePoojaSlot.updateMany` (`reservedBookings <= bookingCapacity - 1` and `reservedParticipants <= participantCapacity - participantCount`), automatic release of expired `SLOT_HELD` records (`holdExpiresAt < now`), and `idempotencyKey` deduplication.
- **State Machine:** `SLOT_HELD`, `REQUEST_SUBMITTED`, `AWAITING_PAYMENT`, `CONFIRMED`, `RESCHEDULED`, `REJECTED_BY_TEMPLE`, `CANCELLED_BY_DEVOTEE`, `COMPLETED`, `EXPIRED`.
- **M5 Boundary:** Paid bookings stay in `REQUEST_SUBMITTED` or `AWAITING_PAYMENT` (`UNPAID_PENDING_M5`) and cannot be completed (`COMPLETED` requires `CONFIRMED`).
- **Staff Overlap Check:** Rejects assigning a `TempleMembership` to overlapping slots/bookings (`409 Conflict`).
- **Test Verification:** `apps/api/test/m4-booking-engine.spec.ts` and `apps/api/test/m4-booking-state-machine.spec.ts` PASSED.
