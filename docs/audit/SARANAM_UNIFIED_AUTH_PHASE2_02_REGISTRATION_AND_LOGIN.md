# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 2
## 02. Registration and Login Flows

### Supported Authentication Endpoints (`apps/api/src/modules/auth/auth.controller.ts`)
- `POST /api/v1/auth/mobile/continue`: Normalizes phone via `normalizeMobileNumber` (`phone.util.ts`) and returns a non-enumerating `{ success: true, normalizedPhone, nextStep: 'AUTH_METHODS', methods: ['PASSWORD', 'OTP'], message }`. Never exposes `userId`, `hasPassword`, `fullName`, `email`, or `roles`.
- `POST /api/v1/auth/login-password`: Authenticates canonical mobile numbers (`getPhoneLookupVariants`) or verified emails (`emailVerified: true`) using `verifyPassword`. Safely upgrades legacy bcrypt hashes (`<= 72` bytes) to `scrypt` on successful login.
- `POST /api/v1/auth/login-email-password`: Dedicated verified email + password login endpoint used by both Website (`AuthPage.jsx`) and Mobile (`api.ts`).
- `GET /api/v1/auth/account-status` & `POST /api/v1/auth/complete-account`: Authoritative server-side account completion status and setup (name, 15–256 char passphrase, role preference, terms acknowledgment).
- `POST /api/v1/auth/create-password`: Enforces recent authentication (`<= 30 min` session age) and rejects if a password already exists.
