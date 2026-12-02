# SARANAM 02 — Mobile App Screen Audit (`apps/mobile`)

**Package:** `ayyappa-aradhana-mobile` (`1.0.16`) — Expo `~52.0.37`, React Native `0.77.1`, TypeScript `^5.3.3`  
**Config:** `newArchEnabled: false`, iOS `in.saranamayyappa.app` (`usesAppleSignIn: true`), Android `com.saranam.ayyappa` (`versionCode: 16`).

---

## 1. Screen Inventory & Status

| Screen / Component | File Path | Status | Backend Integration & Findings |
| :--- | :--- | :--- | :--- |
| **SplashScreen** | `src/features/splash/screens/SplashScreen.tsx` | **PARTIAL** | Calls `StorageService.restoreState()` + `ApiService.getActiveSplash(Platform.OS)` with 2.5s timeout fallback. |
| **LanguageSelection** | `src/features/language/screens/LanguageSelectionScreen.tsx` | **PARTIAL** | Supports 5 languages (`te`, `en`, `kn`, `ta`, `hi`); persists to `AsyncStorage` (`@ayyappa_language_selected`). |
| **Onboarding / Welcome** | `src/features/onboarding/screens/OnboardingScreen.tsx`, `welcome/WelcomeScreen.tsx` | **PARTIAL** | Navigates to role selection / auth / home. |
| **RoleSelection** | `src/features/auth/screens/RoleSelectionScreen.tsx` | **PARTIAL** | Picks `DEVOTEE` or `DHARMA_KARTHA`, saves locally, but `AuthScreen` does **not** send `activeRole` to backend auth APIs. |
| **AuthScreen** | `src/features/auth/screens/AuthScreen.tsx` | **PARTIAL** | Phone OTP (`firebasePhoneAuth.ts`), Google Sign-In (`firebase.ts`), Apple Sign-In (`expo-apple-authentication`). Missing Forgot Password; test OTP `'123456'` & synthetic Expo Go Google token fallbacks present. |
| **HomeScreen** | `src/features/home/screens/HomeScreen.tsx` | **PARTIAL** | Dynamic ticker, Panchangam, featured temples, devotional shortcuts, daily inspiration. `AnnadanamSupportSection` hidden on iOS. |
| **ChooseDeity / AllDeities** | `src/features/deity/screens/ChooseDeityScreen.tsx`, `AllDeitiesScreen.tsx` | **PARTIAL** | Fetches `/master/deities` dynamically; stores active deity locally. |
| **Devotional Services & Content** | `ServicesScreen.tsx`, `CategoryListingScreen.tsx`, `SubcategoryTypesScreen.tsx`, `PoojaDetailScreen.tsx`, `SlokaDetailScreen.tsx`, `DetailScreen.tsx` | **PARTIAL** | DB-driven via `/categories/*`. `CategoryListingScreen` uses strict server-side `?deity=` filter. `BhajansSongsScreen.tsx` still contains static `MASTER_TRACKS` when opened via shortcut/deep link. |
| **Panchangam & Festivals** | `PanchangamScreen.tsx`, `FestivalsScreen.tsx` | **PARTIAL** | Dynamic `/panchangam/day` & `/panchangam/festivals`. |
| **TemplesListScreen** | `src/features/services/screens/TemplesListScreen.tsx` | **PARTIAL** | Calls `GET /temples?lang=&q=&deity=`. Missing GPS distance sorting and radius filter pills (5/10/25/50/100 km). |
| **TempleProfileScreen** | `src/features/services/screens/TempleProfileScreen.tsx` | **PARTIAL** | Calls `/temples/:id`, `/dharma-kartha/public/temples/:id/festivals`, `/gallery`. Missing pooja prices/booking CTA, FAQs, announcements, visitor guidance. |
| **DharmaKarthaDashboard** | `src/features/dharma-kartha/screens/DharmaKarthaDashboardScreen.tsx` | **PARTIAL** | Rendered inside `ProfileScreen.tsx` when `effectiveRole === 'DHARMA_KARTHA'`. Calls `/dharma-kartha/dashboard`, `/profile`, `/temples`. Missing edit/delete UI, bookings, payments, events, staff, products, announcements, FAQs, reports. |
| **RegisterMandirScreen** | `src/features/dharma-kartha/screens/RegisterMandirScreen.tsx` | **PARTIAL** | Submits temple + base64 image via `POST /dharma-kartha/upload-image` & `POST /dharma-kartha/temples`. Missing authorization/trust document upload UI. |
| **QuickEditModal** | `src/features/dharma-kartha/components/QuickEditModal.tsx` | **PARTIAL** | Supports `about`, `speciality`, `contact`, `timings` (add), `media` (add), `festivals` (add). |
| **Donations / FoodDonation** | `DonationsScreen.tsx`, `FoodDonationScreen.tsx` | **UI ONLY / GATED** | Gated off on `Platform.OS === 'ios'`. On Android, Seva/Donation modals show *"Direct In-App Payments Under Integration"* `Alert.alert` with `MASTER_*` fallbacks. |
| **Profile / EditProfile / CompleteProfile** | `src/features/profile/screens/*` | **PARTIAL** | Profile view, edit, avatar upload (`expo-image-picker`), bookmarks, account deletion (`POST /users/me/request-deletion`). No KYC screen. |
| **Notifications / Legal / Contact / About** | `NotificationsScreen.tsx`, `LegalScreen.tsx`, `TermsScreen.tsx`, `PrivacyPolicyScreen.tsx`, `RefundPolicyScreen.tsx`, `ContactScreen.tsx`, `AboutScreen.tsx` | **PARTIAL** | Dynamic CMS legal content preloaded; notification preferences saved via `/users/me/preferences`. |
| **AdminDashboardScreen** | `src/features/admin/screens/AdminDashboardScreen.tsx` | **NOT APPLICABLE** | Unused/not imported in `App.tsx`. |

---

## 2. Key Mobile Findings
1. **iOS Monetization Compliance:** Verified in code — `App.tsx`, `HomeScreen.tsx`, `DevotionalShortcuts.tsx`, `ServicesScreen.tsx`, `AboutScreen.tsx`, and `NotificationsScreen.tsx` hide/block `donations`, `food_donation`, `annadanam`, and `seva-booking` on `Platform.OS === 'ios'`.
2. **Auth Role Gap:** `AuthScreen.tsx` does not transmit `activeRole` (`DEVOTEE` vs `DHARMA_KARTHA`) to backend login/registration endpoints.
3. **Missing Booking/Payment/KYC/Products/Events UI:** None exist in `apps/mobile/src/`.
