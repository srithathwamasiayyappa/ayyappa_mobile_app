# SARANAM M7-G — 07: Final Test and Build Results

| Verification Gate | Command | Result |
| :--- | :--- | :--- |
| **API Jest Suite** | `npm --prefix apps/api test` | **PASS — 34/34 suites, 68/68 tests** |
| **Prisma Validate & Generate** | `npx --prefix apps/api prisma validate` & `prisma generate` | **PASS** (no migration executed) |
| **Backend Build** | `npm --prefix apps/api run build` | **PASS** (`nest build`) |
| **Mobile TypeScript** | `.\apps\mobile\node_modules\.bin\tsc.cmd -p apps/mobile/tsconfig.json --noEmit` | **PASS** (`0` errors) |
| **Website Production Build** | `npm --prefix apps/website run build` | **PASS** (`vite build`) |
| **Super Admin Production Build** | `npm --prefix apps/admin-panel run build` | **PASS** (`next build`) |
| **Expo Doctor** | `npx --prefix apps/mobile expo-doctor` | **PARTIAL (`16/18`)** (`react-native@0.77.1` pin + non-CNG `android/`) |
| **Connected Physical Devices** | `adb.exe devices -l` | **BLOCKED** (`0` Android devices; Windows host) |
