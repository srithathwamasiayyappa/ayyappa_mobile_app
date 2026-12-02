# SARANAM M7-E — 17: Production Deployment Runbook (NOT EXECUTED)

## 1. Pre-Deployment Gates
- Explicit project owner authorization, release commit SHA, M7-B database migration rehearsal **PASS**, `PRIVATE_DOC_ENCRYPTION_KEY` + `PRIVATE_DOC_STORAGE_DIR` + `CLAMSCAN_PATH` configured, and emergency security containment verified.

## 2. Deployment Sequence
1. Enable temporary maintenance notice / Apache restriction on legacy admin/DK routes.
2. Take full MySQL `mysqldump` + file/config backup.
3. Execute consolidated Prisma migrations (`prisma migrate deploy`) + required backfill scripts.
4. Deploy `apps/api` (`dist/`, `assets/fonts/`, `app.js`, `.env` `chmod 600`) and restart Passenger (`touch tmp/restart.txt`).
5. Verify `/api/v1/health`, confirm `401` on unauthenticated `/api/v1/admin/dashboard/stats` and `/api/v1/dharma-kartha/dashboard`, and confirm paid feature flags remain `false`.
6. Deploy `apps/admin-panel/out` and `apps/website/dist` with Apache security headers & SPA rewrite rules.
7. Coordinate mobile store release (`1.0.16+`) and run M7-G smoke tests.

## 3. Rollback Notes
- Restore previous application artifact + `.env` + MySQL backup if needed; **never** restore known-insecure unauthenticated admin/DK endpoints without Apache containment. MySQL DDL migrations are not transactionally reversible; rely on verified pre-migration `mysqldump`.
