# SARANAM_M1_02 — Database Schema, Migrations, Backfill & Rollback

## 1. Schema Changes (`apps/api/prisma/schema.prisma`)
- **`Role` (`roles`)**: Normalized role catalog (`DEVOTEE`, `DHARMA_KARTHA`).
- **`UserRole` (`user_roles`)**: Many-to-many role assignments with `status`, `assignmentSource`, `grantedAt`, `revokedAt`.
- **`UserSession` (`user_sessions`)**: Refresh token session registry (`id` UUID, `userId`, `refreshTokenHash` HMAC-SHA256, `sessionFamilyId`, `deviceName`, `platform`, `expiresAt`, `revokedAt`, `replacedBySessionId`).
- **`AdminSession` (`admin_sessions`)**: Super Admin refresh/session registry (`id` UUID, `adminId`, `refreshTokenHash`, `sessionFamilyId`, `expiresAt`, `revokedAt`, `replacedBySessionId`).
- **`SocialAuthAccount` (`social_auth_accounts`)**: Verified OAuth identity links (`provider`, `providerSubject`, `verifiedEmail`, `lastLoginAt`) with `@@unique([provider, providerSubject])`.
- **`AppUser.dharmaKarthaStatus`**: Explicit approval state (`NONE`, `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED`).

## 2. Migration, Rollback & Legacy Backfill
- Forward migration: `apps/api/prisma/migrations/20261202000000_m1_identity_roles_sessions/migration.sql`
- Rollback script: `apps/api/prisma/migrations/20261202000000_m1_identity_roles_sessions/rollback.sql`
- Idempotent backfill script: `apps/api/prisma/migrations/20261202000000_m1_identity_roles_sessions/backfill_legacy_meta.ts`

## 3. Verification Status
- `npx prisma validate`: **PASS**
- `npx prisma generate`: **PASS**
- Live MySQL/MariaDB migration execution: **BLOCKED** (local workstation cannot reach live DB; must be executed via authorized DB connection before production rollout).
