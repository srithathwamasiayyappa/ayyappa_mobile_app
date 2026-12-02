# SARANAM M7-A.1 — 03: Five-Language Localization Parity Report

## Supported Languages
`en` (English), `te` (Telugu), `hi` (Hindi), `ta` (Tamil), `kn` (Kannada) — verified for 100% key parity across all three clients.

## 1. Mobile (`apps/mobile`)
- Resource: `apps/mobile/src/features/pooja/i18n/poojaOperationsTranslations.ts`
- All 5 language dictionaries (`en`, `te`, `hi`, `ta`, `kn`) present and integrated across M4–M6 screens.

## 2. Website (`apps/website`)
- Resource: `apps/website/src/m4m6Translations.js` (`M4M6_TRANSLATIONS`, `getM4M6Text`) wired to `LanguageContext` (`useLanguage()`).
- Integrated into:
  - `ProfileSidebar.jsx`
  - `PoojaBookingPage.jsx`, `MyBookingsPage.jsx`
  - `DevoteeKycPage.jsx`, `BookingPaymentPage.jsx`
  - `TempleProductsPage.jsx`, `MyOperationsPage.jsx`
  - `DharmaKarthaPoojaServicesPage.jsx`, `DharmaKarthaBookingsPage.jsx`
  - `DharmaKarthaPaymentAccountsPage.jsx`, `DharmaKarthaPaymentVerificationsPage.jsx`, `DharmaKarthaOperationsPage.jsx`

## 3. Super Admin (`apps/admin-panel`)
- Resource: `apps/admin-panel/src/lib/adminI18n.ts` (`ADMIN_I18N`, `adminT`, `ADMIN_LANGUAGES`).
- Integrated with `selectedLang` in `apps/admin-panel/src/app/page.tsx` and passed as `lang` prop into `PoojaBookingsManager.tsx`, `M5PaymentsAndKycManager.tsx`, and `M6TempleOperationsManager.tsx`.
