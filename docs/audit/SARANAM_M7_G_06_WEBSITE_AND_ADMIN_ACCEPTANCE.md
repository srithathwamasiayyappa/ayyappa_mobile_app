# SARANAM M7-G — 06: Website and Super Admin Acceptance

- **Website (`apps/website`)**:
  - `vite build` **PASS**; headless Chrome QA **40/40** viewport-route checks (`1440px`–`360px`, `0` overflows, `0` console/page errors, 5-language visual QA) against isolated QA mock API.
  - `website-release.zip` points to `https://backendapis.saranamayyappa.in/api/v1` with zero QA mock URLs or secrets.
- **Super Admin (`apps/admin-panel`)**:
  - `next build` (`out/`) **PASS**; static export verified in headless Chrome (`0` errors, copyright encoding fixed).
  - `admin-release.zip` contains zero pre-rendered admin data or secrets; live authenticated admin QA remains **DEFERRED** until M7-F.2 DB & deployment.
