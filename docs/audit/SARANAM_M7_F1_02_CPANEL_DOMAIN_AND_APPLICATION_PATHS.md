# SARANAM M7-F.1 — 02: cPanel Domain and Application Paths

- **Known Domains From Source (`main.ts`, `.env.production`)**:
  - Backend API: `https://backendapis.saranamayyappa.in`
  - Website: `https://saranamayyappa.in`, `https://www.saranamayyappa.in`
  - Super Admin: `https://admin.saranamayyappa.in`
- **Actual cPanel Username & Document Roots**: **BLOCKED** until administrator runs the read-only WHM discovery command:
  ```bash
  grep -E "saranamayyappa" /etc/userdatadomains /etc/httpd/conf/httpd.conf 2>/dev/null | head -n 40
  grep -rn "PassengerAppRoot\|DocumentRoot\|ServerName" /etc/apache2/conf.d/userdata/std/2_4/*/*saranam* /etc/apache2/conf/httpd.conf 2>/dev/null | head -n 40
  ```
