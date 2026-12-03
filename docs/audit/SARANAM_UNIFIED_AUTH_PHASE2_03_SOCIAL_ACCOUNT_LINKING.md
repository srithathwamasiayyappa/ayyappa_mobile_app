# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 2
## 03. Social Account Linking & Unlinking

### Unified `AppUser` Identity Architecture
- Single authoritative `AppUser` record linked to `SocialAuthAccount`, `UserSession`, `UserRole`, and `TempleMembership`.
- `app_users.apple_id` (`@unique`) and `app_users.google_id` (`@unique`) store stable provider subject identifiers without relying solely on email matching or automatically merging distinct accounts.
- `GET /api/v1/users/me/linked-accounts` returns connection/verification state for Mobile, Email, Password, Google, and Apple.
- `POST /api/v1/users/me/unlink-provider` enforces recent authentication (`<= 30 min` session age) and prevents unlinking the last usable authentication method (requires at least one remaining verified mobile, verified email+password, or other linked social provider).
- **Apple Web Note:** Website Apple Sign-In requires an external Apple Services ID and verified domain/return URL configuration before live Apple Web QA can execute.
