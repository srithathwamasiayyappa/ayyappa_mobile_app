# SARANAM M4-09 — Super Admin Panel (apps/admin-panel) M4 Implementation

- **Component:** `apps/admin-panel/src/app/components/PoojaBookingsManager.tsx`
- **Capabilities:** Master Pooja Categories CRUD, Pooja Service Templates CRUD, Temple Pooja Services Moderation (`PUBLISHED` / `SUSPENDED`), Global Booking Monitor & Audit History viewer, and M4 Feature Flags toggles (`pooja_booking_enabled`, `pooja_slot_hold_enabled`, `pooja_reschedule_enabled`, `pooja_paid_booking_enabled`).
- **Security:** Uses `adminFetch` across all `/admin/*` requests.
- **Wiring:** Integrated into `apps/admin-panel/src/app/page.tsx` (`pooja_bookings` tab).
- **Build Check:** `npm --prefix apps/admin-panel run build` PASSED.
