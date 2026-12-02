# SARANAM M7-A.1 — 05: Super Admin Parity & Authorized Document Preview

## 1. Authorized Document Preview (`apps/admin-panel/src/app/components/M5PaymentsAndKycManager.tsx`)
- Added **Preview Document** actions on both **Devotee KYC Queue** (`k.documents`) and **Temple Payment Accounts** (`latest.documents`).
- Fetches protected endpoints (`/admin/identity-verifications/documents/:docId` and `/admin/temple-payment-accounts/documents/:docId`) using `adminFetch` with Super Admin Bearer token.
- Renders image (`<img>`) or PDF (`<iframe>`) inside a modal using `URL.createObjectURL(blob)` and cleans up via `URL.revokeObjectURL(...)` on close and unmount.

## 2. Super Admin 5-Language Support
- Added `apps/admin-panel/src/lib/adminI18n.ts` (`en`, `te`, `hi`, `ta`, `kn`).
- Wired `selectedLang` from `apps/admin-panel/src/app/page.tsx` into sidebar navigation, header titles, `PoojaBookingsManager.tsx`, `M5PaymentsAndKycManager.tsx`, and `M6TempleOperationsManager.tsx`.
