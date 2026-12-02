# SARANAM M7-CD — 15: Automated Test and Build Results

| Check | Command | Result |
| :--- | :--- | :--- |
| **API Jest Suite** | `npm --prefix apps/api test` | **PASS** — **32/32 suites, 58/58 tests** |
| **Backend Build** | `npm --prefix apps/api run build` | **PASS** (`nest build`) |
| **Mobile TypeScript** | `.\apps\mobile\node_modules\.bin\tsc.cmd -p apps/mobile/tsconfig.json --noEmit` | **PASS** (`0` errors) |
| **Website Build** | `npm --prefix apps/website run build` | **PASS** (`vite build`, `1708` modules) |
| **Super Admin Build** | `npm --prefix apps/admin-panel run build` | **PASS** (`next build`, static `out/`) |
| **Prisma Validate & Generate** | `npx --prefix apps/api prisma validate` & `prisma generate` | **PASS** (no DB migration run) |
| **Expo Doctor** | `npx --prefix apps/mobile expo-doctor` | **PARTIAL / 2 FAILED** (`16/18`: `react-native@0.77.1` vs `0.76.9`; non-CNG `android/` sync warning) |
| **Headless Chrome Browser QA** | `qa-browser-runner.mjs` | **PASS (MOCKED)** — 40/40 viewport-route checks, 0 overflows, 5/5 languages, 0 console/page errors |
