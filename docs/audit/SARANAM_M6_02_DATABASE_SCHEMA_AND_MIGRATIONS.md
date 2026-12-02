# SARANAM M6-02 — Prisma Schema & Pending Migrations

- **Schema File:** `apps/api/prisma/schema.prisma`
- **Migration Folder:** `apps/api/prisma/migrations/20261202050000_m6_products_inventory_events_staff_qr_analytics/` (`migration.sql`, `rollback.sql`)
- **Execution Status:** **NOT EXECUTED** (deferred to M7; registered as Order 6 in `docs/audit/CONSOLIDATED_PENDING_MIGRATIONS.md`).
- **New Models (10):** `ProductCategory`, `TempleProduct`, `TempleInventoryBatch`, `TempleInventoryMovement`, `ProductReservation`, `TempleEventRegistration`, `TempleStaffSchedule`, `TempleAccessPass`, `TempleReview`, `SupportTicketMessage`.
- **Extended Existing Models (3):** `TempleMembership` (`permissionsJson`), `TempleEvent` (capacity & registration window fields), `SupportTicket` (`templeId`, `resourceType`, `resourceId`, `assignedToUserId`).
- **Validation:** `prisma validate` & `prisma generate` PASSED.
