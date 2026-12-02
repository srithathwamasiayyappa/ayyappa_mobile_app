# SARANAM M7-E — 15: Platform Compliance and Feature Flags

- **Disabled Production Safety Defaults**:
  - `pooja_paid_booking_enabled`: `false`
  - `product_paid_reservation_enabled`: `false`
  - `event_paid_registration_enabled`: `false`
  - `public_reviews_enabled`: `false`
  - No payment gateway SDK integrated; manual temple payment flows remain gated.
- **Store Compliance Alignment**:
  - Privacy Policy, Terms & Conditions, Account Deletion, purpose-specific KYC, foreground-only location disclosure, and camera/gallery/PDF upload disclosures match implemented code.
  - App Store / Google Play Data Safety & Review Notes prepared for M7-G submission after physical device QA.
