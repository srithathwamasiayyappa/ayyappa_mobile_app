# SARANAM M7-A.1 — 01: Native QR Implementation Report

## 1. Mobile Native Camera QR Scanner (`apps/mobile`)
- **Dependencies Installed**: `expo-camera@~16.0.18`, `qrcode@^1.5.4`, `@types/qrcode@^1.5.5`.
- **App Permissions (`apps/mobile/app.json`)**: Added `"CAMERA"` Android permission, iOS `NSCameraUsageDescription` / `NSPhotoLibraryUsageDescription`, and `"expo-camera"` plugin.
- **Scanner Screen (`apps/mobile/src/features/pooja/screens/QrScannerScreen.tsx`)**:
  - Uses `CameraView` (`barcodeTypes: ['qr']`), `useCameraPermissions()`, torch toggle (`enableTorch`), scan lock preventing duplicate redemption on rapid frames, `Linking.openSettings()` when permission is denied, manual `passCode` fallback input, and check-in result states.
  - Wired into `apps/mobile/src/features/pooja/screens/DharmaKarthaOperationsScreen.tsx`.
- **Devotee QR Pass Display (`apps/mobile/src/features/pooja/components/QrPassDisplay.tsx`)**:
  - Renders a real scannable SVG QR matrix via `qrcode` + `react-native-svg` (not plain text).
  - Wired into `MyOperationsScreen.tsx` and `MyPoojaBookingsScreen.tsx`.

## 2. Website QR Pass & Browser Scanner (`apps/website`)
- **Devotee QR Pass (`apps/website/src/MyOperationsPage.jsx`)**: Renders scannable QR image via `QRCode.toDataURL(...)` (`qrcode`).
- **Dharmakartha Browser QR Scanner (`apps/website/src/DharmaKarthaOperationsPage.jsx`)**: Uses `navigator.mediaDevices.getUserMedia` + `window.BarcodeDetector({ formats: ['qr_code'] })` with explicit unavailable/permission-denied fallback to manual `passCode` entry.

## 3. Runtime Gap Note
- Physical-device iOS/Android camera hardware scanning requires a real device or dev client and remains **DEFERRED** to M7-C/M7-D.
