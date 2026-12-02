# SARANAM 06 — Auth, Social Login & Role Routing Audit

---

## 1. Current Authentication Mechanisms

| Method | Mobile Implementation | Backend Implementation | Audit Status & Critical Findings |
| :--- | :--- | :--- | :--- |
| **Phone OTP** | `firebasePhoneAuth.ts` + `AuthScreen.tsx` | `POST /auth/send-otp`, `/firebase-phone`, `/register-otp`, `/login-otp` | **PARTIAL / INSECURE:** Hardcoded phone `6302759527` and OTP `'123456'` bypasses in both `firebasePhoneAuth.ts` and `AuthController`/`KeyedOtpManager`. `send-otp` leaks OTP in JSON when `MSG91_AUTH_KEY` is unset. |
| **Google Sign-In** | `firebase.ts` (`@react-native-google-signin/google-signin` v17) | `POST /auth/google` | **PARTIAL:** Configured with `webClientId` + `iosClientId` + new `GoogleService-Info.plist` (`in.saranamayyappa.app`). Expo Go fallback returns synthetic `dynamic_google__payload_...` token. Physical iPhone QA pending on Build 28. |
| **Sign in with Apple** | `AuthScreen.tsx` (`expo-apple-authentication`, `usesAppleSignIn: true`) | `POST /auth/apple` (JWKS verification via `getAppleSigningKey`) | **PARTIAL:** Wired in Build 28; backend logs warning on `aud` mismatch (`APPLE_CLIENT_ID` defaults to `com.saranam.ayyappa` if env unset — should be updated to include `in.saranamayyappa.app`). Physical iPhone QA pending on Build 28. |
| **Session & Tokens** | Stored in `AsyncStorage` (`StorageService`) | No JWT; numeric `userId` or string token | **BROKEN:** No `@nestjs/jwt`, no refresh token rotation, no `JwtAuthGuard`. Backend trusts `x-user-id` / `query.userId` / `body.userId`. |
| **Account Deletion** | `ProfileScreen.tsx` (`POST /users/me/request-deletion`) | `UsersService.requestAccountDeletion` | **PARTIAL:** Works with OTP check, but endpoint is unguarded beyond OTP + `userId`. |

---

## 2. Role Management & Routing Gaps
1. **Role Persistence Gap:** `RoleSelectionScreen.tsx` stores `DEVOTEE` or `DHARMA_KARTHA` locally, but `AuthScreen.tsx` does **not** send `activeRole` during `registerWithOtp`, `loginWithOtp`, `verifyFirebasePhoneToken`, `loginWithGoogle`, or `loginWithApple`.
2. **Dharmakartha Routing:** `ProfileScreen.tsx` switches to `DharmaKarthaDashboardScreen` when `effectiveRole === 'DHARMA_KARTHA'`, regardless of whether the user has an approved temple or a pending/rejected/suspended application.
3. **Dual-Role Support:** `AppUser` + `TempleMembership` already support a devotee managing temples, but `user_roles` table and a server-backed role-switching endpoint are missing.
