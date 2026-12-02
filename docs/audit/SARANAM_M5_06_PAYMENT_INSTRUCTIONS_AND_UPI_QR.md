# SARANAM M5-06 — Payment Instructions & UPI QR Code

- **Endpoint:** `GET /api/v1/bookings/:bookingId/payment-instructions`
- **Controls:**
  - Enforces booking ownership (`booking.userId === userId`), temple/service active status, purpose-specific KYC eligibility, and `pooja_paid_booking_enabled && pooja_manual_payment_enabled` + platform gate.
  - Snapshots the approved `TemplePaymentAccountVersion` onto `PoojaBooking` and `PoojaBookingPayment` so subsequent account changes never alter instructions mid-flight.
  - Sets bounded `paymentDeadlineAt` (30 minutes) and `reviewDeadlineAt` (24 hours).
  - Generates standards-compliant `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...` payload directly from the approved temple UPI ID.
