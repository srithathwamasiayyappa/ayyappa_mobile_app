# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 3
## 03. Social Account Linking & Provider Security

### Implemented Provider Linking Endpoints (`apps/api/src/modules/auth/auth.controller.ts`)
- `POST /api/v1/auth/link-google`:
  - Requires authenticated `AppUser` + `assertRecentAuthentication(principal.id, sessionId)` (root session family `<= 30 min`).
  - Rejects `dev_` / `dynamic_` / `_payload_` simulated tokens.
  - Validates Google token via `oauth2.googleapis.com/tokeninfo`, issuer (`accounts.google.com` / `https://accounts.google.com`), exact `allowedClientIds` allowlist, and `email_verified === true`.
  - Rejects duplicate ownership (`ConflictException`) if `googleId` or `SocialAuthAccount('GOOGLE', sub)` belongs to another user.
  - Atomically links `appUser.googleId` and upserts `SocialAuthAccount`.
- `POST /api/v1/auth/link-apple`:
  - Requires authenticated `AppUser` + `assertRecentAuthentication`.
  - Verifies RS256 signature against Apple JWKS (`getAppleSigningKey`), issuer `https://appleid.apple.com`, `exp`, and explicit audience allowlist (`in.saranamayyappa.app`, `APPLE_CLIENT_ID`, `APPLE_BUNDLE_ID`, `APPLE_SERVICE_ID`).
  - Preserves Apple private-relay / missing-name returning users via `sub` (`appleId`) lookup.
  - Rejects duplicate ownership (`ConflictException`) without reassigning.

### Website Apple Sign-In Configuration Status
- **Status:** **PARTIAL / BLOCKED** for live Website Apple OAuth until external Apple Developer configuration is provisioned (`APPLE_SERVICE_ID`, verified website domain, and return URL). iOS bundle ID `in.saranamayyappa.app` remains strictly preserved.
