# SARANAM M7-E — 05: Private Storage and Encryption

## 1. Storage Architecture (`apps/api/src/modules/pooja-payments/private-document.service.ts`)
- **Configurable External Root**: Added `PRIVATE_DOC_STORAGE_DIR` support so production stores encrypted files **outside** `public_html` and `apps/api` (e.g., `/home/<cpanel_user>/saranam_private_docs` with `chmod 700` owned by the Passenger app user).
- **AES-256-GCM Encryption**: 12-byte random IV + 16-byte GCM authTag + ciphertext; SHA-256 hash recorded; magic-byte validation (`JPEG`, `PNG`, `WebP`, `PDF`) and 10 MB size cap enforced.
- **Fail-Closed Key Validation**: In `NODE_ENV=production`, `PRIVATE_DOC_ENCRYPTION_KEY` (>= 32 chars, hashed to 256-bit AES key) is **mandatory**; missing key throws `InternalServerErrorException` (verified in `m7e-readiness.spec.ts`).

## 2. Key Management & Rotation
- Generate with `openssl rand -hex 32` (64 hex chars). Store only in protected server `.env` (`chmod 600`), never in git or reports.
- Do not rotate `PRIVATE_DOC_ENCRYPTION_KEY` in production without a versioned key-ID re-encryption migration script so existing KYC/payment documents remain decryptable.
