# SARANAM M7-CD — 10: Super Admin Runtime QA

- **Execution Method**: Served Next.js static export (`apps/admin-panel/out`) on `127.0.0.1:4174` and inspected in headless Chrome at `1440x900` and `390x844`.
- **Results**:
  - Clean login screen render (`scrollWidth: 1440`, `innerWidth: 1440`, `0` horizontal overflow, `0` console/page errors).
  - **Defect Found & Fixed (`DEF-CD-02`)**: Visual screenshot inspection (`admin-home-1440.png`) detected UTF-8 mojibake in the footer copyright line (`Â© 2026 ...` / `Ã‚Â© 2026 ...`) in `apps/admin-panel/src/app/page.tsx`. Fixed and rebuilt `apps/admin-panel` (`next build` PASS).
- **Evidence**: `docs/audit/artifacts/m7-cd/admin/admin-home-1440.png` and `admin-home-390.png`.
