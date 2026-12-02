# SARANAM M4-02 — Prisma Schema & Migration Register

- **Schema File:** `apps/api/prisma/schema.prisma`
- **Migration Folder:** `apps/api/prisma/migrations/20261202030000_m4_pooja_services_and_bookings/` (`migration.sql`, `rollback.sql`)
- **New Models Added:**
  1. `PoojaServiceCategory` (`pooja_service_categories`)
  2. `PoojaServiceTemplate` (`pooja_service_templates`)
  3. `TemplePoojaService` (`temple_pooja_services`)
  4. `TemplePoojaSchedule` (`temple_pooja_schedules`)
  5. `TemplePoojaScheduleException` (`temple_pooja_schedule_exceptions`)
  6. `TemplePoojaSlot` (`temple_pooja_slots`)
  7. `PoojaBooking` (`pooja_bookings`)
  8. `PoojaBookingParticipant` (`pooja_booking_participants`)
  9. `PoojaBookingStatusHistory` (`pooja_booking_status_history`)
- **Validation:** `prisma validate` and `prisma generate` passed. `docs/audit/CONSOLIDATED_PENDING_MIGRATIONS.md` updated as Order 4 (**NOT EXECUTED**).
