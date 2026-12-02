# Consolidated Pending Database Migrations Register

> **Status:** All migrations below remain **NOT EXECUTED** per user instruction until Milestone M7 (Pre-Production Consolidated Migration & E2E QA).  
> **Execution Rule:** Never run `prisma migrate deploy`, `prisma migrate reset`, `prisma db push`, or production SQL without explicit authorization and full `mysqldump` backup.

| Order | Migration Folder | Milestone | Models / Columns / Indexes | Backfill | Execution Status |
| --- | --- | --- | --- | --- | --- |
| 1 | `20261202000000_m1_identity_roles_sessions` | M1 | `roles`, `user_roles`, `user_sessions`, `admin_sessions`, `social_auth_accounts`, `app_users.dharma_kartha_status` | `backfill_legacy_meta.ts` | **NOT EXECUTED** |
| 2 | `20261202010000_m2_temple_management` | M2 | `temple_announcements`, `temple_faqs`, `temples.{trust_name,verification_notes,facilities_json,visitor_info_json}`, `temple_timings.{is_special_hours,special_date,day_of_week}` | None | **NOT EXECUTED** |
| 3 | `20261202020000_m3_discovery_and_favorites` | M2 Gap + M3 | `temple_verification_documents`, `temple_favorites` (`@@unique([user_id, temple_id])`), `temples.{is_featured,temple_type,coordinate_verified,translations_json}`, indexes `(status, is_verified)`, `(latitude, longitude)`, `(city, state)` | None | **NOT EXECUTED** |
| 4 | `20261202030000_m4_pooja_services_and_bookings` | M4 | `pooja_service_categories`, `pooja_service_templates`, `temple_pooja_services`, `temple_pooja_schedules`, `temple_pooja_schedule_exceptions`, `temple_pooja_slots`, `pooja_bookings`, `pooja_booking_participants`, `pooja_booking_status_history` | None | **NOT EXECUTED** |
| 5 | `20261202040000_m5_kyc_payment_accounts_reconciliation` | M5 | `temple_payment_accounts`, `temple_payment_account_versions`, `temple_payment_account_documents`, `verification_policies`, `user_identity_verifications`, `user_verification_documents`, `private_document_access_logs`, `pooja_booking_payments`, `booking_payment_submissions`, `payment_status_history`, `booking_receipts`, `booking_refunds`, `payment_disputes`, `pooja_bookings.*` | Normalize `UNPAID_PENDING_M5` | **NOT EXECUTED** |
| 6 | `20261202050000_m6_products_inventory_events_staff_qr_analytics` | M6 | `product_categories`, `temple_products`, `temple_inventory_batches`, `temple_inventory_movements`, `product_reservations`, `temple_event_registrations`, `temple_staff_schedules`, `temple_access_passes`, `temple_reviews`, `support_ticket_messages`, `temple_memberships.*`, `temple_events.*`, `support_tickets.*` | None | **NOT EXECUTED** |
