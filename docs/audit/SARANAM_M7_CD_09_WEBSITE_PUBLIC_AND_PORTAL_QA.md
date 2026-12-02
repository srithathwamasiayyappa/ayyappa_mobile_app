# SARANAM M7-CD — 09: Website Public and Portal QA

- **Execution Method**: Headless Google Chrome (`127.0.0.1:4173` `vite preview` + isolated QA mock API `127.0.0.1:4099`) across 5 viewports (`1440x900`, `1024x768`, `768x1024`, `390x844`, `360x800`) and 8 routes (`/`, `/temples`, `/pooja-booking?templeId=1`, `/products?templeId=1`, `/my-bookings`, `/kyc`, `/my-activities`, `/dharma-kartha/operations`).
- **Results**:
  - **40/40** viewport-route checks rendered cleanly.
  - **0** horizontal overflows (`scrollWidth <= innerWidth` across all 40 checks).
  - **0** console errors, **0** uncaught page errors.
- **Evidence**: Screenshots saved under `docs/audit/artifacts/m7-cd/website-desktop/` and `website-mobile/`; log at `docs/audit/artifacts/m7-cd/runtime-logs/browser-qa-results.json`.
