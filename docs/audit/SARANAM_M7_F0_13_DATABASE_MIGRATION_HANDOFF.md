# SARANAM M7-F.0 — 13: Database Migration Handoff

- **Status**: **DEFERRED BY PROJECT OWNER** (0 migrations executed).
- **Pending M1–M6 Migrations** (`apps/api/prisma/migrations/`):
  1. `20261202000000_m1_identity_roles_sessions` (+ `backfill_legacy_meta.ts`)
  2. M2–M6 schema migrations in chronological order (`npx prisma migrate deploy`)
- **Mandatory Rule**: Deploying the new M1–M7 backend requires executing the matching schema migrations after taking a verified `mysqldump` backup.
