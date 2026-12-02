# SARANAM_M1_06 — Mobile App Security, Token Store & Role Switching

## 1. Secure Token Persistence (`apps/mobile/src/services/tokenStore.ts`)
- Integrated `expo-secure-store` (`TokenStore`) for `accessToken`, `refreshToken`, `activeRole`, `roles`, and `dharmaKarthaStatus` (with `localStorage` fallback only on web).

## 2. Centralized Authenticated Client (`apps/mobile/src/services/api.ts`)
- Added `authorizedFetch()` attaching `Authorization: Bearer <accessToken>` and performing single-flight refresh via `POST /api/v1/auth/refresh` on `401`.
- Removed all `x-user-id` headers from `api.ts` (0 remaining).
- Added `ApiService.switchRole()` and `ApiService.logoutSession()`.

## 3. Bypass Removal & Role/Approval UX
- Removed Expo Go `'123456'` mock OTP confirmation and `'123456'` bypass from `apps/mobile/src/services/firebasePhoneAuth.ts`.
- Removed synthetic `thatipallyvinodkumar1@gmail.com` / `dynamic_google__payload_*` fallback from `apps/mobile/src/services/firebase.ts`.
- Updated `AuthScreen.tsx` to pass `role` (`CUSTOMER` / `DHARMA_KARTHA`) on OTP login/register/Firebase verification.
- Updated `App.tsx` `handleLogout` to call `ApiService.logoutSession()` and added `handleRoleSwitch` calling `ApiService.switchRole()`.
- Added Dharma Kartha verification status banner in `DharmaKarthaDashboardScreen.tsx` when `dharmaKarthaStatus !== 'APPROVED'`.
- Preserved bundle ID `in.saranamayyappa.app`, Android package `com.saranam.ayyappa`, 5 languages, and iOS monetization gating.
