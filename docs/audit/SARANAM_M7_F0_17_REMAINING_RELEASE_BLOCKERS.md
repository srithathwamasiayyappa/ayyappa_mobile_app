# SARANAM M7-F.0 — 17: Remaining Release Blockers

1. **P0 — Live Production API Security Exposure**: Still returns HTTP `200` unauthenticated on `backendapis.saranamayyappa.in` until emergency Apache containment (`M7-F.1`) or full M7-F deployment.
2. **P0 — M1–M6 Database Schema Execution**: **DEFERRED** by project owner (`M7-F.2`).
3. **P0 — Server Provisioning & Secrets**: `JWT_*`, `PRIVATE_DOC_ENCRYPTION_KEY`, `PRIVATE_DOC_STORAGE_DIR`, `REDIS_URL`, `CLAMSCAN_PATH`, and cPanel cron setup pending `M7-F.1`.
4. **P1 — Physical Android & iOS Runtime QA**: **BLOCKED** (0 Android devices/AVDs on workstation; macOS/Xcode required for iOS).
5. **P1 — Backup/Restore & Live Auth QA**: Pending `M7-F.2` / `M7-G`.
