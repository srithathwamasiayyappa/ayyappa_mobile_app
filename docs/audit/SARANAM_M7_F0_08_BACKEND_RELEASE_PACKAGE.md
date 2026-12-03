# SARANAM M7-F.0 — 08: Backend Release Package

- **Archive**: `release-candidate/saranam-m7/backend-release.zip`
- **Contents**: `dist/` (compiled NestJS + `jobs/run-jobs.cli.js`), `assets/fonts/` (all 5 Noto Sans TTFs), `app.js` (Passenger entry), `package.json`, `pnpm-lock.yaml`, `prisma/schema.prisma`, `prisma/migrations/`, `.env.example`.
- **Exclusions**: `.env*` secrets, `private_uploads/`, `node_modules/` (must run `pnpm install --prod` + `npx prisma generate` on target Linux host so Linux Prisma engines are installed).
