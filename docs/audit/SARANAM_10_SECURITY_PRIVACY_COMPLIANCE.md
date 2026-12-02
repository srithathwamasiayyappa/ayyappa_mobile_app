# SARANAM 10 — Security, Privacy & Compliance Audit

---

## 1. Critical Security Vulnerabilities Found (OWASP API Top 10)

| ID | Vulnerability | Affected Files | Severity | Required Fix |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **Broken Object Level Authorization (BOLA) & Missing Authentication:** Zero NestJS Guards (`@UseGuards`) across the entire API. `DharmaKarthaController.resolveUserId()` defaults to `userId = 1`; `UsersController` and `NotificationsService` trust raw `x-user-id` / `query.userId` / `body.userId`. | `apps/api/src/modules/dharma-kartha/dharma-kartha.controller.ts`, `users/users.controller.ts`, `notifications/notifications.service.ts`, `temples/temples.controller.ts` | **Critical** | Implement `@nestjs/jwt` + `JwtAuthGuard` + `RolesGuard` + `TempleOwnershipGuard`; derive `userId` strictly from verified JWT `sub`. |
| **SEC-02** | **Unauthenticated Admin & Public Write Endpoints:** `/api/v1/admin/*`, `/api/v1/admin/splash*`, `/api/v1/temples` (`POST/PUT/DELETE`), and `/api/v1/categories/subcategories/:id/image` have no server-side auth guard. `admin-panel/src/app/page.tsx` does not attach Bearer tokens to requests. | `apps/api/src/modules/admin/admin.controller.ts`, `temples/temples.controller.ts`, `apps/admin-panel/src/app/page.tsx` | **Critical** | Protect all `/admin/*` and mutation routes with `AdminGuard` / `JwtAuthGuard`; attach `Authorization: Bearer` in `admin-panel`. |
| **SEC-03** | **Hardcoded Auth & OTP Bypasses:** Universal OTP `'123456'` and hardcoded phone `6302759527` bypasses exist in backend and mobile; `send-otp` returns raw OTP in JSON when `MSG91_AUTH_KEY` is unset; `AdminController.login` has an `admin@ayyappa.org` dev fallback; `firebase.ts` has a synthetic Expo Go Google token fallback. | `apps/api/src/modules/auth/*`, `apps/api/src/modules/admin/admin.controller.ts`, `apps/mobile/src/services/firebasePhoneAuth.ts`, `firebase.ts` | **Critical** | Remove all hardcoded bypasses from production/staging/dev APIs; isolate test doubles strictly to dedicated automated test suites (`*.spec.ts`). |
| **SEC-04** | **No Input Validation or Rate Limiting:** Global `ValidationPipe` and `@nestjs/throttler` are absent in `src/main.ts`. | `apps/api/src/main.ts` | **High** | Enable `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` and `@nestjs/throttler`. |
| **SEC-05** | **Permissive CORS & Unscoped Uploads:** `enableCors({ origin: true, credentials: true })` reflects any origin; base64 upload endpoints lack strict MIME/magic-byte & size validation. | `apps/api/src/main.ts`, upload handlers | **High** | Restrict CORS to explicit allowed origins; enforce server-side file type/size validation and private signed URLs for KYC/payment proofs. |

---

## 2. Privacy (DPDP) & Platform Compliance
- **KYC Privacy:** Do not require Aadhaar or ID/address documents for free devotional browsing or ordinary poojas. When a temple genuinely requires ID, obtain explicit consent, store encrypted in private non-public storage (never `/uploads/`), serve via short-lived authorized URLs, log every access in `document_access_audit`, and enforce retention/deletion rules.
- **iOS App Store Compliance:** Existing iOS candidate (`1.0.16`, Build `28`) gates Donations/Annadanam/Sevas off on iOS (`Platform.OS !== 'ios'`). Keep paid digital content/donations disabled on iOS and review Apple Guideline 3.1.1 / 3.1.3(e) before enabling in-person temple pooja bookings on iOS.
