# SARANAM M6-10 — Dashboards, Reports & Analytics

- **Temple Operations Report (`GET /api/v1/dharma-kartha/temples/:templeId/reports/operations`):** Dynamically computes bookings, verified temple receipts (excluding unverified submissions!), verified refunds, net verified receipts, inventory counts/low-stock alerts, and QR check-ins.
- **CSV Export (`GET /api/v1/dharma-kartha/temples/:templeId/reports/bookings.csv`):** Restricted to `OWNER` / `ADMINISTRATOR` (`VIEWER` blocked with `403`); escapes leading `=`, `+`, `-`, `@`, `\t`, `\r` characters to prevent CSV formula injection.
- **Platform Analytics (`GET /api/v1/admin/platform-analytics`):** Dynamic Super Admin queries across verified temples, products, reservations, events, check-ins, and reviews.
