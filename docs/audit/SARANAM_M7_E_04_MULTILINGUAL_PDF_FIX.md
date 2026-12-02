# SARANAM M7-E — 04: Multilingual PDF Generation Fix (DEF-CD-03)

## 1. Root Cause & Solution
- Previously, `buildSimplePdfBuffer` used PDF Type1 `Helvetica` and stripped non-ASCII Indic glyphs.
- Replaced PDF report export path with `buildUnicodeReportPdfBuffer` in `apps/api/src/modules/temple-operations/reviews-support-reports.service.ts` powered by **`pdfkit`** (pure JS, cPanel Passenger compatible, no Chromium dependency) + **5 bundled SIL OFL Google Noto Sans TTF fonts** under `apps/api/assets/fonts/`:
  - `NotoSans-Regular.ttf` (English, digits, `₹` INR symbol)
  - `NotoSansTelugu-Regular.ttf` (Telugu)
  - `NotoSansDevanagari-Regular.ttf` (Hindi)
  - `NotoSansTamil-Regular.ttf` (Tamil)
  - `NotoSansKannada-Regular.ttf` (Kannada)
- Implemented `segmentByScript()` to switch fonts inline within mixed-script cells, repeated headers across pages, alternating row shading, summary totals, and `Page X of Y` footers (`lineBreak: false` so footers never trigger trailing blank pages).

## 2. Visual & Automated Verification
- Generated 55-row multi-page 5-language sample PDF (`docs/audit/artifacts/m7-cd/reports/sample-multilingual-5lang.pdf`, `29,032` bytes) and rendered it in headless Chrome (`sample-multilingual-5lang.png`), visually confirming Telugu, Hindi, Tamil, Kannada, English, and `₹` shaping.
- Automated test added in `apps/api/test/m7e-readiness.spec.ts`.
