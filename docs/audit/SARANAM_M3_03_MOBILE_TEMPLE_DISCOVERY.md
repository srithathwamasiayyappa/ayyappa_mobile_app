# SARANAM_M3_03 — Mobile Temple Discovery

- **Location Package**: Installed `expo-location@~18.0.10` in `apps/mobile/package.json`.
- **Foreground GPS & Fallbacks (`apps/mobile/src/services/locationService.ts`)**: Added `requestForegroundCoordinates()` (foreground-only, never background tracking), `openLocationSettings()`, and recent locations persistence.
- **Discovery UI (`apps/mobile/src/features/services/screens/TemplesListScreen.tsx`)**: Added Nearby GPS button, manual city fallback chips when denied, radius chips (`5/10/25/50/100 km`), debounced search (`280ms`) with stale-request sequence guard, straight-line distance display, and favorite toggle.
