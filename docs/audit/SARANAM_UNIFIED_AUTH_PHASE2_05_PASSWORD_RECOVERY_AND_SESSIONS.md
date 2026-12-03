# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 2
## 05. Password Recovery and Session Management

### Password Policy & Hashing (`apps/api/src/common/security/password.util.ts`)
- **Policy:** 15–256 characters, spaces & Unicode supported, confirmation check, common password blocklist, no silent trimming or truncation.
- **Hashing:** Asynchronous `crypto.scrypt` (`N=16384, r=8, p=1, keylen=64`) with per-password random 16-byte salt and constant-time comparison; legacy `$2a$`/`$2b$`/`$2y$` bcrypt verification supported and safely upgraded on login when `<= 72` UTF-8 bytes.

### Forgot / Reset Password (`apps/api/src/modules/auth/auth.controller.ts`)
- `POST /api/v1/auth/forgot-password`: Always returns a generic non-enumerating response; sends a dedicated `recovery:mobile:<e164>` or `recovery:email:<email>` OTP only when the account exists, is active, and that contact is verified.
- `POST /api/v1/auth/reset-password`: Validates the recovery-purpose OTP (rejecting mobile-link/email-link/login OTPs), updates `passwordHash`/`passwordAlgo`/`passwordUpdatedAt`, revokes all active `UserSession`s, and requires explicit sign-in (no auto-login).

### Session Management (`apps/api/src/modules/users/users.controller.ts`)
- `GET /api/v1/users/me/sessions` (safe metadata only, no token hashes).
- `DELETE /api/v1/users/me/sessions/:sessionId` (revoke individual session).
- `POST /api/v1/users/me/sessions/logout-all` (revoke all active sessions).
- `POST /api/v1/users/me/change-password` revokes other active sessions (`id != currentSessionId`).
