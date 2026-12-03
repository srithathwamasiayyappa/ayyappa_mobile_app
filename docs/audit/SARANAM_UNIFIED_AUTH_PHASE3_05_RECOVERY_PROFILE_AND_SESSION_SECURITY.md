# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 3
## 05. Recovery, Profile & Session Security

### Recent Authentication Across Refresh Rotation (Phase 3 Fix)
- `AuthSessionService.assertRecentAuthentication` (`apps/api/src/modules/auth/auth-session.service.ts`) and `UsersService.unlinkProvider` (`apps/api/src/modules/users/users.service.ts`) now resolve the **earliest** `UserSession` (`orderBy: { createdAt: 'asc' }`) in `sessionFamilyId`.
- Refresh-token rotation (`TokenService.rotateUserRefreshToken`) creates a successor session in the same `sessionFamilyId`, so refreshing an access token does **not** renew the 30-minute recent-authentication window.

### Password Recovery & Session Revocation
- `POST /api/v1/auth/forgot-password` is non-enumerating and sends purpose-bound challenges (`recovery:mobile:` / `recovery:email:`) only for verified contacts.
- `POST /api/v1/auth/reset-password` enforces purpose separation, single-use OTP consumption (replay rejected), revokes all active `UserSession`s, and requires explicit sign-in.
- `POST /api/v1/users/me/change-password` revokes other active `UserSession`s (`id != currentSessionId`).
- `GET /api/v1/users/me/sessions`, `DELETE /api/v1/users/me/sessions/:sessionId`, and `POST /api/v1/users/me/sessions/logout-all` allow granular and full session revocation without exposing refresh token hashes.

### Website Session Storage Note
- Website stores `sa-access-token` and `sa-refresh-token` via `apiClient.js` (`saveWebsiteSession` / `clearWebsiteSession`) with zero raw-password storage. Moving refresh tokens to `HttpOnly; Secure; SameSite` cookies remains a production-hardening deployment item once backend/website domain CORS and CSRF alignment are finalized.
