# SARANAM M7-F.1 — 11: Backup and Monitoring Readiness

- **Backup Plan (Not Executed)**: Pre-migration `mysqldump --single-transaction --routines --triggers`, tarball of existing backend/website/admin roots + `.env` + `private_uploads`, stored outside `public_html` (`chmod 600`).
- **Log & Monitoring Paths to Inspect on Server**:
  - Apache: `/usr/local/apache/domlogs/*saranamayyappa*` & `/etc/apache2/logs/error_log`
  - Passenger / Node stderr log in app root
  - MariaDB error log & Cron log
- **Status**: **PREPARED / BLOCKED** (direct server access unavailable; monitoring alerts not yet verified).
