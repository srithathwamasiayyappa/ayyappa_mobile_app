# SARANAM M7-A.1 — 08: Security & Authorization Regression Summary

- **Report RBAC**: `VIEWER` temple staff can access `GET /dharma-kartha/temples/:templeId/reports/detail` (`200`), while `reports/export.csv` and `reports/export.pdf` require `OWNER` or `ADMINISTRATOR` (`403` for `VIEWER`).
- **Admin Report Protection**: `GET /admin/reports/export.csv` and `GET /admin/reports/export.pdf` are protected by `@AdminOnly()` (`401`/`403` for non-admin tokens).
- **CSV Formula Injection Protection**: `sanitizeCsvCell()` prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'` and quotes all cells across all 8 report types and platform exports.
- **Authorized Document Preview**: Super Admin document preview in `M5PaymentsAndKycManager.tsx` uses `adminFetch` with Bearer token against private `/admin/*/documents/:docId` endpoints (never unauthenticated public URLs) and revokes blob URLs on close/unmount.
- **Feature Flags**: Paid booking, product reservation, event registration, and public review flags remain `false` by default.
