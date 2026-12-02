# SARANAM_M3_07 — Favorite Temples & Location Management

- **Schema**: `TempleFavorite` (`@@unique([userId, templeId])`, `onDelete: Cascade`).
- **Backend APIs (`apps/api/src/modules/users/users.controller.ts` + `users.service.ts`)**:
  - `GET /api/v1/users/me/favorite-temples`
  - `POST /api/v1/users/me/favorite-temples/:templeId`
  - `DELETE /api/v1/users/me/favorite-temples/:templeId`
  - Strictly uses `@CurrentUser().id`; never accepts `x-user-id` or client `userId`.
- **Mobile Integration**: Favorite toggles integrated on both `TemplesListScreen.tsx` and `TempleProfileScreen.tsx` via `authorizedFetch`.
- **Location Privacy**: Foreground-only `expo-location` (`requestForegroundCoordinates`), manual city fallback when denied, Settings link when blocked, no background tracking.
