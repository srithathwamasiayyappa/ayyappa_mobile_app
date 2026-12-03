# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 2
## 04. Profile & Account Security

### Protected Profile Updates & Contact Linking (`apps/api/src/modules/users/users.service.ts`)
- `updateProfile` prevents generic `Save Profile` requests from overwriting verified `email` or `phoneNumber` fields.
- Mobile linking (`POST /api/v1/users/me/mobile/request-otp`, `POST /api/v1/users/me/mobile/verify`) uses purpose-bound `mobile_link:<userId>:<canonicalE164>` challenges and rejects duplicate numbers owned by another `AppUser` with `ConflictException` without revealing the owner.
- Email linking (`POST /api/v1/users/me/email/request-otp`, `POST /api/v1/users/me/email/verify`) uses purpose-bound `email_link:<userId>:<cleanEmail>` challenges, delivers via `EmailOtpService.sendDeletionOtpEmail`, and rejects duplicate emails with `ConflictException`.
- Super Admin (`apps/api/src/modules/admin/admin.controller.ts`): `getUsers` and `getUserById` strip `passwordHash` and `passwordAlgo` and expose only safe read-only flags (`mobileVerified`, `emailVerified`, `hasPassword`, `passwordUpdatedAt`, `linkedProviders`).
