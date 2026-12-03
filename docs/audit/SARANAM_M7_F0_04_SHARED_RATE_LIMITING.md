# SARANAM M7-F.0 — 04: Shared Rate Limiting

- **Implementation**: Created `apps/api/src/common/security/shared-rate-limit.store.ts` (`SharedRateLimitStore`, `resolveRateLimitMode`) and wired into `SecurityModule` (`ThrottlerModule.forRootAsync`).
- **Modes**:
  - `RATE_LIMIT_STORE=redis` with `REDIS_URL` (atomic TCP RESP `INCR` + `PEXPIRE NX`).
  - `RATE_LIMIT_STORE=database` (requires initialized M7-F.2 schema).
  - **Fail-Closed Production Rule**: `NODE_ENV=production` without `RATE_LIMIT_STORE` (and without `RATE_LIMIT_ALLOW_LOCAL=true`) throws at startup instead of silently falling back to process-local counters.
- **Tests**: Verified in `apps/api/test/m7f0-release-candidate.spec.ts` (fail-closed prod check, missing `REDIS_URL` check, threshold blocking).
