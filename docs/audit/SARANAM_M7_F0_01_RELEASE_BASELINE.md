# SARANAM M7-F.0 — 01: Release Baseline

- **Branch**: `main` (merged from `feature/m1-identity-security-rbac`)
- **Base Commit SHA**: `fdfcf6621caa83156ad6bbe2d368d5a262be73bc` + M7-F.0 local hardening additions (shared rate limit store, CLI cron jobs, ClamAV scanner invocation, release candidate packaging)
- **Proposed Tag Naming**: `v1.0.16-rc1` (only after M7-F.1/M7-F.2 authorization — not tagged automatically)
- **Pending Migrations**: 6 M1–M6 directories under `apps/api/prisma/migrations/` (deferred, not executed).
