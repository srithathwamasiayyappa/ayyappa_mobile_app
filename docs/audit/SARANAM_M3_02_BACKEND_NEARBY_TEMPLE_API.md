# SARANAM_M3_02 — Backend Nearby Temple API

- **Endpoint**: `@Public() @Get('nearby')` on `TemplesController` (registered before `@Get(':id')`).
- **Validation**: `latitude` (`[-90, 90]`), `longitude` (`[-180, 180]`), `radiusKm` (`5, 10, 25, 50, 100`, default `25`), `page` (`>= 1`), `limit` (`1..50`).
- **Distance & Filtering**: Bounding-box Prisma query excluding `status !== 'PUBLISHED'`, `isVerified !== true`, and `null` coordinates; exact straight-line Haversine distance (`calculateHaversineKm`); radius filtering; stable sort (`nearest` / `name` / `featured` + `id ASC`); pagination applied after distance filtering; `distanceType: 'STRAIGHT_LINE_KM'`.
- **Data Minimization**: Excludes `verificationNotes`, `memberships`, and `verificationDocs`.
