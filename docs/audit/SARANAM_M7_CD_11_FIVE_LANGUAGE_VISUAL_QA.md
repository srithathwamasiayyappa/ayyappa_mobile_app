# SARANAM M7-CD — 11: Five-Language Visual QA

- **Languages Tested**: English (`en`), Telugu (`te`), Hindi (`hi`), Tamil (`ta`), Kannada (`kn`) — all LTR scripts.
- **Browser Runtime Verification (`DharmaKarthaOperationsPage.jsx`)**:
  - `en`: `Temple Operations, QR Check-In & Reports`
  - `te`: `ఆలయ కార్యకలాపాలు, QR చెక్-ఇన్ & నివేదికలు`
  - `hi`: `मंदिर संचालन, QR चेक-इन और रिपोर्ट`
  - `ta`: `கோவில் செயல்பாடுகள், QR செக்-இன் & அறிக்கைகள்`
  - `kn`: `ದೇವಸ್ಥಾನದ ಕಾರ್ಯಾಚರಣೆಗಳು, QR ಚೆಕ್-ಇನ್ ಮತ್ತು ವರದಿಗಳು`
- **Visual Inspection**: Screenshots (`website-dk-ops-{en,te,hi,ta,kn}.png`) show crisp script shaping, proper button wrapping, and zero text clipping across all 5 languages.
- **Key Parity Automated Test**: `m7a1-gap-closure.spec.ts` verified 100% key parity across Mobile, Website, and Super Admin.
- **Mobile & Admin Live Interactive Switching**: Mobile physical device rendering remains **NOT TESTED**; Super Admin authenticated dashboard tabs require live login/DB session (**DEFERRED** to M7-B/C).
