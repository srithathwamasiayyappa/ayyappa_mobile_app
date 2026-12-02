# SARANAM M7-CD — 06: Android Physical Device QA

- **ADB Detection (`adb.exe devices -l`)**: `List of devices attached` — **0 physical Android devices** and **0 Android Virtual Devices (AVDs)** available on the workstation.
- **Verdict**: **BLOCKED / NOT TESTED** (hardware unavailable).
- **Pre-Device Fix Applied**: Added `<uses-permission android:name="android.permission.CAMERA"/>` to `apps/mobile/android/app/src/main/AndroidManifest.xml` so the next Android dev/APK build includes camera permission.
