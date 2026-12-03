# SARANAM M7-F.0 — 14: Legacy Client Rollout

- Replacing the pre-M1 backend enforces mandatory JWT/RBAC (`401`/`403` on unauthenticated calls).
- **Coordinated Sequence**: Apply emergency containment -> M7-F.2 backup + migrations -> deploy M1–M7 backend (`apps/api`) + Super Admin (`apps/admin-panel`) + Website (`apps/website`) -> force-update Android (`com.saranam.ayyappa` `1.0.16+`) and iOS (`in.saranamayyappa.app` `1.0.16+`). No raw user-ID bypasses retained.
