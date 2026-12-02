# SARANAM M7-E — 12: Backup and Recovery Plan

- **Scope (Prepared — NOT Executed)**:
  1. **MySQL Database**: Pre-migration `mysqldump --single-transaction --routines --triggers` stored outside `public_html` (`chmod 600`), encrypted at rest, 30-day retention.
  2. **Application & Config**: Snapshot of current `backendapis`, `public_html`, `admin`, `.env` files, and `PRIVATE_DOC_ENCRYPTION_KEY` (stored in separate secure vault).
  3. **Private Documents**: Encrypted `PRIVATE_DOC_STORAGE_DIR` backup synced separately from code backups.
- **Restore Verification Rule**: A backup is not considered verified recovery until a test restore + `PRIVATE_DOC_ENCRYPTION_KEY` decryption check succeeds in staging (`M7-B` / `M7-F`).
