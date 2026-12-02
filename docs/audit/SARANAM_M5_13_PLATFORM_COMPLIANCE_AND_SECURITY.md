# SARANAM M5-13 — Platform Compliance, DPDP & Security Review

1. **Apple App Store Guideline 3.1.3(e) & Google Play Payments Policy:**
   - Physical in-person temple pooja services are classified separately from digital devotional content, donations, and remote service delivery.
   - Independent backend & UI feature flags (`pooja_paid_booking_enabled`, `pooja_manual_payment_enabled`, `pooja_payment_ios_enabled`, `pooja_payment_android_enabled`, `pooja_payment_website_enabled`, `pooja_remote_paid_service_enabled`, `pooja_digital_paid_content_enabled`) all default to `false` for production safety.
   - No website redirects are used to bypass in-app purchase rules; donations and digital content remain outside this release scope.
2. **India DPDP Act Compliance Approach:**
   - Purpose limitation, data minimization (Aadhaar not required by default), explicit privacy notice consent capture (`consentVersion`, `consentPurpose`, `consentedAt`), encrypted private document storage outside `/uploads`, access logging (`PrivateDocumentAccessLog`), and configurable retention policies.
3. **Production Security Note:**
   - Existing production deployment remains unpatched until M7 migration & deployment authorization; M5 paid flows remain disabled by default.
