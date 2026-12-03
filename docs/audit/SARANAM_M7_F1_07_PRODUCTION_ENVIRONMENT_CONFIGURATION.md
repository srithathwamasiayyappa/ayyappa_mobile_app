# SARANAM M7-F.1 — 07: Production Environment Configuration

Reference template: `apps/api/.env.example`.

- **Required Secrets (Server-Side Only)**: `DATABASE_URL`, `JWT_ACCESS_SECRET` (64+ chars), `JWT_REFRESH_SECRET` (64+ chars), `OTP_HMAC_SECRET`, `PRIVATE_DOC_ENCRYPTION_KEY` (64 hex chars), `MSG91_AUTH_KEY`, `FIREBASE_SERVICE_ACCOUNT_JSON`.
- **Required Runtime Config**: `NODE_ENV=production`, `PORT=3000`, `CORS_ORIGINS=https://saranamayyappa.in,https://www.saranamayyappa.in,https://admin.saranamayyappa.in`, `RATE_LIMIT_STORE=redis`, `REDIS_URL=redis://127.0.0.1:6379`, `PRIVATE_DOC_STORAGE_DIR=/home/<CPANEL_USER>/saranam_private_docs`, `MALWARE_SCAN_REQUIRED=true`, `CLAMSCAN_PATH=/usr/bin/clamscan`.
- **Redacted Validation Command**:
  ```bash
  grep -E "^(NODE_ENV|CORS_ORIGINS|RATE_LIMIT_STORE|PRIVATE_DOC_STORAGE_DIR|MALWARE_SCAN_REQUIRED|CLAMSCAN_PATH)=" .env
  awk -F= '/(SECRET|KEY|DATABASE_URL|REDIS_URL)=/{print $1 "=(SET, len=" length($2) ")"}' .env
  ```
