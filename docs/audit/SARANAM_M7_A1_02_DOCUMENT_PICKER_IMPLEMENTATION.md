# SARANAM M7-A.1 — 02: Document Picker Implementation Report

## 1. Mobile Document Picker (`apps/mobile`)
- **Dependency Installed**: `expo-document-picker@~13.0.3` and `"expo-document-picker"` plugin registered in `apps/mobile/app.json`.
- **Reusable Component (`apps/mobile/src/features/pooja/components/DocumentPickerCard.tsx`)**:
  - Supports **Camera capture** (`ImagePicker.launchCameraAsync`), **Photo Gallery** (`ImagePicker.launchImageLibraryAsync`), and **PDF / Document picker** (`DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'] })`).
  - Displays selected filename, MIME type, file size, preview, and remove/replace action.
- **Integrated Screens**:
  - `apps/mobile/src/features/pooja/screens/DevoteeKycScreen.tsx`: Wired `DocumentPickerCard` for Identity Proof and conditional Address Proof.
  - `apps/mobile/src/features/pooja/screens/BookingPaymentScreen.tsx`: Wired `DocumentPickerCard` for payment receipt image/PDF upload.
