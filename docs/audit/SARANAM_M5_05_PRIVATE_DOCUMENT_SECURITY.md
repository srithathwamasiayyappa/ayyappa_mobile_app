# SARANAM M5-05 — Private Document Security

- **Service:** `apps/api/src/modules/pooja-payments/private-document.service.ts`
- **Controls Implemented:**
  - Stored outside public web directories (`apps/api/private_uploads/m5_docs/`) using UUID `storageKey`s.
  - Server-side magic-byte validation (`%PDF`, JPEG, PNG, WebP) and 10 MB size cap.
  - SHA-256 hash computation for integrity and duplicate screenshot detection.
  - AES-256-GCM encryption at rest (`PRIVATE_DOC_ENCRYPTION_KEY`; fails closed in `NODE_ENV === 'production'` if unconfigured).
  - Path traversal rejection and strict authenticated retrieval (`GET /users/me/verification/documents/:docId` enforces `doc.userId === user.id`; Admin document endpoints require `@AdminOnly()`).
  - Every read logged to `PrivateDocumentAccessLog`.
