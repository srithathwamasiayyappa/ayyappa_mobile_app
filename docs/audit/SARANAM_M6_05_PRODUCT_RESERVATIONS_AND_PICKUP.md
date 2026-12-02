# SARANAM M6-05 — Product Reservations & Temple Pickup

- **Workflow:** Devotee reserves for temple pickup (`POST /api/v1/product-reservations`); no nationwide shipping/logistics.
- **Concurrency:** Atomic conditional `templeProduct.updateMany({ where: { id, status: 'PUBLISHED', availableStock: { gte: quantity } } })` prevents overselling.
- **Payment Boundary:** Paid product reservations are blocked (`403`) while `product_paid_reservation_enabled = false`.
- **Pickup Fulfillment:** Dharmakartha updates status to `READY_FOR_PICKUP` / `COLLECTED` (`PATCH /api/v1/dharma-kartha/temples/:templeId/product-reservations/:id`), decrementing `reservedStock` and logging `PICKUP_COMPLETED`.
