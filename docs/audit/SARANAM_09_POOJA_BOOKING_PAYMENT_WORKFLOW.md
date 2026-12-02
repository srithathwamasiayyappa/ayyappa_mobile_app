# SARANAM 09 — Pooja Booking & Manual Payment Workflow Specification

**Status:** **NOT IMPLEMENTED** across mobile, backend, admin panel, and database.  
**Policy Gate:** No payment gateway in this phase. Manual temple-controlled Bank / UPI / QR only, subject to Apple App Store & Google Play compliance review before enabling on iOS/Android.

---

## 1. End-to-End Booking & Payment State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> AWAITING_PAYMENT : Slot held (15-30 min TTL)
    AWAITING_PAYMENT --> EXPIRED : Hold timeout
    AWAITING_PAYMENT --> PAYMENT_EVIDENCE_SUBMITTED : Devotee submits UTR + amount + screenshot
    PAYMENT_EVIDENCE_SUBMITTED --> UNDER_PAYMENT_REVIEW : Dharmakartha opens review
    UNDER_PAYMENT_REVIEW --> CONFIRMED : Authorized verifier confirms bank/UPI receipt
    UNDER_PAYMENT_REVIEW --> AWAITING_PAYMENT : Payment rejected (with reason)
    UNDER_PAYMENT_REVIEW --> DISPUTED : Duplicate UTR / amount mismatch
    CONFIRMED --> IN_PROGRESS : Ritual started
    IN_PROGRESS --> COMPLETED : Ritual completed
    CONFIRMED --> CANCELLED : Cancellation + manual refund tracking
```

---

## 2. Critical Integrity & Security Controls Required
1. **No Auto-Confirm on Screenshot:** Uploading a payment screenshot MUST transition only to `PAYMENT_EVIDENCE_SUBMITTED` / `UNDER_PAYMENT_REVIEW`. Only an authorized Dharmakartha / Verifier reconciling actual bank/UPI receipt may transition to `CONFIRMED`.
2. **Verified Payment Destination Only:** `temple_payment_accounts` (Account Holder, Bank, Account #, IFSC, UPI ID, QR image) must be Super Admin approved. Any Dharmakartha edit to bank/UPI details must invalidate approval and block new bookings until re-approved.
3. **Concurrency & Capacity:** Atomic slot reservation (`pooja_service_slots` capacity check + transaction lock), `idempotencyKey` on `POST /bookings`, and scheduled expiry release of `AWAITING_PAYMENT` holds.
4. **Duplicate UTR Prevention:** Unique constraint / active-check on `(templeId, utrNumber)` to flag duplicate transaction submissions.
5. **INR Precision:** Store all prices and submitted amounts as `DECIMAL(10, 2)` in MySQL (never floating-point JS math).
6. **iOS & Android Platform Flags:** Keep `Donations` / `Annadanam` / paid `Seva` flows disabled on iOS (`Platform.OS !== 'ios'`) until App Store Guideline 3.1.1 / 3.1.3(e) review is documented and approved.
