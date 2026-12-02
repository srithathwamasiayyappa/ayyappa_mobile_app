# SARANAM M4-05 — Schedules, Exceptions & Slot Engine Report

- **Timezone:** `Asia/Kolkata` (`IST_OFFSET_MS = 330 * 60 * 1000`).
- **Schedule Types:** `RECURRING_DAILY`, `RECURRING_WEEKDAYS`, `SPECIAL_DATE`.
- **Exceptions:** `CLOSURE`, `CANCELLATION`, `PRIEST_UNAVAILABLE`, `MAINTENANCE`, `FESTIVAL_OVERRIDE` (full-day or `blockedSlotTime`-specific).
- **Slot Generation:** Bounded to max 60 days per request, idempotent via `@@unique([serviceId, slotDate, startTime])`, skips blocked exceptions.
- **Test Verification:** `apps/api/test/m4-pooja-schedules.spec.ts` and `apps/api/test/m4-slot-availability.spec.ts` PASSED.
