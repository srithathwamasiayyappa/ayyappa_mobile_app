# SARANAM_M1_10 — Build & Typecheck Verification Matrix

| App / Package | Command | Result | Notes |
| --- | --- | --- | --- |
| `apps/api` | `tsc.cmd -p apps/api/tsconfig.json --noEmit` | **PASS** (exit 0) | Zero TypeScript errors |
| `apps/api` | `npm --prefix apps/api run build` | **PASS** (exit 0) | NestJS `nest build` succeeded |
| `apps/mobile` | `tsc.cmd -p apps/mobile/tsconfig.json --noEmit` | **PASS** (exit 0) | Zero TypeScript errors |
| `apps/admin-panel` | `tsc.cmd -p apps/admin-panel/tsconfig.json --noEmit` | **PASS** (exit 0) | Zero TypeScript errors |
| `apps/admin-panel` | `npm --prefix apps/admin-panel run build` | **PASS** (exit 0) | Next.js production build succeeded |
| `apps/website` | `npm --prefix apps/website run build` | **PASS** (exit 0) | Vite production build succeeded (`dist/` generated) |
| Live MySQL/MariaDB | `prisma migrate deploy` / `SHOW TABLES` | **BLOCKED** | Local workstation cannot reach live DB |
| Live Android/iOS E2E | Runtime simulator / device run | **NOT TESTED** | No live backend/DB or native build run in M1 |
