# SARANAM M7-E — 03: Expo and Native Configuration

## 1. Expo Doctor Analysis (`16/18` Passed, 2 Intentional Warnings)
1. **`react-native@0.77.1` vs `0.76.9`**: `apps/mobile/package.json` intentionally pins `react-native: "0.77.1"` with `"expo": { "install": { "exclude": ["react-native@~0.76.6"] } }`. Do **not** downgrade blindly; companion packages (`expo@~52.0.37`, `expo-camera@~16.0.18`, `expo-document-picker@~13.0.3`, `expo-image-picker@~16.0.6`, `expo-location@~18.0.10`, `expo-secure-store@~14.0.1`, `react-native-svg: 15.8.0`) are aligned.
2. **Non-CNG `android/` Directory Warning**: `apps/mobile/android/` is manually maintained alongside `app.json`. Native files must be audited directly (never run destructive `expo prebuild --clean`).

## 2. Android Native Audit (`apps/mobile/android/`)
- **Package ID**: `com.saranam.ayyappa` (`build.gradle` `namespace` & `applicationId`, `AndroidManifest.xml`).
- **Permissions**: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, `CAMERA` (added in M7-C/D and preserved). No background location permission requested.
- **Version Sync Note**: `android/app/build.gradle` & `package.json` are `1.0.16` (`versionCode 16`), while `app.json` lists `1.0.13` (`versionCode 13`). Align before M7-F release build.
- **Firebase & Signing**: `apps/mobile/google-services.json` & `android/app/google-services.json` present; `release` signing reads `SARANAM_RELEASE_STORE_FILE` / `KEY_ALIAS` / passwords from env/properties.

## 3. iOS Native Configuration Review (`apps/mobile/app.json`, `eas.json`)
- **Bundle ID**: `in.saranamayyappa.app` (preserved).
- **Apple / Google / Firebase**: `expo-apple-authentication`, `@react-native-google-signin/google-signin`, `@react-native-firebase/app|auth`, `GoogleService-Info.plist` present; `ascAppId: "6836253472"`, `appleTeamId: "Z8UNCTCRRH"`.
- **Usage Descriptions**: `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSLocationWhenInUseUsageDescription` configured.
- **Hardware Status**: Windows workstation; iOS simulator & physical iPhone QA remain **BLOCKED** until macOS/Xcode/device QA.
