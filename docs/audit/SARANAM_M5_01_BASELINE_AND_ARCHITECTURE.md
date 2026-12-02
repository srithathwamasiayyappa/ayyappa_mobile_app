# SARANAM M5-01 — Baseline, Architecture & M4 Scenario Mapping

## 1. Git Baseline & Scope
- **Branch:** `feature/m1-identity-security-rbac`
- **Base Commit SHA:** `7a4e3a2c39d55a66c0ff912f7014d24782be6550`
- **Architecture:** Single centralized NestJS backend (`apps/api`) with Prisma MySQL schema (`apps/api/prisma/schema.prisma`), consumed by Mobile (`apps/mobile`), Website (`apps/website`), and Super Admin Panel (`apps/admin-panel`).
- **Existing Components Reused:** `JwtAuthGuard`, `RolesGuard`, `TempleOwnershipGuard`, `TokenService`, `AdminAuditLog`, `OwnerNotification`, `CustomerNotification`, `PoojaBooking`, `PoojaFeatureFlagsService`, `authorizedFetch`, `websiteAuthorizedFetch`, `adminFetch`.

## 2. M4 Scenario-to-Test Mapping (Carried Forward)
| M4 Category | Coverage Status | Test Suite | Notes |
| --- | --- | --- | --- |
| Pooja Services CRUD, Draft/Unapproved Filtering, Archive Protection | Covered (Mocked) | `m4-pooja-services.spec.ts` | Verified |
| Server-Side Integer-Paise Pricing & Tamper Rejection (400/409) | Covered (Mocked) | `m4-service-pricing.spec.ts` | Verified |
| IST Schedules, Exceptions & Bounded 60-Day Slot Generation | Covered (Mocked) | `m4-pooja-schedules.spec.ts` | Verified |
| Public Slot Availability & Remaining Capacity | Covered (Mocked) | `m4-slot-availability.spec.ts` | Verified |
| Atomic Capacity, Expired Hold Cleanup, Idempotency & M5 Boundary | Covered (Mocked) | `m4-booking-engine.spec.ts` | Real MySQL concurrency deferred to M7 |
| RBAC, Cross-User & Cross-Temple Isolation | Covered (Mocked) | `m4-booking-authorization.spec.ts` | Verified |
| State Machine, Priest Overlap, Reschedule & Cancel | Covered (Mocked) | `m4-booking-state-machine.spec.ts` | Verified |
| Live MySQL Concurrency & 5-Language Visual QA | **Deferred (M7)** | — | Mandatory pre-release gate in M7 |
