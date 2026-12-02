# SARANAM M7-E — 16: Legacy Client Compatibility

- **Risk**: Replacing the pre-M1 backend with the M1–M7 JWT/RBAC backend will reject legacy unauthenticated or raw user-ID client requests (`401`/`403`).
- **Coordinated Migration Strategy (No Insecure Bypasses)**:
  - **Do NOT** re-enable raw user-ID authentication or unprotected endpoints.
  - Deploy M1–M7 backend with `X-Min-App-Version` / `/api/v1/app-config` minimum-supported-version check (`1.0.16+`).
  - Publish forced-update mobile releases (`com.saranam.ayyappa` & `in.saranamayyappa.app`) and simultaneously deploy Website + Super Admin so all clients use JWT + refresh-token rotation cleanly.
