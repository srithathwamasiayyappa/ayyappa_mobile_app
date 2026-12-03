# SARANAM M7-F.3 — 03: Native Build Compatibility

- **Expo SDK**: `~52.0.37`, **React Native**: `0.77.1` (intentionally pinned via `expo.install.exclude: ["react-native@~0.76.6"]` in `apps/mobile/package.json`), **React**: `18.3.1`, **newArchEnabled**: `false` (`app.json`).
- **TypeScript Gate**: `.\apps\mobile\node_modules\.bin\tsc.cmd -p apps/mobile/tsconfig.json --noEmit` -> **PASS (`0` errors)**.
- **Expo Doctor**: **16/18** (`PARTIAL`) due to intentional `react-native@0.77.1` pin and manually maintained non-CNG `android/` directory.
- **Development Build Commands (Isolated QA)**:
  - Android local dev build: `npx --prefix apps/mobile expo run:android`
  - Android EAS preview APK: `npx eas-cli build --platform android --profile preview`
  - iOS EAS preview simulator/device: `npx eas-cli build --platform ios --profile preview`
  - *(Do NOT run `--profile production` until M7-F.1/M7-F.2 gates are cleared.)*
