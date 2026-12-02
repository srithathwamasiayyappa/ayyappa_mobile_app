# SARANAM 01 — Master Technical Audit (Phases 0 & 1)

**Project:** Saranam Ayyappa – Thathwamasi  
**Audit Scope:** Read-only discovery of `apps/mobile`, `apps/api`, `apps/admin-panel`, `apps/website`, and MySQL Prisma schema (`apps/api/prisma/schema.prisma`).  
**Date:** 2026-12-02  

---

## 1. Repository & Stack Inventory (Phase 0)

| Layer | Directory | Framework / Versions | Build / Deployment Notes |
| :--- | :--- | :--- | :--- |
| **Mobile** | `apps/mobile` | Expo `~52.0.37`, React `18.3.1`, React Native `0.77.1`, TypeScript `^5.3.3` | iOS `in.saranamayyappa.app` (`newArchEnabled: false`, `usesAppleSignIn: true`, Build `28` on TestFlight); Android `com.saranam.ayyappa` (`versionCode: 16`). iOS monetization/donations gated via `Platform.OS !== 'ios'`. |
| **Backend API** | `apps/api` | NestJS `^10.4.15`, Prisma `^6.4.1` (MySQL), `firebase-admin` `^14.5.0` | Global prefix `/api/v1`; `app.js` cPanel entry; **no** `@nestjs/jwt`, **no** `@nestjs/throttler`, **no** `@nestjs/swagger`, **no** `ValidationPipe`, **zero** test files (`*.spec.ts`). |
| **Admin Panel** | `apps/admin-panel` | Next.js `^14.2.24` (`output: 'export'`), React `^18.3.1`, Tailwind `^3.4.17` | Single monolithic `src/app/page.tsx` (14,696 lines). Client-only auth via `localStorage` (`ayyappa_admin_token`). |
| **Website** | `apps/website` | Vite `^6.3.0`, React `^18.3.1`, `react-router-dom` `^6.30.1` | SPA with devotee routes and `/dharma-kartha/*` routes (`src/main.jsx`). |
| **Database** | `apps/api/prisma` | MySQL (`schema.prisma`: 36 models, 3 migrations) | `AppSetting` JSON keys used for dynamic CMS, deities, ticker, and broadcast notifications. No `Booking`, `Payment`, `Donation`, `PoojaService`, or `KYC` models. |

---

## 2. Master Feature-Status Matrix

| Module | Mobile | Backend | Database | Admin | E2E Tested | Overall Status | Gaps | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Registration** | `AuthScreen.tsx` (Phone OTP, Google, Apple) | `POST /auth/register-otp`, `firebase-phone` | `app_users` | `users` tab | No | **PARTIAL** | `activeRole` not sent on auth; hardcoded `'123456'` OTP & test phone `6302759527` bypasses | **P0** |
| **Login** | `AuthScreen.tsx` | `POST /auth/login-otp`, `send-otp` | `app_users` | `admin/auth/login` | No | **PARTIAL** | No JWTs; raw `userId` trusted in headers/query; OTP returned in JSON when `MSG91_AUTH_KEY` unset | **P0** |
| **Social login** | Google (`@react-native-google-signin`), Apple (`expo-apple-authentication`) | `POST /auth/google`, `/auth/apple` | `app_users.googleId` | — | No | **PARTIAL** | Expo Go synthetic Google token fallback; physical iPhone QA pending on Build 28 | **P0** |
| **Roles** | `RoleSelectionScreen.tsx` (`DEVOTEE` / `DHARMA_KARTHA`) | `AppUser.addressLine` `DK_META:` / `USER_META:` | No `roles` / `user_roles` tables | — | No | **PARTIAL** | Zero NestJS `@UseGuards` / RBAC; role stored in `addressLine` string; no role-switching API | **P0** |
| **Dharmakartha onboarding** | `RegisterMandirScreen.tsx` | `POST /dharma-kartha/temples` | `temples`, `temple_memberships` | `DharmaKarthaManager.tsx` (orphaned) | No | **PARTIAL** | Admin approval component not wired in `page.tsx`; unauthenticated `resolveUserId()` defaults to `1` | **P0** |
| **Temple management** | `DharmaKarthaDashboardScreen.tsx`, `QuickEditModal.tsx` | `DharmaKarthaController` (`GET/POST/PATCH/DELETE`) | `temples`, `temple_update_requests` | `temples` tab | No | **PARTIAL** | Edit/delete UI missing in mobile; public `POST/PUT/DELETE /temples` unguarded | **P0** |
| **Nearby temples** | `TemplesListScreen.tsx` | `GET /temples` | `temples` | `temples` tab | No | **PARTIAL** | No geodesic Haversine distance calculation or radius filtering (5–100 km) | **P1** |
| **Temple profile** | `TempleProfileScreen.tsx` | `GET /temples/:id`, `/dharma-kartha/public/temples/:slug/details` | `temples`, `temple_timings`, `temple_media`, `temple_festivals` | `temples` tab | No | **PARTIAL** | Missing dynamic pooja catalogue, FAQs, announcements, dress code/facilities | **P1** |
| **Pooja management** | — | — | — | — | No | **NOT IMPLEMENTED** | No temple-specific `pooja_services`, slots, pricing, or Dharmakartha CRUD | **P1** |
| **Advance booking** | `DonationsScreen.tsx` (UI-only Seva modal) | — | — | — | No | **NOT IMPLEMENTED** | No booking engine, slot holds, capacity checks, or booking history | **P1** |
| **Manual payments** | `DonationsScreen.tsx` ("Under Integration" notice) | — | — | — | No | **NOT IMPLEMENTED** | No bank/UPI/QR setup, UTR/screenshot submission, or verification workflow (blocked on iOS compliance gate) | **P1** |
| **KYC** | — | — | — | — | No | **NOT IMPLEMENTED** | No KYC models, private encrypted storage, or DPDP consent workflow | **P1** |
| **Products** | — | — | — | — | No | **NOT IMPLEMENTED** | No products/prasadam catalogue or inventory | **P2** |
| **Events** | — (Backend/API exist) | `DharmaKarthaController` (`/events`) | `temple_events` | — (count only) | No | **BACKEND ONLY** | No mobile Dharmakartha/Devotee events UI or admin moderation UI | **P2** |
| **Gallery** | `QuickEditModal.tsx` (add), `TempleProfileScreen.tsx` | `DharmaKarthaController` (`/media`) | `temple_media` | — (count only) | No | **PARTIAL** | Mobile delete/reorder missing; no admin gallery moderation UI | **P2** |
| **Timings** | `QuickEditModal.tsx` (add), `TempleProfileScreen.tsx` | `DharmaKarthaController` (`/timings`) | `temple_timings` | — (count only) | No | **PARTIAL** | Mobile edit/delete timings missing; no date-specific holiday exceptions | **P2** |
| **Announcements** | Flash modal (`latest_updates`) | `AdminController` (`/latest-updates`) | `app_settings` | `LatestUpdatesCenter.tsx` | No | **PARTIAL** | Platform-wide only; no per-temple Dharmakartha announcements | **P2** |
| **Notifications** | `NotificationsScreen.tsx` | `NotificationsController` | `owner_notifications`, `customer_notifications` | `notifications` | No | **PARTIAL** | `resolveUserAndRole` trusts raw `x-user-id`; no FCM push dispatch wired | **P1** |
| **Reports** | — | `GET /admin/dashboard/stats`, `/dharma-kartha/dashboard` | — | `dashboard` tab | No | **PARTIAL** | Basic KPI counts only; no booking/financial/export analytics | **P2** |
| **Security** | iOS monetization gated | Zero Guards / Zero JWT / Hardcoded bypasses | `admin_audit_logs` | Client-only token check | No | **BROKEN** | Critical auth, RBAC, CORS, validation, and rate-limiting gaps | **P0** |

---

## 3. Final Audit Summary
- **Total Modules Audited:** 20 (from Master Status Table)
- **COMPLETE:** 0 (Note: Existing free devotional modules — Categories, Subcategories, Devotional Content, Panchangam, Festivals, CMS, Profile/Bookmarks, Account Deletion — are operational in code, though E2E physical-device QA is pending.)
- **PARTIAL:** 13 (`Registration`, `Login`, `Social login`, `Roles`, `Dharmakartha onboarding`, `Temple management`, `Nearby temples`, `Temple profile`, `Gallery`, `Timings`, `Announcements`, `Notifications`, `Reports`)
- **BACKEND ONLY:** 1 (`Events`)
- **NOT IMPLEMENTED:** 5 (`Pooja management`, `Advance booking`, `Manual payments`, `KYC`, `Products`)
- **BROKEN:** 1 (`Security` — unguarded admin/DK/user endpoints, zero JWT, test OTP/user bypasses)
- **Completion Rate (0 / 20 modules `COMPLETE`):** 0% fully E2E-verified across all 4 layers; 65% (13/20) partially implemented.
- **Immediate Top Blockers:**
  1. **Security (P0):** Add NestJS JWT + `JwtAuthGuard` + `RolesGuard` + `ValidationPipe` + remove hardcoded `'123456'` / `6302759527` / `userId=1` fallbacks.
  2. **Admin Approval Wiring (P0):** Wire `DharmaKarthaManager.tsx` into `apps/admin-panel/src/app/page.tsx` and enforce `Authorization: Bearer` on all admin requests.
  3. **iOS Release Stability (P0):** Verify Build 28 (`newArchEnabled: false`) on a physical iPhone via TestFlight before App Review resubmission.
