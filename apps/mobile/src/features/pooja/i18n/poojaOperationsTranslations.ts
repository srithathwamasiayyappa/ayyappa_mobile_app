import { SupportedLanguage } from '../../../types';

type LangDict = Record<'en' | 'te' | 'hi' | 'ta' | 'kn', string>;

export const M5_M6_TRANSLATIONS: Record<string, LangDict> = {
  kycTitle: {
    en: 'Identity Verification (KYC)',
    te: 'గుర్తింపు ధృవీకరణ (KYC)',
    hi: 'पहचान सत्यापन (KYC)',
    ta: 'அடையாள சரிபார்ப்பு (KYC)',
    kn: 'ಗುರುತು ಪರಿಶೀಲನೆ (KYC)',
  },
  kycConsent: {
    en: 'I have read the verification privacy notice and consent to purpose-limited review.',
    te: 'నేను గోప్యతా నోటీసును చదివి ఉద్దేశ్య-పరిమిత సమీక్షకు అంగీకరిస్తున్నాను.',
    hi: 'मैंने गोपनीयता सूचना पढ़ ली है और उद्देश्य-सीमित समीक्षा के लिए सहमत हूँ।',
    ta: 'தனியுரிமை அறிவிப்பைப் படித்து நோக்கத்திற்குட்பட்ட மதிப்பாய்வுக்கு சம்மதிக்கிறேன்.',
    kn: 'ಗೌಪ್ಯತಾ ಸೂಚನೆಯನ್ನು ಓದಿ ಉದ್ದೇಶಿತ ಪರಿಶೀಲನೆಗೆ ಒಪ್ಪುತ್ತೇನೆ.',
  },
  payDirectlyTitle: {
    en: 'Pay Directly to Temple',
    te: 'ఆలయానికి నేరుగా చెల్లించండి',
    hi: 'मंदिर को सीधे भुगतान करें',
    ta: 'கோவிலுக்கு நேரடியாக செலுத்தவும்',
    kn: 'ದೇವಸ್ಥಾನಕ್ಕೆ ನೇರವಾಗಿ ಪಾವತಿಸಿ',
  },
  submitPaymentProof: {
    en: 'Submit Payment Proof',
    te: 'చెల్లింపు రుజువు సమర్పించండి',
    hi: 'भुगतान प्रमाण जमा करें',
    ta: 'கட்டண ஆதாரத்தை சமர்ப்பிக்கவும்',
    kn: 'ಪಾವತಿ ಪುರಾವೆಯನ್ನು ಸಲ್ಲಿಸಿ',
  },
  paymentVerifyWarning: {
    en: 'Your booking is confirmed ONLY after Dharmakartha verifies receipt of funds.',
    te: 'ధర్మకర్త నిధుల స్వీకరణను ధృవీకరించిన తర్వాతే మీ బుకింగ్ నిర్ధారించబడుతుంది.',
    hi: 'धर्मकर्ता द्वारा राशि की पुष्टि करने के बाद ही आपकी बुकिंग पक्की होगी।',
    ta: 'தர்மகர்த்தா தொகையை சரிபார்த்த பின்னரே உங்கள் முன்பதிவு உறுதி செய்யப்படும்.',
    kn: 'ಧರ್ಮಕರ್ತರು ಹಣ ಸ್ವೀಕೃತಿಯನ್ನು ಪರಿಶೀಲಿಸಿದ ನಂತರವೇ ನಿಮ್ಮ ಬುಕಿಂಗ್ ಖಚಿತವಾಗುತ್ತದೆ.',
  },
  productsAndPrasadam: {
    en: 'Products & Prasadam',
    te: 'ఆలయ వస్తువులు & ప్రసాదం',
    hi: 'मंदिर उत्पाद एवं प्रसादम',
    ta: 'கோவில் பொருட்கள் & பிரசாதம்',
    kn: 'ದೇವಸ್ಥಾನದ ವಸ್ತುಗಳು & ಪ್ರಸಾದ',
  },
  reserveForPickup: {
    en: 'Reserve for Temple Pickup',
    te: 'ఆలయంలో సేకరణకు రిజర్వ్ చేయండి',
    hi: 'मंदिर से प्राप्त करने हेतु आरक्षित करें',
    ta: 'கோவிலில் பெற முன்பதிவு செய்யவும்',
    kn: 'ದೇವಸ್ಥಾನದಲ್ಲಿ ಪಡೆಯಲು ಕಾಯ್ದಿರಿಸಿ',
  },
  myQrPasses: {
    en: 'My QR Passes',
    te: 'నా QR పాసులు',
    hi: 'मेरे QR पास',
    ta: 'எனது QR பாஸ்கள்',
    kn: 'ನನ್ನ QR ಪಾಸ್‌ಗಳು',
  },
  visitHistory: {
    en: 'Temple Visit History',
    te: 'ఆలయ సందర్శన చరిత్ర',
    hi: 'मंदिर दर्शन इतिहास',
    ta: 'கோவில் வருகை வரலாறு',
    kn: 'ದೇವಸ್ಥಾನ ಭೇಟಿ ಇತಿಹಾಸ',
  },
  supportTickets: {
    en: 'Support Tickets',
    te: 'సహాయ టిక్కెట్లు',
    hi: 'सहायता टिकट',
    ta: 'உதவி டிக்கெட்டுகள்',
    kn: 'ಸಹಾಯ ಟಿಕೆಟ್‌ಗಳು',
  },
  operationsReports: {
    en: 'Operations & Analytics',
    te: 'నిర్వహణ & నివేదికలు',
    hi: 'संचालन एवं रिपोर्ट',
    ta: 'செயல்பாடு & அறிக்கைகள்',
    kn: 'ಕಾರ್ಯಾಚರಣೆ ಮತ್ತು ವರದಿಗಳು',
  },
};

export function trM5M6(key: string, lang?: SupportedLanguage | string): string {
  const dict = M5_M6_TRANSLATIONS[key];
  if (!dict) return key;
  const k = (lang || 'en') as keyof LangDict;
  return dict[k] || dict.en;
}
