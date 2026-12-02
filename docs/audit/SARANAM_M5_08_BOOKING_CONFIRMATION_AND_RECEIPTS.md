# SARANAM M5-08 — Final Booking Confirmation & Digital Receipts

- **Confirmation Prerequisites:** Payment `VERIFIED`, amount satisfied, no duplicate settlement, KYC valid, temple & service active, booking not cancelled, and slot capacity valid.
- **Slot Capacity Exception Handling:** If slot capacity is unavailable at reconciliation time, payment is preserved as `VERIFIED` and `bookingConfirmed: false` (`resolutionRequired: true`) rather than falsely confirming an unavailable slot.
- **Digital Receipts (`BookingReceipt`):** Issued only upon verified payment & confirmation (`SA-RCP-...`, `verificationCode`, `templeLegalName`, `verifiedAmountInr`, `maskedTransactionRef`). Access restricted to booking owner, authorized temple `OWNER`/`ADMINISTRATOR`, or Super Admin.
