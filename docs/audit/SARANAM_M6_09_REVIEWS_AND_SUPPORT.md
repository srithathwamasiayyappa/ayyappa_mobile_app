# SARANAM M6-09 — Reviews, Visit History & Support Tickets

- **Temple Visit History (`GET /api/v1/users/me/visit-history`):** Derived strictly from actual `COMPLETED` pooja bookings, `CHECKED_IN` events, and `COLLECTED` product reservations.
- **Moderated Reviews (`TempleReview`):** Starts in `PENDING`, labels `isVerifiedInteraction = true` when linked to an eligible completed/collected/checked-in record, supports reporting (`reportCount`), Super Admin moderation, and is gated publicly by `public_reviews_enabled = false`.
- **Support Tickets:** Extended `SupportTicket` + `SupportTicketMessage` with temple scoping and devotee/temple isolation.
