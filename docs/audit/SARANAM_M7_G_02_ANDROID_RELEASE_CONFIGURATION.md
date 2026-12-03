# SARANAM M7-G — 02: Android Release Configuration

- **Package Identifier**: `com.saranam.ayyappa` (`apps/mobile/android/app/build.gradle`, `AndroidManifest.xml`, `google-services.json`)
- **Version**: `versionName "1.0.16"`, `versionCode 16`
- **Signing & Firebase**: `release-signing.properties` and `google-services.json` present
- **Permissions**: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, `CAMERA` (`AndroidManifest.xml`)
- **Next Build Version**: Verify Google Play Console highest `versionCode`; use `max(16, play_highest) + 1` (e.g., `17+`). No AAB generated.
