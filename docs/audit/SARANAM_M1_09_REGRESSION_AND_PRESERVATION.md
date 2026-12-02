# SARANAM_M1_09 — Regression & Feature Preservation Audit

## 1. Preserved Functionality
- **Public Devotional Endpoints**: `@Public()` applied to `HealthController`, `LanguagesController`, `MasterController`, `PanchangamController`, `HomeController`, `ContactController`, `CategoriesController` (`GET` routes), `SplashController` (`GET mobile/splash/active`), `TemplesController` (`GET` routes), and `DharmaKarthaController` (`public/*`, `general/calendar`).
- **5 Languages Preserved**: `te`, `kn`, `en`, `ta`, `hi` preserved in `LanguagesController` and mobile/website translations.
- **iOS Monetization & Store Identifiers Preserved**: Bundle ID `in.saranamayyappa.app` and Android package `com.saranam.ayyappa` verified unchanged via `npx expo config --type public`.
- **Scope Discipline**: Zero M2–M7 features (GPS nearby temples, pooja booking, manual payment verification, KYC, or products) were added.
