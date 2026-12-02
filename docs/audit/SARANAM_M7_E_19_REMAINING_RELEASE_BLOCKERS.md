# SARANAM M7-E — 19: Remaining Release Blockers

1. **P0 — Live Production API Security Exposure**: `https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` and `/api/v1/dharma-kartha/dashboard` still return HTTP `200` `application/json` unauthenticated (**UNRESOLVED** until authorized containment/deployment).
2. **M7-B — Database Migration Rehearsal & Live SQL Verification**: **DEFERRED** by project owner; pending consolidated migrations must be rehearsed and executed before M7-F.
3. **Physical Device QA (Android & iOS)**: **BLOCKED** (0 Android devices/AVDs on workstation; macOS/Xcode required for iOS).
4. **Server Infrastructure Provisioning**: cPanel/Passenger live env secrets (`JWT_*`, `PRIVATE_DOC_ENCRYPTION_KEY`, `PRIVATE_DOC_STORAGE_DIR`, ClamAV `CLAMSCAN_PATH`), cron jobs, and Redis/DB-backed multi-worker rate limiting remain to be provisioned on the host.
5. **Authenticated Super Admin Live QA**: **DEFERRED** until live DB + admin session in M7-B/F.
