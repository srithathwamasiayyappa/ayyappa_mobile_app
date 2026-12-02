# SARANAM_M3_06 — Complete Public Temple Profile

- **Backend Source**: `GET /api/v1/dharma-kartha/public/temples/:slugOrId/full-profile` (`DharmaKarthaM2Service.getPublicFullTempleProfile`).
- **Mobile (`apps/mobile/src/features/services/screens/TempleProfileScreen.tsx`)**: Fetches `ApiService.getPublicFullTempleProfile(targetId)` and dynamically renders Hero + Save to Favorites, About, Speciality, Timings & Special Opening Hours, Festivals/Events, Gallery, Published Announcements, Facilities & Visitor Info (`dressCode`, `bestTimeToVisit`), Expandable FAQs Accordion, and Contact/Directions.
- **Website (`apps/website/src/TempleDetailPage.jsx`)**: Fetches `/dharma-kartha/public/temples/:slugOrName/full-profile` and renders Special Opening Hours, Temple Announcements, Facilities & Visitor Info, and Expandable FAQs alongside existing tabs.
- **M4 Boundary Preserved**: No static/fictional Pooja prices, booking flows, or payment submissions added.
