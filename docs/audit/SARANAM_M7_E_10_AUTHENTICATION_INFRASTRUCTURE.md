# SARANAM M7-E — 10: Authentication Infrastructure

- **M1/M1.1 Controls Preserved**: JWT access/refresh tokens, refresh-token rotation & hashing, OTP HMAC + rate limiting, Google/Apple token verification, Super Admin `@AdminOnly()`, Dharmakartha `@TempleAccess()` ownership checks, no universal OTP or raw user-ID bypasses.
- **Multi-Worker Rate Limiting Limitation**: `ThrottlerModule` in `apps/api/src/common/security/security.module.ts` and `keyed-otp.manager.ts` currently use **process-local in-memory** storage. If Passenger runs multiple worker processes, per-IP/per-OTP limits are multiplied by worker count unless backed by Redis or MySQL store. Documented for M7-F infrastructure sizing.
- **Live Provider Verification**: Real OTP, Google, and Apple end-to-end flows remain **DEFERRED** until M7-B/M7-F DB & runtime.
