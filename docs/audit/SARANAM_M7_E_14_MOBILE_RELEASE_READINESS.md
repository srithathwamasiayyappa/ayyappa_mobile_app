# SARANAM M7-E — 14: Mobile Release Readiness

- **Identifiers Preserved**: Android `com.saranam.ayyappa`, iOS `in.saranamayyappa.app`.
- **TypeScript & Native Config**: `tsc.cmd --noEmit` **PASS**; `AndroidManifest.xml` includes `CAMERA` and foreground location only; `google-services.json` and `GoogleService-Info.plist` present.
- **Future Release Checklist (Not Executed in M7-E)**:
  1. Align `app.json` version (`1.0.13` / `13`) with `package.json` & `build.gradle` (`1.0.16` / `16`).
  2. Configure Android release keystore env vars (`SARANAM_RELEASE_STORE_FILE`, `KEY_ALIAS`, passwords).
  3. Complete physical Android & macOS/iOS device QA (`CameraView`, `DocumentPickerCard`, GPS) before generating EAS production builds (`eas build --profile production`).
