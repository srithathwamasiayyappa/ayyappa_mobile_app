# SARANAM M7-F.3 — 05: Release Version Configuration

| Platform | Package / Bundle ID | Version | Local Build / Code | Remote / Store Baseline | Recommended Next Build |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Android** | `com.saranam.ayyappa` | `1.0.16` | `versionCode 16` | Verify Play Console highest `versionCode` | `max(16, play_highest) + 1` (e.g. `17` if `16` is uploaded) |
| **iOS** | `in.saranamayyappa.app` | `1.0.16` | `buildNumber "15"` | Reported TestFlight **Build 28** | `max(28, asc_highest) + 1` -> **`29+`** via `eas build:version:set` / `autoIncrement` |
| **Website / Admin / API** | — | `1.0.16-rc1` | Commit `fdfcf66` + M7-F.0 | Preserved in `release-candidate/saranam-m7/` | Deploy only after M7-F.1 & M7-F.2 |
