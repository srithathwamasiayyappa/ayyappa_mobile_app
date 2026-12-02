# SARANAM M7-CD — 14: Defect Register and Fixes

| Defect ID | Platform | Screen / File | Severity | Root Cause & Fix | Retest Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF-CD-01** | Mobile Android | `apps/mobile/android/app/src/main/AndroidManifest.xml` | **P1** | `expo-doctor` flagged non-CNG `android/` folder; inspection revealed `android.permission.CAMERA` was present in `app.json` but missing from `AndroidManifest.xml`. Added `<uses-permission android:name="android.permission.CAMERA"/>`. | **FIXED** (verified in file + `tsc.cmd --noEmit` PASS; device runtime deferred) |
| **DEF-CD-02** | Super Admin | `apps/admin-panel/src/app/page.tsx` | **P3** | Headless Chrome screenshot (`admin-home-1440.png`) showed duplicated/garbled UTF-8 mojibake copyright footer (`Â© 2026...` / `Ã‚Â© 2026...`). Cleaned to single UTF-8 `© 2026 Saranam Ayyappa Devotional Trust. All Rights Reserved.`. Note: Sanskrit mantra line (`Å›rÄ«...`) remains for follow-up cleanup. | **FIXED** (`next build` PASS) |
| **DEF-CD-03** | Backend PDF | `reviews-support-reports.service.ts` | **P2** | `buildSimplePdfBuffer` uses Type1 Helvetica and strips non-ASCII Unicode glyphs (Telugu/Hindi/Tamil/Kannada). Documented explicitly; ASCII/English PDFs verified `%PDF-1.4` + `%%EOF`. | **DOCUMENTED** |
