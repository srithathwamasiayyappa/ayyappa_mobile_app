# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 3
## 06. Requirement-to-Test Traceability Matrix (60 Scenarios)

| ID | Scenario | Implementation File | Test / Verification | Type | Result | Remaining Dependency |
| --- | --- | --- | --- | --- | --- | --- |
| UA-01 | New mobile registration | `auth.controller.ts` | `m1-http.e2e-spec.ts` / `unified-auth.spec.ts` | Mocked DB / HTTP | PASS (MOCKED) | Live MySQL + MSG91/Firebase |
| UA-02 | Existing mobile account resolution | `auth.controller.ts` | `unified-auth.spec.ts` (`3. Non-Enumerating...`) | Mocked DB | PASS (MOCKED) | Live MySQL |
| UA-03 | Mobile number normalization | `phone.util.ts` | `unified-auth.spec.ts` (`normalizes Indian 10-digit...`) | Unit | PASS | None |
| UA-04 | Invalid phone rejection | `phone.util.ts` | `unified-auth.spec.ts` (`rejects malformed...`) | Unit | PASS | None |
| UA-05 | Mobile/password success | `auth.controller.ts` | `unified-auth.spec.ts` (`authenticates existing user...`) | Mocked DB | PASS (MOCKED) | Live MySQL |
| UA-06 | Incorrect password rejection | `auth.controller.ts` | `unified-auth.spec.ts` (`rejects wrong password...`) | Mocked DB | PASS (MOCKED) | None |
| UA-07 | Unverified mobile login rejection | `auth.controller.ts` | `auth.controller.ts` (`loginWithPassword` + `mobileVerified`) | Code Review | CODE COMPLETE | Live DB backfill |
| UA-08 | Email/password success | `auth.controller.ts` | `unified-auth.spec.ts` (`supports verified email+password...`) | Mocked DB | PASS (MOCKED) | Live MySQL |
| UA-09 | Unverified email login rejection | `auth.controller.ts` | `unified-auth.spec.ts` (`rejects unverified email...`) | Mocked DB | PASS (MOCKED) | None |
| UA-10 | Account-disabled login rejection | `auth.controller.ts` | `m1-security.spec.ts` / `auth.controller.ts` | Mocked DB | PASS (MOCKED) | None |
| UA-11 | Generic non-enumerating login errors | `auth.controller.ts` | `unified-auth.spec.ts` (`returns identical non-enumerating...`) | Mocked DB | PASS (MOCKED) | None |
| UA-12 | Existing user without password | `auth.controller.ts` | `unified-auth.spec.ts` (`rejects wrong password or passwordless...`) | Mocked DB | PASS (MOCKED) | None |
| UA-13 | OTP login followed by password creation | `auth.controller.ts`, `CompleteAccountScreen.tsx` | `auth.controller.ts` (`createPassword`) + Mobile/Web UI | Code + Browser QA | PASS (MOCKED) | Live E2E |
| UA-14 | Password login without unnecessary OTP | `auth.controller.ts`, `AuthPage.jsx`, `AuthScreen.tsx` | `unified-auth.spec.ts` + `phase3-browser-qa.mjs` | Mocked + Browser | PASS (MOCKED) | Physical device QA |
| UA-15 | New Google account | `auth.controller.ts` | `m1-security.spec.ts` / `auth.controller.ts` | Code Review | DEFERRED | Live Google OAuth |
| UA-16 | Returning Google account | `auth.controller.ts`, `auth-session.service.ts` | `authSessionService.findUserBySocialAccount` | Code Review | DEFERRED | Live Google OAuth |
| UA-17 | New Apple account | `auth.controller.ts` | `auth.controller.ts` (`appleAuth`) | Code Review | DEFERRED | Live Apple Sign-In |
| UA-18 | Returning Apple without repeated email | `auth.controller.ts` | `appleAuth` (`appleId` / `sub` lookup) | Code Review | DEFERRED | Live Apple Sign-In |
| UA-19 | Apple private relay handling | `auth.controller.ts` | `appleAuth` (`sub` authoritative lookup) | Code Review | DEFERRED | Live Apple Sign-In |
| UA-20 | Unverified social email rejection | `auth.controller.ts` | `googleAuth` (`email_verified === false`) | Code Review | CODE COMPLETE | Live Google OAuth |
| UA-21 | Invalid provider token rejection | `auth.controller.ts` | `unified-auth.spec.ts` (`rejects mock tokens on linkGoogleAccount`) | Unit / Mocked | PASS (MOCKED) | Live provider JWKS |
| UA-22 | Invalid audience rejection | `auth.controller.ts` | `googleAuth` / `appleAuth` / `linkGoogleAccount` / `linkAppleAccount` | Code Review | CODE COMPLETE | Live provider tokens |
| UA-23 | Existing-account linking after auth | `auth.controller.ts` | `linkGoogleAccount` / `linkAppleAccount` | Mocked + Code | PASS (MOCKED) | Live provider tokens |
| UA-24 | Duplicate provider identity rejection | `auth.controller.ts` | `unified-auth.spec.ts` (`rejects duplicate Google identity...`) | Mocked DB | PASS (MOCKED) | Live MySQL unique index |
| UA-25 | No auto-merge based solely on email | `auth.controller.ts`, `users.service.ts` | `linkGoogleAccount`, `verifyAndLinkEmail` | Code Review | CODE COMPLETE | Live DB |
| UA-26 | Concurrent account-linking protection | `schema.prisma`, `users.service.ts` | Prisma `@unique` on `phoneNumber`, `email`, `googleId`, `appleId` | Schema | PREPARED | Live MySQL migration |
| UA-27 | Minimum password length (15 chars) | `password.util.ts` | `unified-auth.spec.ts` (`enforces minimum 15 characters...`) | Unit | PASS | None |
| UA-28 | Maximum password length (256 chars) | `password.util.ts` | `validatePasswordPolicy` | Unit | CODE COMPLETE | None |
| UA-29 | Password confirmation mismatch | `password.util.ts` | `unified-auth.spec.ts` (`rejects mismatched...`) | Unit | PASS | None |
| UA-30 | Password hashing & verification (scrypt) | `password.util.ts` | `unified-auth.spec.ts` (`distinguishes characters beyond byte 72`) | Unit | PASS | None |
| UA-31 | Legacy bcrypt verification | `password.util.ts` | `unified-auth.spec.ts` (`verifies legacy bcrypt hashes seamlessly`) | Unit | PASS | None |
| UA-32 | Safe legacy hash handling (no truncation upgrade) | `auth.controller.ts` | `unified-auth.spec.ts` (`preserves legacy bcrypt login compatibility...`) | Mocked DB | PASS (MOCKED) | None |
| UA-33 | Malformed hash rejection | `password.util.ts` | `verifyPassword` safe parsing | Unit | CODE COMPLETE | None |
| UA-34 | Incorrect current password | `users.service.ts` | `changeUserPassword` | Code Review | CODE COMPLETE | None |
| UA-35 | Forgot password initiation (non-enumerating) | `auth.controller.ts` | `unified-auth.spec.ts` (`forgotPassword`) | Mocked DB | PASS (MOCKED) | Live SMS/Email |
| UA-36 | Valid recovery challenge | `auth.controller.ts` | `unified-auth.spec.ts` (`resetPassword`) | Mocked DB | PASS (MOCKED) | None |
| UA-37 | Expired recovery challenge | `keyed-otp.manager.ts` | `KeyedOtpManager.verify` TTL check | Unit | CODE COMPLETE | None |
| UA-38 | Recovery challenge replay rejection | `keyed-otp.manager.ts`, `auth.controller.ts` | `unified-auth.spec.ts` (`prevents reuse (replay)...`) | Mocked DB | PASS (MOCKED) | None |
| UA-39 | Wrong-purpose OTP rejection | `auth.controller.ts` | `unified-auth.spec.ts` (`Wrong-purpose OTP...must fail`) | Mocked DB | PASS (MOCKED) | None |
| UA-40 | Session revocation after password reset | `auth.controller.ts` | `unified-auth.spec.ts` (`revokes active sessions on password reset`) | Mocked DB | PASS (MOCKED) | Live MySQL |
| UA-41 | Add verified mobile | `users.service.ts` | `requestMobileLinkOtp` / `verifyAndLinkMobile` | Code Review | CODE COMPLETE | Live SMS |
| UA-42 | Update existing mobile | `users.service.ts` | `verifyAndLinkMobile` | Code Review | CODE COMPLETE | Live SMS |
| UA-43 | Duplicate mobile rejection | `users.service.ts` | `unified-auth.spec.ts` (`4. Identity Linking Conflict Protection`) | Mocked DB | PASS (MOCKED) | Live MySQL |
| UA-44 | Incorrect linking OTP | `users.service.ts` | `KeyedOtpManager.verify` | Code Review | CODE COMPLETE | None |
| UA-45 | Cross-user challenge rejection | `users.service.ts` | `mobile_link:<userId>:<e164>` key binding | Code Review | CODE COMPLETE | None |
| UA-46 | Add verified email | `users.service.ts` | `requestEmailLinkOtp` / `verifyAndLinkEmail` | Code Review | CODE COMPLETE | Live SMTP |
| UA-47 | Duplicate email rejection | `users.service.ts` | `unified-auth.spec.ts` (`4. Identity Linking Conflict Protection`) | Mocked DB | PASS (MOCKED) | Live MySQL |
| UA-48 | Unverified contact recovery rejection | `auth.controller.ts` | `forgotPassword` / `resetPassword` (`mobileVerified` / `emailVerified` check) | Code Review | CODE COMPLETE | None |
| UA-49 | Generic profile identity overwrite rejection | `users.service.ts` | `updateProfile` strips `email`/`phoneNumber` | Code Review | CODE COMPLETE | None |
| UA-50 | Sensitive change without recent auth rejection | `auth-session.service.ts`, `users.service.ts` | `unified-auth.spec.ts` (`enforces recent authentication from root session family...`) | Mocked DB | PASS (MOCKED) | None |
| UA-51 | Devotee dashboard routing | `App.tsx`, `main.jsx` | `phase3-browser-qa.mjs` + RBAC tests | Mocked + Browser | PASS (MOCKED) | Physical device |
| UA-52 | Approved Dharmakartha dashboard routing | `App.tsx`, `main.jsx` | `phase3-browser-qa.mjs` (`/dharma-kartha/dashboard`) + `m1-security.spec.ts` | Mocked + Browser | PASS (MOCKED) | Live DB |
| UA-53 | Pending Dharmakartha restrictions | `auth-session.service.ts`, `guards.ts` | `m1-security.spec.ts` | Mocked DB | PASS (MOCKED) | None |
| UA-54 | Suspended membership restrictions | `guards.ts`, `auth.controller.ts` | `m1-security.spec.ts` | Mocked DB | PASS (MOCKED) | None |
| UA-55 | Unauthorized role escalation rejection | `auth.controller.ts` | `unified-auth.spec.ts` (`prevents role escalation in completeAccount`) | Mocked DB | PASS (MOCKED) | None |
| UA-56 | Session refresh & rotation | `token.service.ts` | `m1-security.spec.ts` | Mocked DB | PASS (MOCKED) | None |
| UA-57 | Logout & individual session revocation | `users.controller.ts`, `main.jsx` | `revokeUserSession`, `logout` | Code Review | CODE COMPLETE | Live DB |
| UA-58 | Logout from all devices | `users.controller.ts`, `AccountSecurityPage.jsx` | `logoutAllUserSessions` | Code Review | CODE COMPLETE | Live DB |
| UA-59 | Last usable login method unlink rejection | `users.service.ts` | `unified-auth.spec.ts` (`prevents unlinking the last usable login method...`) | Mocked DB | PASS (MOCKED) | None |
| UA-60 | Shared rate-limit enforcement | `auth.controller.ts`, `app.module.ts` | `@Throttle` + `m7f0-release-candidate.spec.ts` | Mocked | PASS (MOCKED) | Live Redis |
