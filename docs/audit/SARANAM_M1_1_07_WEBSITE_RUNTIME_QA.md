# SARANAM_M1_1_07 — Website Runtime QA

## 1. Build & Code Verification
- `npm --prefix apps/website run build`: **PASS** (exit 0, Vite 6.4.6).
- **M1.1 Env Fix**: Aligned `apps/website/src/apiClient.js` to read `VITE_API_BASE_URL || VITE_API_URL` matching `apps/website/.env.production`.
- **Auth & Portal Changes**: `AuthPage.jsx`, `firebaseWebAuth.js`, `DeleteAccountPage.jsx`, `DharmaKarthaDashboard.jsx`, `DharmaKarthaEditTemple.jsx`, `DharmaKarthaAddTemple.jsx`, `DharmaKarthaNotificationsPage.jsx`, `NotificationsPage.jsx`, and `main.jsx` updated to persist JWT + refresh tokens and send `Authorization: Bearer` via `websiteAuthorizedFetch` (zero `x-user-id` headers).

## 2. Browser Runtime Verification
- **Live Browser E2E (Public, Devotee Auth, Dharmakartha Portal)**: **BLOCKED** (no live/staging MySQL DB reachable from local workstation).
