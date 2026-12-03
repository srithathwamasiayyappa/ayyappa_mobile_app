# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 3
## 04. Legacy User & Password Compatibility

### Legacy Bcrypt Upgrade Safety Fix (Phase 3)
- Removed the Phase 2 silent `bcrypt` -> `scrypt` auto-upgrade from `loginWithPassword`.
- Rationale: Input length (`<= 72` UTF-8 bytes) cannot prove a legacy bcrypt hash was not originally created from a truncated `> 72`-byte password.
- Legacy `bcrypt` users continue to authenticate seamlessly via `verifyPassword` (`bcrypt.compare`) without disruption, and upgrade safely to `scrypt` only when they explicitly set a new password via `change-password` or `reset-password`.

### Database Migration & Conflict Audit (NOT EXECUTED)
- Prepared migration: `apps/api/prisma/migrations/20261203000000_unified_auth_identity_linking/migration.sql` + `rollback.sql`.
- Dry-run conflict script: `apps/api/scripts/audit-legacy-auth-conflicts.ts`.
- Consolidated register: `docs/audit/CONSOLIDATED_PENDING_MIGRATIONS.md` (Order #7, **NOT EXECUTED**).
