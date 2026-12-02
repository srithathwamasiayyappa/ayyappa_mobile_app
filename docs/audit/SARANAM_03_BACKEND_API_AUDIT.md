# SARANAM 03 — Backend API Audit (`apps/api`)

**Package:** `ayyappa-aradhana-api` (`1.0.0`) — NestJS `^10.4.15`, Prisma `^6.4.1` (MySQL), `firebase-admin` `^14.5.0`  
**Global Prefix:** `/api/v1` (`src/main.ts`)

---

## 1. Controller & Endpoint Inventory

| Module | Prefix | Key Endpoints | Auth / Guards | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Health** | `/health` | `GET /`, `/liveness`, `/readiness` | Public | **PARTIAL** |
| **Auth** | `/auth` | `POST /check-phone`, `/firebase-phone`, `/send-otp`, `/register-otp`, `/login-otp`, `/google`, `/apple`, `/delete-account`, `GET/PUT /profile` | **None** (hardcoded test phone `6302759527` & OTP `'123456'` bypasses) | **PARTIAL / BROKEN** |
| **Users** | `/users` | `GET/PATCH /me/profile`, `POST /me/profile/photo`, `POST /me/request-deletion`, `/me/bookmarks*`, `/me/preferences` | **None** (trusts `x-user-id` / `query.userId` / `body.userId`) | **PARTIAL / BROKEN** |
| **Temples** | `/temples` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | **None** (`POST/PUT/DELETE` are publicly exposed!) | **PARTIAL / BROKEN** |
| **DharmaKartha** | `/dharma-kartha` | `GET /dashboard`, `/profile`, `CRUD /temples`, `POST /temples/claim`, `POST /temples/:id/deletion-request`, `GET /public/temples*`, `CRUD /temples/:id/timings`, `CRUD /festivals`, `CRUD /events`, `CRUD /media`, `POST /upload-image`, `POST /admin/review-claim`, `GET /admin/temples`, `PUT/POST /admin/temples/:id/review` | **None** (`resolveUserId()` defaults to `userId = 1`; `requireAuthenticatedUser` is defined but never called) | **PARTIAL / BROKEN** |
| **Categories** | `/categories` | `GET /services`, `/`, `/stotras*`, `/subcategories*` (SQL `devotional_content_deities` filter), `/deities`, `/content-types`, `POST /subcategories/:id/image` | Public (`POST` image unguarded) | **PARTIAL** |
| **Master** | `/master` | `GET /profile-options`, `/rashis`, `/nakshatras`, `/languages`, `/states`, `/districts`, `/deities`, `/preset-logos`, `/ui-translations` | Public | **PARTIAL** |
| **Panchangam** | `/panchangam` | `GET /locations`, `/day`, `/month`, `/festivals`, `/ayyappa-events`, `/` | Public | **PARTIAL** |
| **Notifications** | `/notifications` | `GET /`, `/flash`, `/unread-count`, `PATCH /:id/read`, `PATCH /mark-all-read`, `POST /read-all`, `DELETE /:id` | **None** (`resolveUserAndRole` trusts raw `x-user-id`) | **PARTIAL** |
| **Home / Splash / Contact / Languages** | `/home`, `/`, `/contact`, `/languages` | CMS, ticker, logo, temple-types, splash CRUD/publish, contact inquiry | Public (`POST /admin/splash*` unguarded) | **PARTIAL** |
| **Admin** | `/admin` | `POST /auth/login`, `logout`, `verify-session`, `CRUD` for `users`, `dharma-karthas`, `temples`, `temple-types`, `categories`, `subcategories`, `content`, `deities`, `panchangam/*`, `cms`, `settings/*`, `tickets`, `notifications`, `translate`, `latest-updates`, `audit-logs`, `dharma-kartha/temples*` | **None** (in-memory `activeAdminSessions` `Map` only checked in `logout`/`verify-session`; hardcoded `admin@ayyappa.org` dev fallback) | **PARTIAL / BROKEN** |
| **Bookings / Payments / KYC / Products** | — | — | — | **NOT IMPLEMENTED** |

---

## 2. Architecture & Security Gaps (1B)
1. **Zero NestJS Guards & No JWT:** No `@nestjs/jwt`, `@nestjs/passport`, `JwtAuthGuard`, `RolesGuard`, or `AdminGuard` exist anywhere in `apps/api/src/`.
2. **No Global `ValidationPipe`:** `class-validator` and `class-transformer` are installed in `package.json`, but `src/main.ts` does not enable `app.useGlobalPipes(new ValidationPipe(...))`.
3. **No Rate Limiting:** `@nestjs/throttler` is not installed; only an in-memory `Map` exists in `AdminController.login` and `KeyedOtpManager`.
4. **No Swagger / OpenAPI:** `@nestjs/swagger` is not installed or configured in `src/main.ts`.
5. **CORS & Body Size:** `app.enableCors({ origin: true, credentials: true })` reflects any origin with credentials; JSON body limit is `20mb`.
6. **Zero Tests:** No `*.spec.ts`, `*.test.ts`, or `test/` suite exists.
