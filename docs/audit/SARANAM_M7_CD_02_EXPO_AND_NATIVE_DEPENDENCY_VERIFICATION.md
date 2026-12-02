# SARANAM M7-CD — 02: Expo and Native Dependency Verification

- **Expo Doctor (`npx --prefix apps/mobile expo-doctor`)**: Executed with network access -> **16/18 checks passed, 2 checks failed** (`PARTIAL / WARNING`):
  1. `react-native@0.77.1` vs Expo SDK 52 expected `0.76.9` (pre-existing version mismatch; no unnecessary SDK upgrade performed per instructions).
  2. Non-CNG project warning: `apps/mobile/android/` native folder exists alongside `app.json` config.
- **Confirmed Defect Found & Fixed (`DEF-CD-01`)**: Because `apps/mobile/android/` exists, `app.json` permissions are not auto-synced; `android.permission.CAMERA` was missing from `apps/mobile/android/app/src/main/AndroidManifest.xml` and was added.
- **Verified Packages**: `expo-camera@~16.0.18`, `expo-document-picker@~13.0.3`, `expo-image-picker@~16.0.6`, `expo-location`, `expo-secure-store`, `react-native-svg: 15.8.0`, `qrcode@^1.5.4`.
- **Bundle IDs Preserved**: iOS `in.saranamayyappa.app`, Android `com.saranam.ayyappa`.
