# SARANAM M7-F.3 — 02: iOS Release Readiness

- **Bundle Identifier**: `in.saranamayyappa.app` (`apps/mobile/app.json`, `GoogleService-Info.plist`).
- **Application Version**: `1.0.16` (`app.json`, `package.json`), local `ios.buildNumber: "15"`, `eas.json` `appVersionSource: "remote"`, `autoIncrement: true`, `ascAppId: "6836253472"`, `appleTeamId: "Z8UNCTCRRH"`.
- **Capabilities & Privacy Strings**: `usesAppleSignIn: true`, `ITSAppUsesNonExemptEncryption: false`, `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSLocationWhenInUseUsageDescription`, `GoogleService-Info.plist` present.
- **TestFlight Build 28 Reconciliation**: Previously uploaded TestFlight reached **Build 28**, whereas local `app.json` has `buildNumber: "15"`. Before running `eas build --platform ios --profile production`, run `npx eas-cli build:version:get --platform ios` and confirm App Store Connect's highest build (`28+`) so the next build is `29+` (or higher).
- **Monetization Restrictions**: Paid booking/product/event flags remain `false`.
- **Status**: **PREPARED / BLOCKED** (Windows host; macOS/Xcode/physical iPhone QA unavailable; no TestFlight build submitted).
