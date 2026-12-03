# SARANAM M7-F.0 — 07: Production Environment Register

Consolidated templates (no secrets): `apps/api/.env.example`, `apps/website/.env.example`, `apps/admin-panel/.env.example`, `apps/mobile/.env.example`.

- **Mandatory Backend Secrets**: `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `OTP_HMAC_SECRET`, `PRIVATE_DOC_ENCRYPTION_KEY` (>=32 chars).
- **Storage & Security**: `PRIVATE_DOC_STORAGE_DIR`, `MALWARE_SCAN_REQUIRED=true`, `CLAMSCAN_PATH=/usr/bin/clamscan`, `RATE_LIMIT_STORE=redis`, `REDIS_URL`, `JOBS_LOCK_FILE`, `CORS_ORIGINS`.
- **Frontend URLs**: `https://backendapis.saranamayyappa.in/api/v1` (zero localhost QA URLs).
