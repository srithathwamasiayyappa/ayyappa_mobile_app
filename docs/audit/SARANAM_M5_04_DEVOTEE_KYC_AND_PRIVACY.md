# SARANAM M5-04 — Purpose-Specific Devotee KYC & Privacy

- **Service:** `apps/api/src/modules/pooja-payments/kyc-verification.service.ts`
- **Policy Model:** `VerificationPolicy` (configurable per temple or service; free browsing and general content never require KYC).
- **Document Types:** `PASSPORT`, `DRIVING_LICENCE`, `VOTER_ID`, `UTILITY_BILL`, `OTHER_APPROVED` (Aadhaar is NOT required by default).
- **Address Proof:** Required only when `policy.requiresAddressProof === true`.
- **Consent & Privacy Notice:** Explicit consent acceptance, version, purpose, and timestamp recorded on `UserIdentityVerification`.
- **Dharmakartha Privacy Boundary:** Temple staff view summarized KYC eligibility status without unrestricted access to raw devotee government IDs.
