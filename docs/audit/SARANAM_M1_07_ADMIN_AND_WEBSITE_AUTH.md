# SARANAM_M1_07 — Admin Panel & Website Authentication Hardening

## 1. Admin Panel (`apps/admin-panel`)
- Created `apps/admin-panel/src/lib/adminApi.ts` with `adminFetch()` injecting `Authorization: Bearer <token>`, single-flight refreshing via `POST /api/v1/admin/auth/refresh` on `401`, and dispatching `ayyappa-admin-session-expired` if refresh fails.
- Updated `apps/admin-panel/src/app/page.tsx`, `DharmaKarthaManager.tsx`, and `LatestUpdatesCenter.tsx` to route admin requests through `adminFetch()` and persist/clear `ayyappa_admin_refresh_token`.
- Wired `DharmaKarthaManager` into the Dharma Karthas management view inside `apps/admin-panel/src/app/page.tsx`.

## 2. Website (`apps/website`)
- Created `apps/website/src/apiClient.js` (`saveWebsiteSession`, `clearWebsiteSession`, `websiteAuthorizedFetch` with single-flight `/auth/refresh` and `x-user-id` header stripping).
- Updated `AuthPage.jsx` and `firebaseWebAuth.js` to persist JWT + refresh tokens on login.
- Updated `DeleteAccountPage.jsx`, `DharmaKarthaDashboard.jsx`, `DharmaKarthaEditTemple.jsx`, `DharmaKarthaAddTemple.jsx`, `DharmaKarthaNotificationsPage.jsx`, `NotificationsPage.jsx`, and `main.jsx` to use `websiteAuthorizedFetch` instead of `x-user-id`.
