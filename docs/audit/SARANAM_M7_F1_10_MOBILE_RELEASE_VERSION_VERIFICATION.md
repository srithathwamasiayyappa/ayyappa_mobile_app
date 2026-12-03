# SARANAM M7-F.1 — 10: Mobile Release Version Verification

- **Local Config**: `app.json` (`1.0.16`, Android `versionCode 16`, iOS `buildNumber "15"`), `package.json` (`1.0.16`), `android/app/build.gradle` (`1.0.16`, `versionCode 16`), `eas.json` (`autoIncrement: true` for production iOS).
- **Remote Store Check Required Before Next Build**:
  - Previously reported TestFlight build reached **Build 28**, which is higher than local `ios.buildNumber: "15"`.
  - Before generating any EAS production build, run `eas build:version:get --platform ios` and `eas build:version:get --platform android` (and check App Store Connect / Google Play Console highest uploaded build/versionCode) so the next build exceeds `28` (iOS) and Play Console's highest `versionCode` (Android).
- **Expo Doctor**: Remains **PARTIAL (`16/18`)** (`react-native@0.77.1` pin + non-CNG `android/`).
