# SARANAM M4-04 — Server-Side Pricing Engine Report

- **Implementation:** `PoojaBookingService.calculatePricing()` in `apps/api/src/modules/pooja-bookings/pooja-booking.service.ts`.
- **Precision:** Integer paise arithmetic (`Math.round(Number(x) * 100)`) eliminating floating-point drift.
- **Supported Models:** `FREE`, `FIXED`, `PER_PARTICIPANT`, `FAMILY_PACKAGE`, with `schedule.specialPriceInr` override support, `additionalChargesInr`, and `taxRatePercent` (basis points).
- **Tamper Protection:** `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` rejects client-supplied `totalAmountInr`, `basePriceInr`, `status`, or `paymentStatus` with HTTP 400. Optional `expectedTotalAmountInr` mismatch returns HTTP 409 Conflict.
- **Test Verification:** `apps/api/test/m4-service-pricing.spec.ts` PASSED.
