# SARANAM M7-E — 01: Production Infrastructure Inventory

- **Expected Hosting Stack**: cPanel/WHM, Apache, Phusion Passenger (`apps/api/app.js` entry point), MariaDB/MySQL (`prisma/schema.prisma` `provider = "mysql"`).
- **Direct Server SSH/WHM Access**: **Not available** from local workstation; read-only verification commands provided below for the server administrator.
- **Verified Application Domains & Configuration**:
  - **Backend API**: `https://backendapis.saranamayyappa.in` (`api/v1` prefix, `apps/api/app.js`, `dist/src/main.js`).
  - **Website**: `https://saranamayyappa.in`, `https://www.saranamayyappa.in` (`apps/website`, Vite SPA).
  - **Super Admin**: `https://admin.saranamayyappa.in` (`apps/admin-panel`, Next.js static `out/`).
  - **Mobile IDs**: Android `com.saranam.ayyappa`, iOS `in.saranamayyappa.app`.
- **Administrator Read-Only Inspection Commands**:
  ```bash
  uname -a && cat /etc/os-release
  node -v && npm -v && httpd -v && passenger-config --version
  mysql --version && df -h && free -m
  ```
