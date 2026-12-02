# SARANAM M7-A.1 — 09: Remaining Database, Device & Production QA Handoff

Per M7-A.1 constraints, no database migrations were executed and no store/EAS/production builds were created. The following items remain **DEFERRED / UNRESOLVED** until M7-B through M7-E:

1. **M7-B — Consolidated Database Migrations & Live MySQL Verification**:
   - Execute consolidated M1–M6 Prisma migrations (`prisma migrate deploy`) against staging MySQL.
   - Verify foreign keys, unique constraints, concurrent slot-hold locking, and real SQL queries.
2. **M7-C / M7-D — Physical Device & Browser Hardware QA**:
   - Run `npx expo-doctor` in a networked environment.
   - Test native `CameraView` QR scanning (`QrScannerScreen.tsx`) and `DocumentPickerCard` (camera, gallery, PDF) on physical iOS and Android devices.
   - Test browser `BarcodeDetector` camera QR scanning in Chrome/Edge/Android WebView.
3. **M7-E — Production Hardening & Controlled Rollout**:
   - Real authentication/OTP, storage bucket ACLs, production secrets, and staged feature-flag rollout.
