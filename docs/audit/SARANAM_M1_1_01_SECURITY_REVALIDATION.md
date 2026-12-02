# SARANAM_M1_1_01 — Security Revalidation & Hardening

## 1. Git Baseline
- **Branch**: `feature/m1-identity-security-rbac`
- **Base Commit SHA**: `7a4e3a2c39d55a66c0ff912f7014d24782be6550`
- **Modified / Added Areas**: `apps/api`, `apps/mobile`, `apps/admin-panel`, `apps/website`, `apps/api/prisma`, `docs/audit`

## 2. Revalidation Findings & M1.1 Fixes Applied
- **Discovered & Fixed Residual OTP Bypass**: `UsersService.requestAccountDeletion` (`apps/api/src/modules/users/users.service.ts`) still contained `if (trimmedOtp === '123456')`. Removed completely and added `UserSession.updateMany` session revocation on deletion request.
- **ValidationPipe Hardening (`apps/api/src/main.ts`)**: Enabled `forbidNonWhitelisted: true` alongside `whitelist: true` and `transform: true`, and bound strict `class-validator` DTOs (`apps/api/src/modules/auth/dto/auth.dto.ts`) to `AuthController` endpoints so mass-assignment fields (`dharmaKarthaStatus`, `isSuspended`, `userId`, etc.) return `400 Bad Request`.
- **Upload Signature Hardening (`apps/api/src/common/security/upload-validator.ts`)**: Added magic-byte inspection (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF...WEBP`), extension checks, size caps, and UUID filenames in `UsersService.uploadProfilePhoto`, `SplashController.createSplash`, and `DharmaKarthaController.uploadImage`.
- **Rate Limiting Note**: `@nestjs/throttler` (`ThrottlerGuard`) and `KeyedOtpManager` currently store counters in process memory. In multi-worker Passenger/cluster deployments, counters are per-worker unless backed by Redis or MySQL; documented as a pre-production requirement if multiple workers are enabled.
- **Route Audit**: Verified all 14 controllers (`admin`, `auth`, `categories`, `contact`, `dharma-kartha`, `health`, `home`, `languages`, `master`, `notifications`, `panchangam`, `splash`, `temples`, `users`); `@Public()` is restricted exclusively to health, public devotional read endpoints, and login/registration/refresh initiation routes.
