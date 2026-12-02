# SARANAM 04 — Admin Panel & Website Audit (`apps/admin-panel`, `apps/website`)

---

## 1. Super Admin Panel (`apps/admin-panel`)
- **Stack:** Next.js `^14.2.24` (`output: 'export'` static SPA), React `^18.3.1`, Tailwind `^3.4.17`.
- **Routing:** Monolithic single file `apps/admin-panel/src/app/page.tsx` (14,696 lines) switching views via `activeTab` state synced to `?tab=` and `localStorage`. No `middleware.ts`.
- **Authentication:** Client-only `localStorage.getItem('ayyappa_admin_token')` check. Most `fetch()` calls in `page.tsx` do **not** send an `Authorization: Bearer` header.

### Admin Module Status
| Requested Super Admin Section | Current Status | Evidence / Reference |
| :--- | :--- | :--- |
| Overview Dashboard | **PARTIAL** | `activeTab === 'dashboard'` -> `GET /admin/dashboard/stats` |
| User Management | **PARTIAL** | `users`, `soft_deleted_users` tabs (CRUD, soft-delete, restore, deletion requests) |
| Roles & Permissions | **NOT IMPLEMENTED** | No RBAC / permission management UI |
| Dharmakartha Applications & Temple Approvals | **BROKEN / ORPHANED** | `DharmaKarthaManager.tsx` (827 lines) exists in `src/app/components/` but is **not imported or rendered** in `page.tsx`. `dharma_karthas` subtab only lists trustees read-only (`GET /admin/dharma-karthas`). |
| Temple Directory & Profile Moderation | **PARTIAL** | `temples` & `temple_types` tabs (`GET/POST/PUT/DELETE /admin/temples`) |
| Pooja Management Oversight | **NOT IMPLEMENTED** | Only devotional `categories` / `subcategories` / `content` exist (not temple pooja bookings/services) |
| Booking Monitoring | **NOT IMPLEMENTED** | Missing |
| Payment Account Verification & Discrepancies | **NOT IMPLEMENTED** | Missing |
| KYC Reviews | **NOT IMPLEMENTED** | Missing |
| Product Moderation | **NOT IMPLEMENTED** | Missing |
| Festivals & Events | **PARTIAL** | Global `festivals` tab (`panchangam/festivals`) works; per-temple `events` not moderated |
| Gallery Moderation | **NOT IMPLEMENTED** | Only nested counts inside `dharma_karthas` |
| Announcements | **PARTIAL** | `LatestUpdatesCenter.tsx` (`latest_updates` tab) |
| Complaints & Support | **PARTIAL** | `tickets` tab (`GET/PUT/PATCH /admin/tickets`) |
| Analytics & Reports | **PARTIAL** | Basic dashboard stats only; no exports |
| Audit Logs | **PARTIAL** | `audit` tab (`GET /admin/audit-logs`) |
| Platform Settings | **PARTIAL** | `settings`, `cms`, `languages`, `splash`, `gods`, `audio`, `profile` tabs |

---

## 2. Website (`apps/website`)
- **Stack:** Vite `^6.3.0`, React `^18.3.1`, `react-router-dom` `^6.30.1` (`src/main.jsx`).
- **Routes:** Includes public devotional routes (`/home`, `/categories`, `/subcategories`, `/panchangam`, `/festivals`, `/temples`, `/temple-detail`, `/donations`, `/food-donations`, `/add-mandir`), auth/profile routes, and a **Dharma Kartha Portal** (`/dharma-kartha`, `/dharma-kartha/dashboard`, `/dharma-kartha/temples`, `/dharma-kartha/temples/new`, `/dharma-kartha/temples/:id/edit`, `/dharma-kartha/events`, `/dharma-kartha/festivals`, `/dharma-kartha/gallery`, `/dharma-kartha/notifications`).
