# SARANAM M7-E — 18: Automated Test and Build Results

| Gate | Command | Result | Notes |
| :--- | :--- | :--- | :--- |
| **API Jest Suite** | `npm --prefix apps/api test` | **PASS** | **33/33 test suites passed, 63/63 tests passed** (includes `m7e-readiness.spec.ts` & `m7a1-gap-closure.spec.ts`) |
| **Backend Build** | `npm --prefix apps/api run build` | **PASS** | `nest build` exited 0 |
| **Prisma Validate & Generate** | `npx --prefix apps/api prisma validate` & `prisma generate` | **PASS** | Validated with placeholder `DATABASE_URL`; no DB migration executed |
| **Mobile TypeScript** | `.\apps\mobile\node_modules\.bin\tsc.cmd -p apps/mobile/tsconfig.json --noEmit` | **PASS** | 0 errors |
| **Website Production Build** | `npm --prefix apps/website run build` | **PASS** | `vite build` (`1708` modules) |
| **Super Admin Production Build** | `npm --prefix apps/admin-panel run build` | **PASS** | `next build` (static `out/`) |
| **Expo Doctor** | `npx --prefix apps/mobile expo-doctor` | **PARTIAL (`16/18`)** | Intentional `react-native@0.77.1` pin (`expo.install.exclude` in `package.json`) + non-CNG `android/` directory warning |
