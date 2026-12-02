# SARANAM_M1_03 — Authentication, OTP, JWT & Refresh Token Rotation

## 1. Removed Vulnerabilities
- Removed universal `'123456'` OTP bypass from `KeyedOtpManager.verify` (`apps/api/src/modules/auth/keyed-otp.manager.ts`), `AuthController.sendOtp`, `registerWithOtp`, `loginWithOtp`, `deleteAccount` (`apps/api/src/modules/auth/auth.controller.ts`), and mobile `FirebasePhoneAuthService` (`apps/mobile/src/services/firebasePhoneAuth.ts`).
- Removed hardcoded test phone `'6302759527'` bypasses and fake `session_token_6302759527_*` token minting.
- Removed raw OTP exposure from `POST /api/v1/auth/send-otp` HTTP responses and logs.
- Removed hardcoded static HMAC pepper fallback in production (`OTP_HMAC_SECRET` required when `NODE_ENV === 'production'`).

## 2. Implemented Session & Token Architecture
- `TokenService` (`apps/api/src/common/security/token.service.ts`):
  - 15-minute signed JWT access tokens (`ACCESS_TOKEN_TTL_SEC = 900`), audience-separated (`saranam-ayyappa-app` vs `saranam-ayyappa-admin`), issuer `saranam-ayyappa-api`.
  - 30-day opaque refresh tokens (`REFRESH_TOKEN_TTL_MS`), stored as HMAC-SHA256 hashes in `UserSession` / `AdminSession`.
  - Single-use refresh rotation with replay detection: reusing a revoked refresh token revokes the entire `sessionFamilyId`.
- Endpoints added/hardened in `AuthController` (`apps/api/src/modules/auth/auth.controller.ts`):
  - `POST /api/v1/auth/refresh` (`@Public()`)
  - `POST /api/v1/auth/logout` (authenticated, revokes current session)
  - `POST /api/v1/auth/logout-all` (authenticated, revokes all user sessions)
  - `POST /api/v1/auth/switch-role` (authenticated, validates entitlement & rotates session)
  - `POST /api/v1/auth/delete-account` (authenticated via `@CurrentUser()`, revokes all user sessions on deletion)
