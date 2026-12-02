# SARANAM 07 — Dharmakartha Module Gap Analysis

---

## 1. What Actually Exists Today
- **Mobile (`apps/mobile/src/features/dharma-kartha/`):**
  - `DharmaKarthaDashboardScreen.tsx`: KPIs (`GET /dharma-kartha/dashboard`), profile (`GET /dharma-kartha/profile`), managed temples list (`GET /dharma-kartha/temples`).
  - `RegisterMandirScreen.tsx`: Temple registration form + base64 image upload (`POST /dharma-kartha/upload-image`, `POST /dharma-kartha/temples`).
  - `QuickEditModal.tsx`: Edit temple `about`, `speciality`, `contact` (`PATCH /dharma-kartha/temples/:id`), and **add** `timings`, `media`, `festivals`.
- **Backend (`apps/api/src/modules/dharma-kartha/`):**
  - `DharmaKarthaController` + `DharmaKarthaService`: Full CRUD endpoints for temples, claims, deletion requests, timings, festivals, events, media, and admin temple review (`GET/PUT/POST /dharma-kartha/admin/temples*`).
- **Website (`apps/website`):**
  - Dedicated `/dharma-kartha/*` routes exist (`dashboard`, `temples`, `temples/new`, `temples/:id/edit`, `events`, `festivals`, `gallery`, `notifications`).
- **Admin Panel (`apps/admin-panel`):**
  - `DharmaKarthaManager.tsx` (827 lines) exists but is **orphaned** (not imported in `page.tsx`).

---

## 2. Verified Gaps Blocking Production Dharmakartha Operations
| Area | Gap Description | Severity |
| :--- | :--- | :--- |
| **Authorization / Multi-Tenant Isolation** | `DharmaKarthaController.resolveUserId()` defaults to `userId = 1` when no header/query is passed; `requireAuthenticatedUser` is never called; no JWT guard. | **Critical (P0)** |
| **Admin Approval Workflow** | `DharmaKarthaManager.tsx` is not wired into `admin-panel/src/app/page.tsx`. No Super Admin approval/rejection UI is accessible. | **Critical (P0)** |
| **Onboarding States & Documents** | No `DRAFT -> SUBMITTED -> UNDER_REVIEW -> APPROVED / REJECTED / MORE_INFORMATION_REQUIRED` state UI or authorization/trust proof document upload in `RegisterMandirScreen.tsx`. | **High (P0)** |
| **Pooja Services CRUD** | Zero UI, API, or DB tables for temple-specific pooja services, INR pricing, slots, capacity, or cut-off times. | **High (P1)** |
| **Bookings & Manual Payment Verification** | Zero UI, API, or DB tables for reviewing bookings, UTR/screenshot payment evidence, approving/rejecting payments, or assigning priests/staff. | **High (P1)** |
| **Mobile Edit/Delete & Events** | `DharmaKarthaDashboardScreen` lacks edit/delete UI for timings, media, and festivals (even though `api.ts` delete methods exist), and lacks Events CRUD UI despite backend `/dharma-kartha/events` existing. | **Medium (P2)** |
| **Products, Announcements, FAQs, Staff, Reports** | Not implemented in mobile or backend. | **Medium (P2)** |
