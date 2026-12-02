# SARANAM_M1_04 — Social Sign-In (Google / Apple / Firebase) & Super Admin Auth

## 1. Social Sign-In Hardening
- **Google (`POST /api/v1/auth/google`)**:
  - Rejects `dev_`, `dynamic_`, and `_payload_` synthetic tokens with `401 Unauthorized`.
  - Verifies Google tokeninfo `iss`, `email_verified`, `sub`, and exact client ID allowlist (`GOOGLE_*_CLIENT_ID`).
  - Links/resolves `SocialAuthAccount` (`provider = 'GOOGLE'`) without silent email-only account merging.
- **Apple (`POST /api/v1/auth/apple`)**:
  - Fails closed if Apple JWKS signing key cannot be resolved (`401 Unauthorized`).
  - Verifies RS256 signature, `iss === 'https://appleid.apple.com'`, and `exp`.
  - Enforces strict audience check against `['in.saranamayyappa.app', APPLE_CLIENT_ID, APPLE_BUNDLE_ID, APPLE_SERVICE_ID]` (previously defaulted to `com.saranam.ayyappa` and only logged a warning).
- **Firebase Phone (`POST /api/v1/auth/firebase-phone`)**:
  - Issues real JWT + refresh sessions via `AuthSessionService`, grants `DEVOTEE` / `DHARMA_KARTHA` roles, and sets `dharmaKarthaStatus = 'PENDING'` for new Dharma Kartha registrations.

## 2. Super Admin Auth Hardening (`apps/api/src/modules/admin/admin.controller.ts`)
- Removed hardcoded `admin@ayyappa.org` / `SwamiyeSaranamAyyappa@2026` dev fallback.
- Replaced in-memory `activeAdminSessions` map with DB-backed `AdminSession` + JWT (`ADMIN_AUDIENCE`) + `POST /api/v1/admin/auth/refresh`.
- Added `POST /api/v1/admin/dharma-karthas/:id/review` for Super Admin approval/rejection/suspension of Dharma Kartha accounts with `AdminAuditLog` recording.
