# SARANAM M7-F.0 — 11: Mobile Release Preparation

- **Identifiers**: Android `com.saranam.ayyappa`, iOS `in.saranamayyappa.app`, version `1.0.16`, `versionCode 16`, iOS `buildNumber 15` (`autoIncrement: true`).
- **Future Commands (Not Executed)**:
  - Android dev: `npx --prefix apps/mobile expo run:android`
  - Android internal APK: `eas build --platform android --profile preview`
  - Android Play Store AAB: `eas build --platform android --profile production`
  - iOS TestFlight / App Store: `eas build --platform ios --profile production` (requires macOS / EAS cloud + Apple credentials).
- **Monetization Flags**: Paid booking/product/event/review flags remain `false`.
