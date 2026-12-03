# SARANAM M7-F.0 — 02: Mobile Version and Native Config

| Config File | App Version | Android `versionCode` | iOS `buildNumber` | Package / Bundle ID |
| :--- | :--- | :--- | :--- | :--- |
| `apps/mobile/app.json` | `1.0.16` | `16` | `15` (`autoIncrement: true` in `eas.json`) | `com.saranam.ayyappa` / `in.saranamayyappa.app` |
| `apps/mobile/package.json` | `1.0.16` | — | — | — |
| `apps/mobile/android/app/build.gradle` | `1.0.16` | `16` | — | `com.saranam.ayyappa` |

- **Expo Doctor**: `16/18` (`react-native@0.77.1` intentionally pinned via `expo.install.exclude: ["react-native@~0.76.6"]`; non-CNG `android/` directory maintained directly with `CAMERA` permission preserved in `AndroidManifest.xml`).
- **No store/EAS build executed** in M7-F.0.
