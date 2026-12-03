# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 2
## 06. Database Schema & Legacy User Compatibility

- **Prisma Schema:** `apps/api/prisma/schema.prisma` (`mobileVerified`, `emailVerified`, `passwordAlgo`, `passwordUpdatedAt`, `appleId` on `AppUser`) — validated via `prisma validate` (exit 0) and generated via `prisma generate` (v6.19.3).
- **Additive Migration (NOT EXECUTED):**
  - `apps/api/prisma/migrations/20261203000000_unified_auth_identity_linking/migration.sql`
  - `apps/api/prisma/migrations/20261203000000_unified_auth_identity_linking/rollback.sql`
- **Consolidated Register Updated:** `docs/audit/CONSOLIDATED_PENDING_MIGRATIONS.md` (Order #7).
- **Dry-Run Legacy Conflict Audit Script:** `apps/api/scripts/audit-legacy-auth-conflicts.ts` (read-only detection for duplicate canonical phones, duplicate emails, social-only users, mobile-without-password users, legacy bcrypt hashes, and unverified phones; not executed on production).
