# SARANAM M7-CD — 12: Reports and Export QA

- **8 Report Types & Date Presets**: Tested via `m7a1-gap-closure.spec.ts` (`bookings`, `payments`, `refunds`, `inventory`, `low_stock`, `events`, `staff`, `support` + `today`, `7d`, `30d`, `this_month`, `all`, invalid range `400`).
- **Generated Files Inspected**:
  - `docs/audit/artifacts/m7-cd/reports/temple-1-bookings.csv`: Valid RFC-4180 quoted CSV with formula-injection protection (`sanitizeCsvCell`).
  - `docs/audit/artifacts/m7-cd/reports/temple-1-bookings.pdf` (`809` bytes): Valid binary `%PDF-1.4` header, Type1 Helvetica fonts, `xref`, `%%EOF`.
  - `platform-operations-report.csv` & `platform-operations-report.pdf`: Valid CSV & `%PDF-1.4` binary.
- **Explicit PDF Limitation Documented**: `buildSimplePdfBuffer` uses PDF Type1 `Helvetica` (ASCII/WinAnsi), replacing non-ASCII Unicode characters (Telugu, Hindi, Tamil, Kannada) with spaces (`' '`). English/ASCII reports and numeric tables render cleanly; multilingual PDF rendering would require embedding a Unicode TTF font (e.g., `pdfkit` + Noto Sans) in a future enhancement.
- **Live DB Financial Totals**: **DEFERRED** to M7-B.
