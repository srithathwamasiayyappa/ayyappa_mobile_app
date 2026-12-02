# SARANAM M7-A.1 — 06: Requirement-to-Test Traceability Matrix

| ID | M7-A.1 Requirement / Scenario | Implementation File(s) | Automated Test / Build Gate |
| :--- | :--- | :--- | :--- |
| **R1** | Native mobile camera QR scanner (`CameraView`, torch, permissions, manual fallback) | `apps/mobile/app.json`, `apps/mobile/src/features/pooja/screens/QrScannerScreen.tsx`, `DharmaKarthaOperationsScreen.tsx` | Mobile `tsc.cmd --noEmit` (PASS); physical device camera deferred to M7-C |
| **R2** | Real scannable QR pass rendering (SVG on mobile, DataURL image on web) | `apps/mobile/src/features/pooja/components/QrPassDisplay.tsx`, `apps/website/src/MyOperationsPage.jsx` | Mobile `tsc.cmd --noEmit` + Website `vite build` (PASS) |
| **R3** | Mobile document picker (Camera + Gallery + PDF + Address proof) | `apps/mobile/src/features/pooja/components/DocumentPickerCard.tsx`, `DevoteeKycScreen.tsx`, `BookingPaymentScreen.tsx` | Mobile `tsc.cmd --noEmit` (PASS) |
| **R4** | 5-language parity (`en`, `te`, `hi`, `ta`, `kn`) on Mobile, Website & Super Admin | `poojaOperationsTranslations.ts`, `apps/website/src/m4m6Translations.js`, `apps/admin-panel/src/lib/adminI18n.ts` | `m7a1-gap-closure.spec.ts` ("verifies complete 5-language key parity") |
| **R5** | Expanded temple detailed reports (8 types + date presets + custom range validation) | `reviews-support-reports.service.ts`, `temple-operations.controller.ts` | `m7a1-gap-closure.spec.ts` ("supports all 8 Dharmakartha report types", "rejects invalid custom date ranges") |
| **R6** | CSV formula-injection escaping (`=`, `+`, `-`, `@`, tab, CR) | `reviews-support-reports.service.ts` (`sanitizeCsvCell`) | `m7a1-gap-closure.spec.ts` ("sanitizes CSV formula injection cells"), `m6-reports-analytics.spec.ts` |
| **R7** | Real binary PDF 1.4 export (`%PDF-1.4` + `xref` + `%%EOF`, `application/pdf`) | `reviews-support-reports.service.ts` (`buildSimplePdfBuffer`), `temple-operations.controller.ts` | `m7a1-gap-closure.spec.ts` ("builds a valid binary PDF 1.4 buffer", "streams real binary PDF") |
| **R8** | RBAC enforcement (`VIEWER` read-only detail vs `OWNER`/`ADMINISTRATOR` export; `@AdminOnly()`) | `temple-operations.controller.ts` (`@TempleAccess`, `@AdminOnly`) | `m7a1-gap-closure.spec.ts` ("enforces RBAC: VIEWER can read detail report...") |
| **R9** | Website browser QR camera (`BarcodeDetector`) + Reports UI (CSV/PDF) | `apps/website/src/DharmaKarthaOperationsPage.jsx` | Website `vite build` (PASS) |
| **R10** | Super Admin authorized document preview modal + Platform CSV/PDF exports | `M5PaymentsAndKycManager.tsx`, `M6TempleOperationsManager.tsx` | Admin `next build` (PASS) + `m5-private-documents.spec.ts` |
