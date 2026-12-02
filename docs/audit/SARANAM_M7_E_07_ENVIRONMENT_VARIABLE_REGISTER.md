# SARANAM M7-E — 07: Environment Variable Register

Safe `.env.example` templates created (no secrets): `apps/api/.env.example`, `apps/website/.env.example`, `apps/admin-panel/.env.example`, `apps/mobile/.env.example`.

| Variable | App | Required | Secret | Validation / Failure Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `NODE_ENV` | API | Yes | No | `production` enables strict CORS & fail-closed encryption |
| `PORT` | API | Yes | No | Passenger / Express port (`3000`) |
| `DATABASE_URL` | API | Yes | Yes | MySQL connection string (`prisma validate` / boot) |
| `JWT_ACCESS_SECRET` | API | Yes | Yes | 64+ chars; missing in prod must fail boot/auth |
| `JWT_REFRESH_SECRET` | API | Yes | Yes | 64+ chars; distinct from access secret |
| `OTP_HMAC_SECRET` | API | Yes | Yes | HMAC key for OTP hashing |
| `PRIVATE_DOC_ENCRYPTION_KEY` | API | Yes | Yes | >=32 chars; throws `500` in prod if missing |
| `PRIVATE_DOC_STORAGE_DIR` | API | Yes | No | Path outside `public_html` (`chmod 700`) |
| `MALWARE_SCAN_REQUIRED` / `CLAMSCAN_PATH` | API | Yes | No | `true` + valid scanner path; else `503` on upload |
| `CORS_ORIGINS` | API | Yes | No | Explicit comma-separated HTTPS origins |
| `GOOGLE_*_CLIENT_ID`, `APPLE_CLIENT_ID`, `MSG91_AUTH_KEY`, `FIREBASE_SERVICE_ACCOUNT_JSON` | API | Provider-dep | Mixed | Required for real OAuth/OTP/Push |
| `VITE_API_BASE_URL`, `VITE_API_ORIGIN` | Website | Yes | No | `https://backendapis.saranamayyappa.in/api/v1` |
| `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_API_ORIGIN` | Admin | Yes | No | `https://backendapis.saranamayyappa.in/api/v1` |
| `EXPO_PUBLIC_API_URL` | Mobile | Yes | No | `https://backendapis.saranamayyappa.in/api/v1` |
