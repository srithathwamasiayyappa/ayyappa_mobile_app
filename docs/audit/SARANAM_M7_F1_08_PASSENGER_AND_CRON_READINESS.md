# SARANAM M7-F.1 — 08: Passenger and Cron Readiness

- **Passenger Entrypoint**: `apps/api/app.js` -> boots `dist/src/main.js`, loads `.env` via `dotenv`.
- **Implemented Cron Jobs (`apps/api/src/jobs/maintenance-jobs.service.ts` & `run-jobs.cli.ts`)**:
  - `expirePoojaBookingHolds` (`PENDING_PAYMENT`/`HOLD_PENDING`/`AWAITING_PAYMENT`)
  - `expireProductReservations` (releases `reservedStock`)
  - `cleanupExpiredSessions` (`userSession` + `adminSession`)
  - `expireStaleVerifications` (`devoteeIdentityVerification`)
- **Gap Noted**: Dedicated cron jobs for `paymentReviewDeadline`, `notificationDispatch`, `documentRetention`, and `prasadamBatchExpiry` are not yet separate job methods and remain deferred/manual or handled inline.
- **Proposed cPanel Cron (DO NOT ENABLE BEFORE M7-F.2 SCHEMA)**:
  ```cron
  */5 * * * * cd /home/<CPANEL_USER>/<API_APP_ROOT> && /opt/cpanel/ea-nodejs22/root/usr/bin/node dist/src/jobs/run-jobs.cli.js >> /home/<CPANEL_USER>/logs/saranam-jobs.log 2>&1
  ```
