# SARANAM M7-F.1 — 01: Actual Server Inventory

- **Direct Server Access**: **BLOCKED** (`~/.ssh/config` not present; no SSH/WHM/cPanel credentials available from local workstation).
- **Previously Recorded (Unverified on Host)**: `server.goexpertsapps.com`, Ubuntu 22.04 LTS, cPanel/WHM, Apache, Phusion Passenger, MariaDB 11.4, Node.js 22, Imunify360.
- **Administrator Read-Only Inspection Script (`GROUP A` in Report 12)**:
  Execute in WHM Terminal (`Home -> Server Configuration -> Terminal`) and paste sanitized output (no passwords/keys):
  ```bash
  hostname -f; cat /etc/os-release | head -n 4
  nproc; free -m; df -h
  /usr/local/cpanel/cpanel -V; httpd -v; passenger-config --version 2>/dev/null || true
  ls -d /opt/cpanel/ea-nodejs*/root/usr/bin/node 2>/dev/null || which node
  mysql --version; which redis-server redis-cli clamscan clamdscan 2>/dev/null || true
  systemctl is-active redis-server redis clamd@scan clamav-daemon imunify360 2>/dev/null || true
  ```
