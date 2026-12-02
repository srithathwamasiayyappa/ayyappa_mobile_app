# SARANAM M6-04 — Prasadam & Inventory Management

- **Prasadam Batches (`TempleInventoryBatch`):** Tracks `batchCode`, `preparedAt`, `expiresAt`, `initialQty`, `remainingQty`, `status`. Expired or recalled batches are excluded from public availability.
- **Auditable Ledger (`TempleInventoryMovement`):** Every stock change records `movementType` (`STOCK_IN`, `RESERVATION_HOLD`, `RESERVATION_RELEASE`, `PICKUP_COMPLETED`, `DAMAGE`, `EXPIRY`, etc.), `previousStock`, `resultingStock`, `actorUserId`, and `reason`. Negative stock adjustments are rejected (`400`).
