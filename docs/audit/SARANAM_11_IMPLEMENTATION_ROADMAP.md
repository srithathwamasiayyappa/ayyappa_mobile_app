# SARANAM 11 — Prioritized Implementation Roadmap

**Rule:** Do not start coding M1+ or creating builds/migrations until this Phase 0–1 audit is reviewed and approved.

| Milestone | Scope | Key Deliverables | Dependencies |
| :--- | :--- | :--- | :--- |
| **M0 — Baseline & Audit** *(Current)* | Read-only discovery, 12 audit reports, pre-migration DB backup plan | `docs/audit/SARANAM_01..12.md` | — |
| **M1 — Identity, Security & Roles** *(P0)* | NestJS JWT + `JwtAuthGuard` + `RolesGuard` + `ValidationPipe` + `@nestjs/throttler`; remove `'123456'`/`6302759527`/`userId=1` bypasses; `roles`/`user_roles`/`user_sessions`; pass `activeRole` in `AuthScreen.tsx`; wire `DharmaKarthaManager.tsx` into `admin-panel/src/app/page.tsx` with Bearer auth | Hardened auth, RBAC, Admin DK approval queue | M0 + DB Backup |
| **M2 — Temple Management & Onboarding** *(P0–P1)* | Multi-step Dharmakartha verification (`DRAFT -> SUBMITTED -> UNDER_REVIEW -> APPROVED/REJECTED`), lat/lng on `temples`, edit/delete UI for timings/media/festivals, Events UI, FAQs, Announcements | Complete Dharmakartha temple CRUD & Super Admin moderation | M1 |
| **M3 — Devotee Discovery** *(P1)* | Foreground GPS permission flow, Haversine distance sorting, radius filters (5–100 km), manual city/PIN search, full `TempleProfileScreen` (FAQs, announcements, facilities), favorite temples | Production nearby temple discovery | M2 |
| **M4 — Pooja Catalogue & Booking Engine** *(P1)* | `pooja_services`, `pooja_service_slots`, atomic capacity holds, idempotent `POST /bookings`, Devotee booking flow & history tabs, Dharmakartha booking queue | End-to-end reservation engine (pre-payment) | M2, M3 |
| **M5 — Identity Verification & Manual Payments** *(P1 — Compliance Gate)* | Purpose-specific KYC (private encrypted storage + DPDP consent), `temple_payment_accounts` (Super Admin approval + change re-verification), UTR/screenshot upload, Dharmakartha payment reconciliation, manual refunds/disputes | Verified manual payment & booking confirmation | M4 + Apple/Google Policy Sign-off |
| **M6 — Extended Temple Operations** *(P2)* | Temple products & prasadam, event registrations, temple staff roles/assignments, QR check-in, temple analytics & CSV/PDF reports | Full operational suite | M4, M5 |
| **M7 — Final QA & Production Readiness** *(P0)* | Jest API unit/integration tests, RBAC/BOLA security tests, multi-language QA (5 languages), Android & iOS physical-device QA matrix | Zero P0/P1 defects; signed release candidates | M1–M6 |
