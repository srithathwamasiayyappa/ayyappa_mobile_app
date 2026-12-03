# SARANAM AYYAPPA — UNIFIED AUTHENTICATION PHASE 2
## 08. Website Functional Parity (`apps/website`)

- `apps/website/src/authTranslations.js`: Five-language (`en`, `te`, `kn`, `ta`, `hi`) translation dictionary for all auth, recovery, account completion, and security screens.
- `apps/website/src/AuthPage.jsx`: Added Mobile/Email selector in Password mode calling `/auth/login-password` and `/auth/login-email-password`, password visibility toggle, `Forgot Password?` navigation (`/forgot-password`), and `/complete-account` redirect when `accountCompletion.needsCompletion` is true.
- `apps/website/src/CompleteAccountPage.jsx`: `/complete-account` page with `GET /auth/account-status`, Mobile & Email OTP verification, 15+ char Create/Confirm Password, role preference, and `POST /auth/complete-account`.
- `apps/website/src/ForgotPasswordPage.jsx`: `/forgot-password` recovery flow (`POST /auth/forgot-password` -> `POST /auth/reset-password`) for verified mobile or email.
- `apps/website/src/AccountSecurityPage.jsx`: `/account-security` portal page with Contact Verification modals, Create/Change Password modal, Linked Providers (with safe unlink), Active Sessions list, and `Logout from All Devices`.
- `apps/website/src/ProfileSidebar.jsx` & `apps/website/src/main.jsx`: Registered `/complete-account`, `/forgot-password`, `/account-security`, linked Account Security from `ProfileSidebar` and `/edit-profile`, and wired `/logout` to `POST /auth/logout` + `clearWebsiteSession()`.
- **Verification:** `npm --prefix apps\website run build` (`vite build`) exited with code 0 (`1713 modules transformed`).
- **Browser QA:** `chrome_devtools` MCP could not connect because Chrome remote debugging (`DevToolsActivePort`) is not enabled on this host (**BLOCKED / DEFERRED** for live browser inspection).
