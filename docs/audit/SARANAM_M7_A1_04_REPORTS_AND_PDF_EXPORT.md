# SARANAM M7-A.1 — 04: Reports & Binary PDF Export Report

## 1. Backend API (`apps/api`)
- **Service (`apps/api/src/modules/temple-operations/reviews-support-reports.service.ts`)**:
  - `buildSimplePdfBuffer(title, lines)`: Generates valid binary PDF 1.4 (`%PDF-1.4` header, Type1 Helvetica fonts, multi-page pagination, exact byte-offset `xref` table, `trailer`, `startxref`, `%%EOF`).
  - `getDetailedTempleReport(templeId, type, preset, fromDate, toDate)`: Supports 8 report types (`bookings`, `payments`, `refunds`, `inventory`, `low_stock`, `events`, `staff`, `support`) and date presets (`all`, `today`, `yesterday`, `7d`, `30d`, `this_month`, `custom`) with validation (`toDate >= fromDate`).
  - `exportTempleReportCsv(...)`: CSV export with `sanitizeCsvCell` formula-injection escaping (`=`, `+`, `-`, `@`, tab, CR).
  - `exportTempleReportPdf(...)`: Streams binary `application/pdf`.
  - `exportAdminPlatformReportCsv()` & `exportAdminPlatformReportPdf()`: Super Admin platform analytics CSV & PDF exports.
- **Controller (`apps/api/src/modules/temple-operations/temple-operations.controller.ts`)**:
  - Dharmakartha endpoints: `GET /dharma-kartha/temples/:templeId/reports/detail` (`OWNER`, `ADMINISTRATOR`, `VIEWER`), `GET .../reports/export.csv` (`OWNER`, `ADMINISTRATOR`), `GET .../reports/export.pdf` (`OWNER`, `ADMINISTRATOR`).
  - Admin endpoints: `GET /admin/reports/export.csv`, `GET /admin/reports/export.pdf` (`@AdminOnly()`).

## 2. Frontend Dashboards
- **Website (`DharmaKarthaOperationsPage.jsx`)**: Report type selector, date preset + custom date inputs, data table preview, CSV & PDF download buttons via `websiteAuthorizedFetch`.
- **Mobile (`DharmaKarthaOperationsScreen.tsx`)**: Report type selector, date preset filter, preview rows, and `Share.share` CSV export.
- **Super Admin (`M6TempleOperationsManager.tsx`)**: Platform CSV & PDF download buttons via `adminFetch`.
