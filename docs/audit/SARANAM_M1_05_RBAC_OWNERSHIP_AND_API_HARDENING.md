# SARANAM_M1_05 — Global Guards, RBAC, Temple Ownership & API Hardening

## 1. Global Default-Deny Guard Stack (`apps/api/src/common/security/security.module.ts`)
- Registered globally via `APP_GUARD`:
  1. `ThrottlerGuard` (rate limiting)
  2. `JwtAuthGuard` (default-deny: requires valid `USER_AUDIENCE` or `ADMIN_AUDIENCE` JWT + active DB session unless `@Public()`)
  3. `RolesGuard` (enforces `@AdminOnly()` and `@Roles(...)`)
- `TempleOwnershipGuard` (`apps/api/src/common/security/guards.ts`) enforces `@TempleAccess()` via `TempleMembership` lookup.

## 2. Controller & Bootstrap Hardening
- `apps/api/src/main.ts`: Added global `ValidationPipe({ whitelist: true, transform: true })` and restricted CORS via `CORS_ORIGINS` allowlist (rejecting untrusted browser origins while permitting native mobile requests with no `Origin`).
- Marked all legitimately public endpoints `@Public()` (`HealthController`, `LanguagesController`, `MasterController`, `PanchangamController`, `HomeController`, `ContactController`, `CategoriesController` `GET` routes, `SplashController` `mobile/splash/active`, `TemplesController` `GET` routes, `DharmaKarthaController` `public/*` and `general/calendar`, and `AuthController` initiation/login/refresh endpoints).
- Secured all protected endpoints:
  - `AdminController` (`@AdminOnly()` at class level)
  - `CategoriesController` (`@AdminOnly()` on `POST subcategories/:id/image` and `PUT subcategories/images`)
  - `SplashController` (`@AdminOnly()` on all 7 `admin/splash*` routes + MIME/10MB upload limits)
  - `TemplesController` (`@AdminOnly()` on `POST`, `PUT :id`, `DELETE :id`)
  - `UsersController` & `NotificationsController` (removed `x-user-id` / `query.userId` trust; uses `@CurrentUser()`)
  - `DharmaKarthaController` (removed `resolveUserId() = 1`; enforces `@Roles('DHARMA_KARTHA')` and `@TempleAccess('id')` with `TempleOwnershipGuard`, plus `@AdminOnly()` on `admin/*` review routes).
