# SARANAM M1-01 — Pre-Implementation Baseline & M0 Corrections

**Branch:** `feature/m1-identity-security-rbac` (branched from `main` @ `7a4e3a2c39d55a66c0ff912f7014d24782be6550`)  
**Scope:** M1-A baseline verification, M0 audit corrections, and read-only production exposure assessment.

---

## 1. M0 Audit Corrections Verified
1. **Prisma Model & Migration Counts:** `apps/api/prisma/schema.prisma` contains **36 models** (corrected from "24" in M0) and **3 migrations** (`20261111000000_add_dynamic_splash_assets`, `20261111010000_add_profile_rashi_nakshatra`, `20261116000000_add_dharma_kartha_models`).
2. **Schema Inspection vs. Live DB Verification:** Live DB `SHOW TABLES` check against `.env` `DATABASE_URL` failed to connect from this workstation (`LIVE_DB_ERROR=ERR`), so live MySQL table parity remains **UNVERIFIED / BLOCKED** from this environment.
3. **Test Auth Policy Correction:** `SARANAM_10_SECURITY_PRIVACY_COMPLIANCE.md` was corrected to require removing all hardcoded auth bypasses from production, staging, and ordinary dev APIs, isolating test doubles strictly to dedicated automated test suites.
4. **TestFlight Build 28 Status:** Build 28 (`1.0.16 (28)`) is a historical pre-M1 candidate and does not certify M1 auth/RBAC changes.

---

## 2. Baseline Build & Type-Check Results (Pre-M1 Edits)
| Package | Command | Result |
| :--- | :--- | :--- |
| `apps/api` | `.\node_modules\.bin\tsc.cmd --noEmit` | **PASS** (exit 0) |
| `apps/mobile` | `.\node_modules\.bin\tsc.cmd --noEmit` | **PASS** (exit 0) |
| `apps/admin-panel` | `.\node_modules\.bin\tsc.cmd --noEmit` | **PASS** (exit 0) |
| `apps/website` | `npm run build` (`vite build`) | **PASS** (exit 0, built in 7.93s) |

---

## 3. Production Exposure Investigation (Read-Only)
- **Check:** `GET https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` (no `Authorization` header)
- **Observed Result:** `HTTP 200` (`PROD_ADMIN_STATS_HTTP=200`).
- **Verdict:** **Production exposure CONFIRMED** for unauthenticated Super Admin endpoints in the currently deployed API.

### Recommended Immediate Production Containment (Manual Ops — Not Auto-Applied)
1. Restrict `/api/v1/admin/*`, `/api/v1/dharma-kartha/admin/*`, and `/api/v1/temples` write methods at the reverse proxy / Apache `.htaccess` / cPanel WAF immediately until M1 is reviewed and deployed.
2. Inspect cPanel/Passenger access logs for unexpected `POST`/`PUT`/`PATCH`/`DELETE` requests on `/admin/*`, `/temples/*`, and `/dharma-kartha/*`.
3. Audit `admin_audit_logs`, `admin_users`, `temples`, and `temple_memberships` for unauthorized changes.
4. Rotate `AdminUser` passwords and `OTP_HMAC_SECRET` / API keys after M1 deployment.
