# SARANAM M7-F.0 — 03: Emergency Security Containment

- **Confirmed Live Exposure**: `https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` (`200`, `3784` bytes) and `/api/v1/dharma-kartha/dashboard` (`200`, `83` bytes) return JSON unauthenticated.
- **Standalone Emergency Containment Artifact**: `release-candidate/saranam-m7/security-containment/apache-emergency-containment.conf`
  - Blocks `/api/v1/admin/*`, `/api/v1/dharma-kartha/*`, and `/api/v1/users/me/*` with HTTP `403` at Apache layer without waiting for M7-F.2 DB migrations, while preserving public devotional endpoints (`/health`, `/temples`, `/panchangam`, `/festivals`, `/slokas`, `/categories`).
- **Status**: **UNRESOLVED** until administrator authorizes applying containment or deploying M7-F.
