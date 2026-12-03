# SARANAM M7-F.0 — 05: Background Jobs

- **Implementation**:
  - `apps/api/src/jobs/maintenance-jobs.service.ts` (`MaintenanceJobsService`) registered in `AppModule`.
  - `apps/api/src/jobs/run-jobs.cli.ts` (`node dist/src/jobs/run-jobs.cli.js`) for cPanel cron (`*/5 * * * *`), avoiding unauthenticated HTTP cron endpoints and Passenger idle-timer loss.
- **Jobs Implemented**: `expirePoojaBookingHolds`, `expireProductReservations` (with `reservedStock` decrement / `availableStock` increment), `cleanupExpiredSessions` (`userSession` + `adminSession`), `expireStaleVerifications` (`devoteeIdentityVerification`).
- **Safety**: File-based advisory lock (`JOBS_LOCK_FILE` with 15-minute stale-lock recovery), `take: 200` bounds, idempotent `updateMany` guards, and zero PII in summary logs.
- **Tests**: Verified in `apps/api/test/m7f0-release-candidate.spec.ts`.
