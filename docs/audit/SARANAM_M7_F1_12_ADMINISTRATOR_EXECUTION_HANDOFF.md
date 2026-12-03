# SARANAM M7-F.1 — 12: Administrator Execution Handoff

## GROUP A — READ-ONLY COMMANDS (Safe to Execute Immediately in WHM Terminal)
```bash
hostname -f && cat /etc/os-release | head -n 4
nproc && free -m && df -h
/usr/local/cpanel/cpanel -V && httpd -v
passenger-config --version 2>/dev/null || true
ls -d /opt/cpanel/ea-nodejs*/root/usr/bin/node 2>/dev/null || which node
mysql --version
grep -E "saranamayyappa" /etc/userdatadomains /etc/apache2/conf/httpd.conf 2>/dev/null | head -n 40
which redis-server redis-cli clamscan clamdscan 2>/dev/null || true
systemctl is-active redis-server redis clamd@scan clamav-daemon imunify360 2>/dev/null || true
```

## GROUP B — EMERGENCY SECURITY CONTAINMENT (Requires Administrator Approval)
Blocks exposed pre-M1 `/api/v1/admin/*`, `/api/v1/dharma-kartha/*`, `/api/v1/users/me/*` until M7-F.3:
```bash
CPANEL_USER="<VERIFIED_USER>"
CONF_DIR="/etc/apache2/conf.d/userdata/ssl/2_4/${CPANEL_USER}/backendapis.saranamayyappa.in"
mkdir -p "${CONF_DIR}"
cat > "${CONF_DIR}/containment.conf" << 'EOF'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{REQUEST_URI} ^/api/v1/(admin|dharma-kartha|users/me)(/.*)?$ [NC]
  RewriteRule ^ - [F,L]
</IfModule>
EOF
/scripts/rebuildhttpdconf && httpd -t && /scripts/restartsrv_httpd
curl -s -o /dev/null -w "admin=%{http_code}\n" https://backendapis.saranamayyappa.in/api/v1/admin/dashboard/stats
curl -s -o /dev/null -w "dk=%{http_code}\n" https://backendapis.saranamayyappa.in/api/v1/dharma-kartha/dashboard
curl -s -o /dev/null -w "health=%{http_code}\n" https://backendapis.saranamayyappa.in/api/v1/health
```

## GROUP C — PRIVATE STORAGE & ENCRYPTION KEY SETUP (Requires Administrator Approval)
```bash
CPANEL_USER="<VERIFIED_USER>"
PRIV_DIR="/home/${CPANEL_USER}/saranam_private_docs"
mkdir -p "${PRIV_DIR}"/{kyc,payment_account,payment_evidence,refund_evidence,dispute_evidence,_tmp_scan,_quarantine}
chown -R "${CPANEL_USER}:${CPANEL_USER}" "${PRIV_DIR}"
chmod 700 "${PRIV_DIR}" "${PRIV_DIR}"/*
# Generate 64-char hex encryption key on server only (DO NOT paste in chat):
openssl rand -hex 32 > /dev/null
```

## GROUP D — SHARED REDIS RATE-LIMIT SETUP (Requires Administrator Approval)
```bash
redis-cli -h 127.0.0.1 -p 6379 ping || (apt-get update && apt-get install -y redis-server && systemctl enable --now redis-server)
ss -tlnp | grep 6379
```

## GROUP E — DATABASE-DEPENDENT OPERATIONS (DEFERRED — DO NOT EXECUTE)
- Do **not** run `prisma migrate deploy`, backfills, or cron jobs until M7-F.2 authorization + verified `mysqldump` backup.

## GROUP F — APPLICATION DEPLOYMENT (NOT AUTHORIZED — DO NOT EXECUTE)
- Do **not** extract or deploy `backend-release.zip`, `website-release.zip`, or `admin-release.zip` until M7-F.1 & M7-F.2 gates are complete.
