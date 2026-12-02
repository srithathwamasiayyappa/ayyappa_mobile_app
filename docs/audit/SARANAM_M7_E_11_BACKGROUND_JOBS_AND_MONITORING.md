# SARANAM M7-E — 11: Background Jobs and Monitoring

- **Current Background Processing**: No `@Cron` workers are active; `keyed-otp.manager.ts` uses an in-process `setInterval` cleanup timer, and booking/slot/hold expiry is handled inline or on-demand.
- **Phusion Passenger Consideration**: Passenger may idle-terminate or restart workers, so relying solely on in-process timers for booking hold expiry, payment deadlines, stock reservation expiry, event/booking reminders, or document retention cleanup is unreliable.
- **Recommended cPanel Cron Architecture (For M7-F)**:
  - Add idempotent internal CLI/protected cron endpoints (`*/5 * * * *`) protected by a dedicated `CRON_SECRET` header and MySQL advisory lock (`GET_LOCK`) so multi-worker/overlapping runs cannot double-process.
- **Monitoring & PII Redaction**: Monitor `/api/v1/health`, HTTP 5xx, DB connection errors, disk/RAM, and SSL expiry. Never log passwords, OTPs, JWTs, refresh tokens, full bank numbers, or KYC document contents.
