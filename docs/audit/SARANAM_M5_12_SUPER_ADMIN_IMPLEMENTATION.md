# SARANAM M5-12 — Super Admin Panel (apps/admin-panel) M5 Implementation

- **Component:** `apps/admin-panel/src/app/components/M5PaymentsAndKycManager.tsx`
- **Capabilities:**
  - Temple Payment Accounts approval/rejection/suspension (`adminFetch`)
  - Devotee Identity Verifications review (`VERIFIED` / `REJECTED`)
  - Payment Monitoring, Refund Monitoring & Payment Dispute resolution
  - Direct Temple Financial Oversight (`expectedBookingValueInr`, `verifiedTemplePaymentAmountInr`, `verifiedRefundAmountInr`, `netVerifiedTempleAmountInr`, explicitly labeled as direct temple transactions, not platform revenue)
- **Wiring:** Integrated into `apps/admin-panel/src/app/page.tsx` (`payments_kyc_m5` tab).
- **Build Check:** `npm --prefix apps/admin-panel run build` PASSED.
