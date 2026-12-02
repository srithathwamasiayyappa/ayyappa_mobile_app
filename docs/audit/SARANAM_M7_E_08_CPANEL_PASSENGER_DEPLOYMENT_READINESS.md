# SARANAM M7-E — 08: cPanel / Phusion Passenger Deployment Readiness

- **Entrypoint (`apps/api/app.js`)**: Resolves `__dirname`, loads `.env`, boots `dist/src/main.js` (verified present after `nest build`).
- **Build Artifacts Required**: `dist/`, `assets/fonts/` (Noto Sans TTFs), `prisma/schema.prisma`, generated `@prisma/client`, `node_modules/` (or `pnpm install --prod`), `app.js`, and `.env` (`chmod 600`, outside `public_html`).
- **Compatibility**: NestJS 10, Prisma 6, Firebase Admin 14, and `pdfkit` are all pure JS/Node-compatible with CloudLinux Node.js Selector (Node 20/22 LTS recommended; verify exact Passenger Node version on server).
- **Restart & Logs**: `mkdir -p tmp && touch tmp/restart.txt`; inspect Passenger stderr logs and `/api/v1/health`.
