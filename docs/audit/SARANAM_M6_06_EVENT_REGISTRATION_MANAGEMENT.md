# SARANAM M6-06 — Event Registration Management

- **Reused Model:** Extended `TempleEvent` with `registrationRequired`, `registrationOpenAt`, `registrationCloseAt`, `maxAttendees`, `reservedAttendees`, `maxPerRegistration`, and `isPaidEvent`.
- **Capacity Safety:** Atomic conditional `templeEvent.updateMany({ where: { id, reservedAttendees: { lte: maxAttendees - participantCount } } })` prevents overbooking; duplicate active registrations per user are rejected (`409`); cancellation releases capacity. Paid event registration remains disabled (`event_paid_registration_enabled = false`).
