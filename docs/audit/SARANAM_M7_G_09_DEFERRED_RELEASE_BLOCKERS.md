# SARANAM M7-G — 09: Deferred Release Blockers

1. **P0 — Production Security Containment (`M7-F.1`)**: Unauthenticated `https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats` & `/dharma-kartha/dashboard` still return HTTP `200` (**SKIPPED / UNRESOLVED**).
2. **P0 — Database Migrations (`M7-B` / `M7-F.2`)**: Consolidated M1–M6 Prisma migrations & live SQL verification (**SKIPPED / DEFERRED**).
3. **P0 — Server Provisioning (`M7-F.1`)**: WHM Terminal inventory (`GROUP A`), Redis, private storage, encryption key, ClamAV, and production `.env` secrets (**DEFERRED**).
4. **P1 — Physical Android & iPhone QA**: Hardware unavailable on workstation (**BLOCKED**).
5. **P1 — Remote Store Build Numbers**: Verify Play Console `versionCode` and TestFlight `Build 28` in EAS/App Store Connect before generating store builds.
