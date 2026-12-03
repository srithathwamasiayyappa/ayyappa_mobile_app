# SARANAM M7-F.3 — 01: Android Release Readiness

- **Package Identifier**: `com.saranam.ayyappa` (`apps/mobile/android/app/build.gradle`, `AndroidManifest.xml`, `google-services.json`).
- **Current Version**: `versionName "1.0.16"`, `versionCode 16` (`build.gradle` & `app.json` & `package.json`).
- **Signing Configuration**: `apps/mobile/android/release-signing.properties` present (`True`); `build.gradle` reads `SARANAM_RELEASE_STORE_FILE`, `SARANAM_RELEASE_KEY_ALIAS`, `SARANAM_RELEASE_STORE_PASSWORD`, `SARANAM_RELEASE_KEY_PASSWORD`.
- **Firebase & Assets**: `google-services.json` (`com.saranam.ayyappa`), `icon.png`, `splash.png`, `adaptive-icon.png` all verified present.
- **Permissions**: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, `CAMERA` (`AndroidManifest.xml`).
- **Next Build Version Strategy**: Verify highest uploaded `versionCode` in Google Play Console before building; if Play Console already has `>=16`, increment `versionCode` to `highest + 1` (e.g., `17+`) before running `eas build --platform android --profile production`.
- **Status**: **PREPARED** (no production AAB generated or submitted; physical Android device QA **BLOCKED**).
