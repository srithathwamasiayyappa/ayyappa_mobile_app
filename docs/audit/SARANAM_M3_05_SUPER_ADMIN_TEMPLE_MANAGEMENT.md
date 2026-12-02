# SARANAM_M3_05 — Super Admin Temple Management & Discovery Moderation

- **Backend Admin APIs (`apps/api/src/modules/admin/admin.controller.ts`, `@AdminOnly()`)**:
  - `GET /api/v1/admin/temples/discovery-audit`: Filter by `city`, `district`, `state`, `deity`, `status`, `missingCoordinates`, `invalidCoordinates`, `featuredOnly`, `q`; computes `completeness` flags (`hasCoordinates`, `hasInvalidCoordinates`, `hasAddress`, `hasPrimaryDeity`, `hasImage`, `hasTimings`, `hasVisitorInfo`).
  - `POST /api/v1/admin/temples/:id/discovery-update`: Update `latitude`, `longitude`, `coordinateVerified`, `isFeatured`, `templeType`, `status`, `verificationNotes` with `AdminAuditLog` entry.
  - `GET /api/v1/admin/temples/:id/documents` & `POST /api/v1/admin/temples/:id/documents/:docId/review`: Review private trustee verification documents (`APPROVED`, `REJECTED`, `MORE_INFO_REQUIRED`) with `AdminAuditLog`.
- **Admin UI (`apps/admin-panel/src/app/components/DharmaKarthaManager.tsx`)**: Added `toggleFeaturedTemple` using `adminFetch` alongside temple approval/rejection controls.
