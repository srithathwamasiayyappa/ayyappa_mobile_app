# SARANAM M7-G — 03: iOS Release Configuration

- **Bundle Identifier**: `in.saranamayyappa.app` (`apps/mobile/app.json`, `GoogleService-Info.plist`)
- **Version**: `1.0.16`, local `buildNumber: "15"`, `eas.json` `appVersionSource: "remote"`, `autoIncrement: true`
- **Capabilities**: `usesAppleSignIn: true`, `ITSAppUsesNonExemptEncryption: false`, `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSLocationWhenInUseUsageDescription`
- **Next Build Number**: Reconcile against previously reported TestFlight **Build 28** and App Store Connect / EAS remote history so next build is **`29+`**. No IPA generated or submitted.
