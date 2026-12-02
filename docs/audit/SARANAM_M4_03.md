# SARANAM M4-03 — Backend API & RBAC Architecture

- **Module:** `apps/api/src/modules/pooja-bookings/` (`pooja-bookings.module.ts`, `pooja-bookings.controller.ts`, `pooja-catalog.service.ts`, `pooja-booking.service.ts`, `pooja-feature-flags.service.ts`, `dto/pooja-booking.dto.ts`)
- **Controllers & Guards:**
  - `PoojaPublicController`: `@Public()` endpoints for categories, feature flags, published services on approved/published temples, availability, and slots.
  - `BookingsController`: JWT-authenticated devotee endpoints (`POST /bookings/quote`, `POST /bookings/hold`, `POST /bookings`, `GET /bookings/me`, `GET /bookings/:id`, `POST /bookings/:id/cancel-request`, `POST /bookings/:id/reschedule-request`).
  - `DharmaKarthaPoojaController`: `@Roles('DHARMA_KARTHA')`, `TempleOwnershipGuard`, `@TempleAccess(...)` role matrix for service CRUD, schedules, exceptions, slot generation, booking approval/rejection, staff assignment, completion, and analytics.
  - `AdminPoojaController`: `@AdminOnly()` endpoints for master categories, templates, temple service moderation, booking monitor, audit history, and feature flags.
