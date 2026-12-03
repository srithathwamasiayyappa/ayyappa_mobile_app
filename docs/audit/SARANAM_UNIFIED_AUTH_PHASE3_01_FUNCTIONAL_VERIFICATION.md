# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 3
## 01. Functional Verification Summary

- **Branch:** `feature/unified-auth-account-linking`
- **Frozen M1–M7 Baseline:** `fdfcf6621caa83156ad6bbe2d368d5a262be73bc`
- **Preserved App Identifiers:** `com.saranam.ayyappa` (Android), `in.saranamayyappa.app` (iOS)

### Functional Journeys Verified (Mocked Backend + Isolated Headless Browser)
1. **New Mobile Registration & Account Completion:** Phone normalization (`phone.util.ts`), OTP verification, `CompleteAccountScreen.tsx` / `/complete-account` (`CompleteAccountPage.jsx`), 15–256 char passphrase setup, role preference (`DEVOTEE` / `DHARMA_KARTHA` -> `PENDING_ONBOARDING` only).
2. **Existing Mobile User with Password (No Repeated OTP):** Non-enumerating `POST /api/v1/auth/mobile/continue` + `POST /api/v1/auth/login-password` authenticates directly without issuing an OTP.
3. **Existing Mobile User without Password:** Authenticates via OTP, receives `accountCompletion.needsCompletion`, creates 15+ char passphrase via `POST /api/v1/auth/create-password` (requiring recent authentication).
4. **Verified Email + Password Login:** `POST /api/v1/auth/login-email-password` verified on Backend, Website (`AuthPage.jsx`), and Mobile (`api.ts`); unverified emails are rejected with `UnauthorizedException`.
5. **Social Users & Account Linking:** Authenticated `POST /api/v1/auth/link-google` and `POST /api/v1/auth/link-apple` added with fail-closed token verification, recent-authentication checks, and duplicate-owner `ConflictException`.
