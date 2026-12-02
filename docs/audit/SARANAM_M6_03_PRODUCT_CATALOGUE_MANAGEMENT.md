# SARANAM M6-03 — Product Catalogue Management

- **Master Categories:** `ProductCategory` managed by Super Admin (`GET/POST /api/v1/admin/product-categories`).
- **Temple Products:** `TempleProduct` managed by Dharmakartha (`GET/POST/PATCH/DELETE /api/v1/dharma-kartha/temples/:templeId/products`).
- **Publication & Archival:** Only `PUBLISHED` products on `PUBLISHED`/`APPROVED` temples appear publicly (`GET /api/v1/temples/:templeId/products`). Deleting a product with existing reservations archives it (`status = 'ARCHIVED'`).
