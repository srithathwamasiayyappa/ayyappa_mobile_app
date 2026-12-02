# SARANAM 08 — Devotee Module Gap Analysis

---

## 1. Existing Devotee Capabilities
- **Devotional Content (Operational in Code):** 5-language support (`te`, `en`, `kn`, `ta`, `hi`), `HomeScreen` (ticker, Panchangam, featured temples, daily inspiration), `ServicesScreen`, `CategoryListingScreen` (server-side deity filter), `PoojaDetailScreen`, `SlokaDetailScreen`, `DetailScreen`, `FestivalsScreen`, `PanchangamScreen`, `Bookmarks`, `NotificationsScreen`, `ProfileScreen`, `EditProfileScreen`, `Account Deletion`.
- **Temple Browsing (Partial):** `TemplesListScreen.tsx` (`GET /temples?lang=&q=&deity=`) and `TempleProfileScreen.tsx` (`GET /temples/:id`, `/festivals`, `/gallery`).

---

## 2. Verified Gaps for the Target Devotee Experience
| Feature | Current State | Missing Functionality | Priority |
| :--- | :--- | :--- | :--- |
| **5A. Nearby Temple Discovery** | `TemplesListScreen` lists temples with text/deity search | Location permission flow, GPS coordinates, geodesic Haversine distance sorting, radius filters (5/10/25/50/100 km), and manual city/PIN fallback | **P1** |
| **5B. Full Temple Profile** | Shows basic temple info, timings, festivals, gallery | Available poojas with INR prices, Book CTA, announcements, FAQs, visitor facilities/dress code, cancellation rules | **P1** |
| **5C. Advance Pooja Booking** | `DonationsScreen.tsx` has UI-only Seva modal ("Under Integration", gated on iOS) | Real temple -> pooja -> date -> time slot -> devotee details -> booking creation -> manual payment instructions -> UTR/proof upload | **P1** |
| **5D. Booking History** | Not implemented | Tabs for Draft/Payment Pending, Submitted, Under Verification, Confirmed, Upcoming, Completed, Cancelled, Refund/Disputed + downloadable receipt | **P1** |
| **5E. Favorite Temples** | Content bookmarks exist (`/users/me/bookmarks`) | Dedicated favorite temples persistence & temple announcement alerts | **P2** |
| **5F. Booking & Temple Notifications** | Preference toggles & notification list exist | Real FCM push triggers for booking/payment/temple approval events | **P1** |
| **5G. KYC (Purpose-Specific)** | Not implemented | Consent-driven ID verification only when required by a specific temple booking (never blocking free devotional browsing) | **P1** |
