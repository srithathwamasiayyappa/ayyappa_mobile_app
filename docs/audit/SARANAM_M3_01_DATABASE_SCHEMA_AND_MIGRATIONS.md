# SARANAM_M3_01 — Database Schema & Pending Migrations

- **Prisma Schema (`apps/api/prisma/schema.prisma`)**:
  - Reused `Temple.latitude` and `Temple.longitude`; added `templeType`, `coordinateVerified`, `isFeatured`, `translationsJson`, and bounding-box/discovery indexes (`[status, isVerified]`, `[latitude, longitude]`, `[city, state]`).
  - Added `TempleFavorite` (`@@unique([userId, templeId])`, `onDelete: Cascade`).
  - Added `TempleVerificationDocument` (private trustee verification document metadata).
- **Migration & Rollback**: `apps/api/prisma/migrations/20261202020000_m3_discovery_and_favorites/{migration.sql,rollback.sql}`.
- **Verification**: `prisma validate` & `prisma generate` **PASS**; DB execution **DEFERRED** per [CONSOLIDATED_PENDING_MIGRATIONS.md](file:///c:/Users/THATIPALLY%20VINOD/OneDrive/Desktop/Ayyappa/docs/audit/CONSOLIDATED_PENDING_MIGRATIONS.md).
