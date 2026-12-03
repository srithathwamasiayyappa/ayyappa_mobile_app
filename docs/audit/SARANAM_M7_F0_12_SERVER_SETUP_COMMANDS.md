# SARANAM M7-F.0 — 12: Server Setup Commands

Prepared under `release-candidate/saranam-m7/`:
- `server-setup/01-readonly-server-inventory.sh` (read-only server/Node/Passenger/ClamAV check)
- `server-setup/03-private-storage-setup.sh` (interactive confirmation, `chmod 700` outside `public_html`)
- `server-setup/website.htaccess` (Apache SPA rewrite + security headers)
- `server-setup/12-post-deployment-smoke-test.sh` (verifies `/health` 200 and `/admin/dashboard/stats` + `/dharma-kartha/dashboard` return 401/403)
- `security-containment/apache-emergency-containment.conf` (emergency pre-M7-F.2 Apache block)
