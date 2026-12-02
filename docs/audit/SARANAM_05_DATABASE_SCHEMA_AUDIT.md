# SARANAM 05 — Database Schema Audit (`apps/api/prisma/schema.prisma`)

**Datasource:** MySQL (`prisma/schema.prisma`, **36 models**, 3 migrations; schema inspection only — live MySQL table verification recorded separately in `SARANAM_M1_01_BASELINE_AND_M0_CORRECTIONS.md`).  
**Note:** No Prisma `enum` blocks are used; statuses and roles are stored as `String` columns.

---

## 1. Existing Tables Inventory

| Group | Models (`@@map` table) | PK | Key FKs & Constraints | Findings & Risks |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `AdminUser` (`admin_users`), `AdminAuditLog` (`admin_audit_logs`) | `id` (Int) | `email` unique; `adminId` -> `AdminUser` (`SetNull`) | Single `role` string (`"SUPER_ADMIN"`). No granular permissions table. |
| **Users & Astrology** | `AppUser` (`app_users`), `Rashi` (`rashis`), `RashiTranslation` (`rashi_translations`), `Nakshatra` (`nakshatras`), `NakshatraTranslation` (`nakshatra_translations`) | `id` (Int) | Unique `phoneNumber`, `email`, `googleId`, `deviceUuid`; `rashiId`/`nakshatraId` (`SetNull`) | **Risk:** Dharmakartha metadata & role are packed into `AppUser.addressLine` as `DK_META:` / `USER_META:` strings instead of proper `roles` / `user_roles` tables. Soft delete supported (`isDeleted`, `deletionRequested`). |
| **Devotional & Deities** | `Language`, `ContentCategory`, `ContentTranslation`, `DevotionalContentType`, `Deity`, `DeityForm`, `DevotionalContent`, `DevotionalContentDeity`, `MediaAsset`, `AudioTrack`, `CategoryService` | `id` (Int) | Unique slugs & `[categoryId, languageId]`, `[devotionalContentId, deityId]` | `DevotionalContentDeity` supports multi-deity content filtering. |
| **Festivals & Panchangam** | `Festival`, `FestivalTranslation`, `PanchangamEntry` (unique `calendarDate`), `PanchangamTranslation` | `id` (Int) | Unique `[festivalId, languageId]`, `[entryId, languageId]` | Operational. |
| **Config & Support** | `AppSetting`, `AppVersion`, `ContactInquiry`, `SupportTicket` (unique `ticketNumber`), `SplashAsset` | `id` (Int) | `AppSetting.key` unique | `SupportTicket.userId` is an unconstrained `Int?` (no FK to `AppUser`). `AppSetting` holds large JSON blobs (CMS, deities, ticker). |
| **Temples & Dharma Kartha** | `Temple` (`temples`, unique `slug`), `TempleMembership` (`temple_memberships`), `TempleTiming`, `TempleFestival`, `TempleEvent`, `TempleMedia`, `TempleUpdateRequest`, `OwnerNotification`, `CustomerNotification` | `id` (Int) | `TempleMembership` unique `[userId, templeId]` (`Cascade`) | **Multi-temple & multi-manager ready:** `TempleMembership` already supports M:N `AppUser <-> Temple` with `role` (`OWNER\|ADMINISTRATOR\|EDITOR\|VIEWER`) and `status` (`PENDING\|APPROVED\|REJECTED\|REVOKED`). Missing: lat/lng indexes, temple FAQs, announcements, staff-specific permissions, payment accounts. |
| **Booking / Payment / KYC / Products** | *(None)* | — | — | **Missing completely:** No `pooja_services`, `pooja_service_slots`, `pooja_bookings`, `booking_payment_submissions`, `temple_payment_accounts`, `user_identity_verifications`, or `temple_products` tables. |

---

## 2. Entity Relationship Summary & Migration Strategy

```mermaid
erDiagram
    AppUser ||--o{ TempleMembership : "manages (M:N)"
    Temple ||--o{ TempleMembership : "has staff/owners"
    Temple ||--o{ TempleTiming : "has"
    Temple ||--o{ TempleFestival : "has"
    Temple ||--o{ TempleEvent : "has"
    Temple ||--o{ TempleMedia : "has"
    Temple ||--o{ TempleUpdateRequest : "has"
    AppUser ||--o{ OwnerNotification : "receives"
    AppUser ||--o{ CustomerNotification : "receives"
```

### Proposed Additive Migration Strategy (Reuse Existing Tables)
1. **Do NOT duplicate** `app_users`, `temples`, `temple_memberships`, `temple_timings`, `temple_festivals`, `temple_events`, or `temple_media`.
2. **M1 (Auth & Roles):** Add `roles`, `user_roles`, `user_sessions` (refresh token rotation), `social_auth_accounts` (clean provider linking); migrate `DK_META:`/`USER_META:` out of `app_users.addressLine`.
3. **M2 (Temples):** Add `latitude`/`longitude` decimal columns + spatial/bounding index on `temples`, plus `temple_faqs`, `temple_announcements`, `temple_favorites`, `temple_verification_documents`.
4. **M4–M5 (Bookings, Payments, KYC):** Add `pooja_services`, `pooja_service_translations`, `pooja_service_slots`, `pooja_bookings` (DECIMAL INR, idempotency key), `pooja_booking_status_history`, `temple_payment_accounts`, `booking_payment_submissions` (unique UTR constraint), `payment_verifications`, `user_identity_verifications`.
5. **M6 (Extended Ops):** Add `temple_products`, `temple_event_registrations`, `support_messages`.
6. **Pre-Migration Rule:** Capture a verified `mysqldump` backup and write a `rollback.sql` per migration (matching `20261116000000_add_dharma_kartha_models/rollback.sql`).
