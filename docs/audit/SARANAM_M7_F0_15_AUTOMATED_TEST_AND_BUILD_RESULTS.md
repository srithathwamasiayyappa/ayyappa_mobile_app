# SARANAM M7-F.0 — 15: Automated Test and Build Results

| Gate | Command | Result |
| :--- | :--- | :--- |
| **API Jest Suite** | `npm --prefix apps/api test` | **PASS — 34/34 suites, 68/68 tests** (includes `m7f0-release-candidate.spec.ts`) |
| **Backend Build** | `npm --prefix apps/api run build` | **PASS** (`nest build`) |
| **Mobile TypeScript** | `.\apps\mobile\node_modules\.bin\tsc.cmd -p apps/mobile/tsconfig.json --noEmit` | **PASS** (`0` errors) |
| **Website Build** | `npm --prefix apps/website run build` | **PASS** (`vite build`) |
| **Super Admin Build** | `npm --prefix apps/admin-panel run build` | **PASS** (`next build`) |
| **Prisma Validate & Generate** | `npx --prefix apps/api prisma validate` & `prisma generate` | **PASS** |
| **Expo Doctor** | `npx --prefix apps/mobile expo-doctor` | **PARTIAL (`16/18`)** (intentional `react-native@0.77.1` pin + non-CNG `android/`) |
