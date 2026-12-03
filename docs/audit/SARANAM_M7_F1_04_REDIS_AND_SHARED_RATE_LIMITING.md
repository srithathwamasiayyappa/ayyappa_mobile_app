# SARANAM M7-F.1 — 04: Redis and Shared Rate Limiting

- **Code Implementation**: `SharedRateLimitStore` (`apps/api/src/common/security/shared-rate-limit.store.ts`) supports `RATE_LIMIT_STORE=redis` (atomic `INCR` + `PEXPIRE NX` over TCP RESP) and fails closed in `NODE_ENV=production` if unconfigured.
- **Server Status**: **BLOCKED** (server Redis availability not yet inspected).
- **Administrator Verification / Provisioning (`GROUP D`)**:
  ```bash
  redis-cli -h 127.0.0.1 -p 6379 ping
  # Confirm bound to localhost only (NEVER 0.0.0.0:6379):
  ss -tlnp | grep 6379 || netstat -tlnp | grep 6379
  ```
  If unavailable on Ubuntu 22.04: `apt-get update && apt-get install -y redis-server` (with `bind 127.0.0.1 ::1` and `requirepass` configured).
