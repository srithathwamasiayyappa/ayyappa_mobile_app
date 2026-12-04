import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  Image,
  Linking,
  ActivityIndicator,
  BackHandler } from 'react-native';
import { AppAlert } from '../../../components/common/AppAlertModal';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import { SupportedLanguage, TempleItem } from '../../../types';
import { ApiService, resolveMediaUrl } from '../../../services/api';
import { MASTER_TEMPLES } from '../../../data/templesData';

interface Props {
  templeId: string;
  templeData?: TempleItem | null;
  currentLanguage: SupportedLanguage;
  onBack: () => void;
  onOpenLiveDarshan?: (streamId: string, templeTitle: string) => void;
  onOpenPoojaBooking?: (templeId: number, templeName: string) => void;
  onOpenTempleProducts?: (templeId: number, templeName: string) => void;
}

// Corner Filigree Ornaments for Hero / Header
const HeaderCornerFiligree = ({ flipped = false }: { flipped?: boolean }) => (
  <View style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}>
    <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
      <Path
        d="M2 2 C12 2 22 8 28 16 C24 18 18 16 12 22 C8 16 6 8 2 2 Z"
        fill="#DFA62E"
        fillOpacity={0.8}
      />
      <Circle cx="8" cy="8" r="2" fill="#FFD700" />
      <Circle cx="16" cy="5" r="1.5" fill="#FFD700" />
      <Circle cx="5" cy="16" r="1.5" fill="#FFD700" />
    </Svg>
  </View>
);

// Back Arrow
const BackArrowIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19l-7-7 7-7"
      stroke="#FFFDF8"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Map Pin Icon
const MapPinIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
      fill="#FFFDF8"
    />
    <Circle cx="12" cy="9" r="2.5" fill="#173D32" />
  </Svg>
);

// Phone Call Icon
const PhoneIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z"
      fill="#FFFDF8"
    />
  </Svg>
);

// Live Stream Video Icon
const LiveBroadcastIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="3" fill="#FFFDF8" />
    <Path
      d="M8.5 8.5 A5 5 0 0 0 8.5 15.5"
      stroke="#FFFDF8"
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Path
      d="M15.5 8.5 A5 5 0 0 1 15.5 15.5"
      stroke="#FFFDF8"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

type TempleTab = 'about' | 'speciality' | 'timings' | 'festivals' | 'media' | 'contact';

// Multilingual translations
const UI_TRANSLATIONS: Record<string, Record<string, string>> = {
  aboutTab: {
    en: 'About',
    te: 'పరిచయం',
    kn: 'ಪರಿಚಯ',
    ta: 'அறிமுகம்',
    hi: 'परिचय',
    ml: 'വിവരണം',
  },
  specialityTab: {
    en: 'Speciality',
    te: 'విశిష్టత',
    kn: 'ವಿಶಿಷ್ಟತೆ',
    ta: 'சிறப்பம்சம்',
    hi: 'विशेषता',
    ml: 'പ്രത്യേകതകൾ',
  },
  timingsTab: {
    en: 'Timings',
    te: 'సమయాలు',
    kn: 'ಸಮಯಗಳು',
    ta: 'நேரங்கள்',
    hi: 'समय',
    ml: 'സമയങ്ങൾ',
  },
  festivalsTab: {
    en: 'Festivals',
    te: 'ఉత్సవాలు',
    kn: 'ಉತ್ಸವಗಳು',
    ta: 'திருவிழாக்கள்',
    hi: 'उत्सव',
    ml: 'ഉത്സവങ്ങൾ',
  },
  mediaTab: {
    en: 'Media',
    te: 'గ్యాలరీ',
    kn: 'ಚಿತ್ರಶಾಲೆ',
    ta: 'புகைப்படங்கள்',
    hi: 'चित्रशाला',
    ml: 'ചിത്രശാല',
  },
  contactTab: {
    en: 'Contact',
    te: 'సంప్రదించండి',
    kn: 'ಸಂಪರ್ಕಿಸಿ',
    ta: 'தொடர்பு',
    hi: 'संपर्क',
    ml: 'ബന്ധപ്പെടുക',
  },
  aboutHeading: {
    en: 'About the Temple',
    te: 'దేవాలయ విశేషాలు',
    kn: 'ದೇವಾಲಯದ ವಿವರಣೆ',
    ta: 'கோயில் பற்றிய தகவல்',
    hi: 'मंदिर का विवरण',
    ml: 'ക്ഷേത്രത്തെക്കുറിച്ച്',
  },
  festivalsHeading: {
    en: 'Sacred Festivals & Celebrations',
    te: 'ఆలయ పవిత్ర ఉత్సవాలు',
    kn: 'ದೇವಾಲಯದ ಪವಿತ್ರ ಉತ್ಸವಗಳು',
    ta: 'புனித திருவிழாக்கள்',
    hi: 'मंदिर के प्रमुख पावन उत्सव',
    ml: 'ക്ഷേത്ര ഉത്സവങ്ങൾ',
  },
  mediaHeading: {
    en: 'Sanctum Photos & Media',
    te: 'గర్భాలయ ఫోటోలు & గ్యాలరీ',
    kn: 'ಗರ್ಭಗುಡಿ ಚಿತ್ರಶಾಲೆ',
    ta: 'கருவறை புகைப்படங்கள்',
    hi: 'गर्भगृह चित्र व मीडिया',
    ml: 'ഗർഭഗൃഹ ചിത്രങ്ങൾ',
  },
  specialityHeading: {
    en: 'Speciality',
    te: 'ఆలయ విశిష్టతలు',
    kn: 'ದೇವಾಲಯದ ವಿಶೇಷತೆಗಳು',
    ta: 'கோயில் சிறப்புகள்',
    hi: 'मंदिर की विशेषताएं',
    ml: 'പ്രത്യേകതകളും ആചാരങ്ങളും',
  },
  timingsHeading: {
    en: 'Timings',
    te: 'దర్శన సమయాలు',
    kn: 'ದರ್ಶನ ಸಮಯಗಳು',
    ta: 'தரிசன நேரங்கள்',
    hi: 'दर्शन का समय',
    ml: 'ദർശന സമയം',
  },
  contactHeading: {
    en: 'Contact Information',
    te: 'సంప్రదింపుల వివరాలు',
    kn: 'ಸಂಪರ್ಕ ವಿವರಗಳು',
    ta: 'தொடர்பு விவரங்கள்',
    hi: 'संपर्क जानकारी',
    ml: 'ബന്ധപ്പെടേണ്ട വിലാസം',
  },
  viewMap: {
    en: 'View Map',
    te: 'మ్యాప్‌లో చూడండి',
    kn: 'ಮ್ಯಾಪ್‌ನಲ್ಲಿ ನೋಡಿ',
    ta: 'வரைபடம் காண்க',
    hi: 'मानचित्र देखें',
    ml: 'മാപ്പ് കാണുക',
  },
  callTemple: {
    en: 'Call Temple',
    te: 'కాల్ చేయండి',
    kn: 'ಕರೆ ಮಾಡಿ',
    ta: 'அழைக்க',
    hi: 'कॉल करें',
    ml: 'വിളിക്കുക',
  },
  watchLive: {
    en: 'Watch Live Darshan',
    te: 'ప్రత్యక్ష దర్శనం చూడండి',
    kn: 'ಲೈವ್ ದರ್ಶನ ವೀಕ್ಷಿಸಿ',
    ta: 'நேரலை தரிசனம்',
    hi: 'लाइव दर्शन देखें',
    ml: 'തത്സമയ ദർശനം',
  },
  confirmTimingsNotice: {
    en: 'Please confirm timings with the temple before visiting.',
    te: 'దర్శనానికి వెళ్లే ముందు ఆలయ అధికారులతో సమయాలను నిర్ధారించుకోండి.',
    kn: 'ಭೇಟಿ ನೀಡುವ ಮುನ್ನ ದೇವಾಲಯದ ಅಧಿಕಾರಿಗಳೊಂದಿಗೆ ಸಮಯವನ್ನು ದೃಢೀಕರಿಸಿ.',
    ta: 'செல்லும் முன் கோயில் நிர்வாகத்திடம் நேரத்தை உறுதிப்படுத்தவும்.',
    hi: 'यात्रा से पूर्व मंदिर प्रशासन से दर्शन समय की पुष्टि अवश्य करें।',
    ml: 'സന്ദർശിക്കുന്നതിന് മുമ്പ് ക്ഷേത്രവുമായി സമയം ഉറപ്പുവരുത്തുക.',
  },
  phoneUnavailable: {
    en: 'Official temple phone number is currently not listed.',
    te: 'అధికారిక ఫోన్ నంబరు ప్రస్తుతం అందుబాటులో లేదు.',
    kn: 'ಅಧಿಕೃತ ಫೋನ್ ಸಂಖ್ಯೆ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿಲ್ಲ.',
    ta: 'அதிகாரப்பூர்வ தொலைபேசி எண் தற்போது கிடைக்கவில்லை.',
    hi: 'आधिकारिक फ़ोन नंबर फ़िलहाल उपलब्ध नहीं है।',
    ml: 'ഔദ്യോഗിക ഫോൺ നമ്പർ ഇപ്പോൾ ലഭ്യമല്ല.',
  },
};

export const TempleProfileScreen: React.FC<Props> = ({
  templeId,
  templeData,
  currentLanguage,
  onBack,
  onOpenLiveDarshan,
  onOpenPoojaBooking,
  onOpenTempleProducts,
}) => {
  const [temple, setTemple] = useState<TempleItem | null>(templeData || null);
  const [loading, setLoading] = useState<boolean>(!templeData);
  const [activeTab, setActiveTab] = useState<TempleTab>('about');
  const [festivals, setFestivals] = useState<any[]>(templeData?.festivals || []);
  const [festivalsLoading, setFestivalsLoading] = useState(false);
  const [mediaList, setMediaList] = useState<any[]>(templeData?.gallery || templeData?.media || []);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [facilities, setFacilities] = useState<string[]>([]);
  const [visitorInfo, setVisitorInfo] = useState<Record<string, any>>({});
  const [specialHours, setSpecialHours] = useState<any[]>([]);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [expandedFaqId, setExpandedFaqId] = useState<number | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  // Dynamic fetch for Full M3 Temple Profile (Announcements, FAQs, Facilities, Visitor Info, Special Hours, Festivals, Media)
  useEffect(() => {
    if (!temple) return;
    const targetId = (temple as any).dbId || (temple as any).slug || temple.id || templeId;
    const numericId = Number((temple as any).dbId || temple.id);
    let isMounted = true;

    async function loadDynamicDetails() {
      setFestivalsLoading(true);
      setMediaLoading(true);

      try {
        const [fullRes, festRes, mediaRes, favRes] = await Promise.all([
          ApiService.getPublicFullTempleProfile(targetId).catch(() => null),
          ApiService.getTempleFestivals(targetId).catch(() => []),
          ApiService.getTempleMedia(targetId).catch(() => []),
          ApiService.getFavoriteTemples().catch(() => null),
        ]);
        if (isMounted) {
          if (fullRes?.temple) {
            setAnnouncements(fullRes.temple.announcements || []);
            setFaqs(fullRes.temple.faqs || []);
            setFacilities(fullRes.temple.facilities || []);
            setVisitorInfo(fullRes.temple.visitorInfo || {});
            setSpecialHours(fullRes.temple.specialHours || []);
            if (Array.isArray(fullRes.temple.festivals) && fullRes.temple.festivals.length > 0) {
              setFestivals(fullRes.temple.festivals);
            }
            if (Array.isArray(fullRes.temple.gallery) && fullRes.temple.gallery.length > 0) {
              setMediaList(fullRes.temple.gallery);
            }
          }
          if (favRes?.favorites && !isNaN(numericId)) {
            setIsFavorite(favRes.favorites.some((f: any) => Number(f.templeId) === numericId));
          }
          if (Array.isArray(festRes) && festRes.length > 0) {
            setFestivals(festRes);
          } else if (Array.isArray((temple as any).festivals) && (temple as any).festivals.length > 0) {
            setFestivals((temple as any).festivals);
          }

          if (Array.isArray(mediaRes) && mediaRes.length > 0) {
            setMediaList(mediaRes);
          } else if (Array.isArray((temple as any).gallery) && (temple as any).gallery.length > 0) {
            setMediaList((temple as any).gallery);
          } else if (Array.isArray((temple as any).media) && (temple as any).media.length > 0) {
            setMediaList((temple as any).media);
          }
        }
      } catch (err) {
        console.warn('Error fetching dynamic temple festivals/media:', err);
      } finally {
        if (isMounted) {
          setFestivalsLoading(false);
          setMediaLoading(false);
        }
      }
    }

    loadDynamicDetails();
    return () => {
      isMounted = false;
    };
  }, [temple, templeId]);

  // Android Hardware Back
  useEffect(() => {
    if (!onBack) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  // Load temple detail if not passed via props
  useEffect(() => {
    if (
      templeData &&
      (String(templeData.id) === String(templeId) ||
        templeData.slug === templeId ||
        templeData.name === templeId ||
        String(templeData.dbId) === String(templeId))
    ) {
      setTemple(templeData);
      setLoading(false);
      return;
    }

    let isMounted = true;
    async function fetchDetail() {
      try {
        setLoading(true);
        const res = await ApiService.getTempleDetail(templeId, currentLanguage);
        if (isMounted) {
          if (res) {
            setTemple(res);
          } else if (templeData) {
            setTemple(templeData);
          } else {
            setTemple(null);
          }
        }
      } catch (e) {
        if (isMounted) {
          setTemple(templeData || null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [templeId, templeData, currentLanguage]);

  if (loading && !temple) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#173D32" />
      </View>
    );
  }

  if (!temple) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ fontSize: 16, color: '#B00020', textAlign: 'center', marginBottom: 16 }}>
          Temple details could not be loaded from database.
        </Text>
        <TouchableOpacity style={[styles.tabPillSelected, { paddingHorizontal: 24, paddingVertical: 10 }]} onPress={onBack}>
          <Text style={styles.tabPillTextSelected}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const activeTemple = temple;
  const langKey = currentLanguage in UI_TRANSLATIONS.aboutTab ? currentLanguage : 'en';

  // Dynamic localized name with master fallback if API returned empty localNames
  const masterFallback = MASTER_TEMPLES.find(
    (m) =>
      m.id === activeTemple.id ||
      (m.slug && (m.slug === activeTemple.slug || activeTemple.id?.includes(m.slug))) ||
      (activeTemple.name && m.name && activeTemple.name.toLowerCase().includes(m.name.toLowerCase()))
  );
  const resolvedLocalNames = {
    ...(masterFallback?.localNames || {}),
    ...(activeTemple.localNames || {}),
  };
  const localizedName =
    resolvedLocalNames[currentLanguage] || activeTemple.name;

  // View Map Action
  const handleOpenMap = () => {
    const lat = activeTemple.latitude;
    const lng = activeTemple.longitude;
    const label = encodeURIComponent(activeTemple.name);

    if (lat && lng) {
      const scheme = Platform.select({
        ios: `maps:0,0?q=${label}@${lat},${lng}`,
        android: `geo:${lat},${lng}?q=${lat},${lng}(${label})`,
      });
      const webUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

      if (scheme) {
        Linking.canOpenURL(scheme)
          .then((supported) => {
            if (supported) {
              return Linking.openURL(scheme);
            }
            return Linking.openURL(webUrl);
          })
          .catch(() => Linking.openURL(webUrl));
      } else {
        Linking.openURL(webUrl);
      }
    } else {
      const queryUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${activeTemple.name}, ${activeTemple.city}, ${activeTemple.state}`
      )}`;
      Linking.openURL(queryUrl);
    }
  };

  // Call Temple Action
  const handleCallTemple = () => {
    const rawPhone = activeTemple.contact?.phone;
    if (!rawPhone) {
      AppAlert.alert(
        activeTemple.name,
        UI_TRANSLATIONS.phoneUnavailable[langKey] ||
        'Official temple phone number is currently not listed.'
      );
      return;
    }
    const cleanNumber = rawPhone.replace(/[^\d+]/g, '');
    const phoneUrl = `tel:${cleanNumber}`;
    Linking.canOpenURL(phoneUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(phoneUrl);
        } else {
          AppAlert.alert('Call', `Phone dialer is not supported on this device: ${rawPhone}`);
        }
      })
      .catch(() => {
        AppAlert.alert('Call', `Unable to initiate call to: ${rawPhone}`);
      });
  };

  // Open Official Website Action
  const handleOpenWebsite = (url?: string) => {
    if (!url) return;
    Linking.openURL(url).catch((err) =>
      console.warn('Failed to open temple website:', err)
    );
  };

  // Handle Tab Click
  const handleTabPress = (tab: TempleTab) => {
    setActiveTab(tab);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0C251E" translucent />

      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color="#173D32" />
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* =========================================================================
              HERO IMAGE BANNER: High-Resolution Temple Photo / Sacred Gopuram + Header
             ========================================================================= */}
          <View style={styles.heroBannerContainer}>
            {(activeTemple.heroImageUrl || activeTemple.thumbnailUrl) ? (
              <Image
                source={{ uri: resolveMediaUrl(activeTemple.heroImageUrl || activeTemple.thumbnailUrl) }}
                style={styles.heroImageCrop}
                resizeMode="cover"
              />
            ) : (
              <LinearGradient
                colors={['#0B241D', '#164236', '#0D2B23']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroImageCrop}
              >
                <View style={styles.heroPlaceholderEmblem} pointerEvents="none">
                  <Svg width={92} height={92} viewBox="0 0 24 24" fill="none" opacity={0.14}>
                    <Path d="M12 2 L14.5 6 H9.5 Z" fill="#F5CF78" />
                    <Path d="M8 6 H16 L18 10 H6 Z" fill="#DFA62E" />
                    <Path d="M5 10 H19 L21 14 H3 Z" fill="#C8902B" />
                    <Path d="M4 14 H20 V21 H4 Z" stroke="#F5CF78" strokeWidth={1.4} />
                    <Path d="M9 16 H15 V21 H9 Z" fill="#F5CF78" fillOpacity={0.35} />
                  </Svg>
                </View>
              </LinearGradient>
            )}

            {/* Emerald-charcoal gradient for crisp text legibility */}
            <LinearGradient
              colors={['rgba(11,34,27,0.55)', 'rgba(11,34,27,0.12)', 'rgba(10,28,22,0.94)']}
              locations={[0, 0.4, 1]}
              style={styles.heroGradientOverlay}
            />

            {/* Floating Top Header Over Hero Banner */}
            <SafeAreaView style={styles.heroHeaderSafeArea} pointerEvents="box-none">
              <TouchableOpacity
                style={styles.heroBackButton}
                onPress={onBack}
                activeOpacity={0.75}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              >
                <BackArrowIcon />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={async () => {
                  const numId = Number((activeTemple as any).dbId || activeTemple.id);
                  if (!numId || isNaN(numId)) return;
                  try {
                    if (isFavorite) {
                      await ApiService.removeFavoriteTemple(numId);
                      setIsFavorite(false);
                    } else {
                      await ApiService.addFavoriteTemple(numId);
                      setIsFavorite(true);
                    }
                  } catch (e: any) {
                    AppAlert.alert('Sign In Required', e?.message || 'Please sign in to save favorite temples.');
                  }
                }}
                activeOpacity={0.8}
                style={[styles.heroSavePill, isFavorite && styles.heroSavePillActive]}
              >
                <Text style={[styles.heroSavePillText, isFavorite && styles.heroSavePillTextActive]}>
                  {isFavorite ? '♥ Saved' : '♡ Save Temple'}
                </Text>
              </TouchableOpacity>
            </SafeAreaView>

            {/* Temple Name, Deity & Location over lower part of hero */}
            <View style={styles.heroBottomTextGroup}>
              {((activeTemple as any).primaryDeity || (activeTemple as any).deity) ? (
                <View style={styles.heroDeityPill}>
                  <Text style={styles.heroDeityPillText}>
                    {(activeTemple as any).primaryDeity || (activeTemple as any).deity}
                  </Text>
                </View>
              ) : null}
              <Text style={styles.heroTempleName} numberOfLines={2}>
                {localizedName}
              </Text>
              <View style={styles.heroLocationRow}>
                <Text style={styles.heroLocationPin}>📍</Text>
                <Text style={styles.heroTempleLocation} numberOfLines={1}>
                  {[activeTemple.city, activeTemple.state].filter(Boolean).join(', ')}
                </Text>
              </View>
            </View>
          </View>

          {/* =========================================================================
              INFORMATION TABS: About | History | Speciality | Timings | Contact
             ========================================================================= */}
          <View style={styles.tabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsScrollContent}
            >
              {(['about', 'speciality', 'timings', 'festivals', 'media', 'contact'] as TempleTab[]).map(
                (tab) => {
                  const isSelected = activeTab === tab;
                  const label =
                    UI_TRANSLATIONS[`${tab}Tab`]?.[langKey] ||
                    tab.charAt(0).toUpperCase() + tab.slice(1);

                  return (
                    <TouchableOpacity
                      key={tab}
                      style={[
                        styles.tabPill,
                        isSelected ? styles.tabPillSelected : styles.tabPillUnselected,
                      ]}
                      activeOpacity={0.75}
                      onPress={() => handleTabPress(tab)}
                    >
                      <Text
                        style={[
                          styles.tabPillText,
                          isSelected
                            ? styles.tabPillTextSelected
                            : styles.tabPillTextUnselected,
                        ]}
                      >
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </ScrollView>
          </View>

          {/* =========================================================================
              TEMPLE INFORMATION SECTIONS: Warm Ivory Devotional Card
             ========================================================================= */}
          <View style={styles.contentCard}>
            {/* Section 1: About the Temple */}
            {(activeTab === 'about' || !activeTab) && (
              <View style={[styles.sectionBlock, activeTab === 'about' && styles.sectionBlockLast]}>
                <Text style={styles.sectionHeading}>
                  {UI_TRANSLATIONS.aboutHeading[langKey] || 'About the Temple'}
                </Text>
                {activeTemple.about ? (
                  <Text style={styles.sectionParagraph}>{activeTemple.about}</Text>
                ) : (
                  <View style={styles.emptyNoticeBox}>
                    <Text style={styles.emptyNoticeIcon}>🛕</Text>
                    <Text style={styles.emptyNoticeTitle}>Temple Overview</Text>
                    <Text style={styles.emptyNoticeText}>
                      Detailed temple history and overview will be updated soon by the Dharma Kartha administration.
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Section 2: Speciality */}
            {(activeTab === 'speciality' || !activeTab) && (
              <View style={[styles.sectionBlock, activeTab === 'speciality' && styles.sectionBlockLast]}>
                <Text style={styles.sectionHeading}>
                  {UI_TRANSLATIONS.specialityHeading[langKey] || 'Speciality'}
                </Text>
                {activeTemple.speciality && activeTemple.speciality.length > 0 ? (
                  activeTemple.speciality.map((item, idx) => (
                    <View key={idx} style={styles.bulletItem}>
                      <Text style={styles.bulletDot}>✦</Text>
                      <Text style={styles.bulletText}>{item}</Text>
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyNoticeBox}>
                    <Text style={styles.emptyNoticeIcon}>✨</Text>
                    <Text style={styles.emptyNoticeTitle}>Temple Specialities</Text>
                    <Text style={styles.emptyNoticeText}>
                      Sacred traditions and specialities will be published here soon.
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Section 3: Timings */}
            {(activeTab === 'timings' || !activeTab) && (
              <View style={[styles.sectionBlock, activeTab === 'timings' && styles.sectionBlockLast]}>
                <Text style={styles.sectionHeading}>
                  {UI_TRANSLATIONS.timingsHeading[langKey] || 'Timings'}
                </Text>
                {activeTemple.timings?.morning && (
                  <View style={styles.timingRow}>
                    <Text style={styles.timingLabel}>
                      {currentLanguage === 'te' ? 'ఉదయం:' : 'Morning:'}
                    </Text>
                    <Text style={styles.timingValue}>
                      {activeTemple.timings.morning}
                    </Text>
                  </View>
                )}
                {activeTemple.timings?.evening && (
                  <View style={styles.timingRow}>
                    <Text style={styles.timingLabel}>
                      {currentLanguage === 'te' ? 'సాయంత్రం:' : 'Evening:'}
                    </Text>
                    <Text style={styles.timingValue}>
                      {activeTemple.timings.evening}
                    </Text>
                  </View>
                )}
                {activeTemple.timings?.special && (
                  <View style={styles.timingRow}>
                    <Text style={styles.timingLabel}>
                      {currentLanguage === 'te' ? 'ప్రత్యేక పూజలు:' : 'Special Sevas:'}
                    </Text>
                    <Text style={styles.timingValue}>
                      {activeTemple.timings.special}
                    </Text>
                  </View>
                )}
                {activeTemple.timings?.notes && (
                  <Text style={styles.timingNotesText}>
                    {activeTemple.timings.notes}
                  </Text>
                )}
                <Text style={styles.confirmNoticeText}>
                  ℹ️ {UI_TRANSLATIONS.confirmTimingsNotice[langKey] ||
                    'Please confirm timings with the temple before visiting.'}
                </Text>
              </View>
            )}

            {/* Section 4: Dynamic Festivals */}
            {(activeTab === 'festivals' || !activeTab) && (
              <View style={[styles.sectionBlock, activeTab === 'festivals' && styles.sectionBlockLast]}>
                <Text style={styles.sectionHeading}>
                  {UI_TRANSLATIONS.festivalsHeading?.[langKey] || 'Sacred Festivals & Celebrations'}
                </Text>

                {festivalsLoading ? (
                  <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#173D32" />
                    <Text style={{ marginTop: 8, fontSize: 12, color: '#71857C' }}>
                      Loading sacred festival celebrations...
                    </Text>
                  </View>
                ) : festivals && festivals.length > 0 ? (
                  festivals.map((fest, idx) => (
                    <View
                      key={fest.id || idx}
                      style={[
                        styles.festivalCard,
                        idx === festivals.length - 1 && { marginBottom: 0 },
                      ]}
                    >
                      <View
                        style={[
                          styles.festivalCardHeader,
                          !(fest.description || fest.desc) && { marginBottom: 0 },
                        ]}
                      >
                        <View style={styles.festivalIconBadge}>
                          <Text style={{ fontSize: 16 }}>🏮</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.festivalTitle}>{fest.name}</Text>
                          {fest.period ? (
                            <Text style={styles.festivalPeriod}>📅 {fest.period}</Text>
                          ) : null}
                        </View>
                      </View>
                      {fest.description || fest.desc ? (
                        <Text style={styles.festivalDescription}>
                          {fest.description || fest.desc}
                        </Text>
                      ) : null}
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyNoticeBox}>
                    <Text style={styles.emptyNoticeIcon}>🛕</Text>
                    <Text style={styles.emptyNoticeTitle}>No Festivals Listed Yet</Text>
                    <Text style={styles.emptyNoticeText}>
                      Annual festival dates and celebrations will be published by the temple administration.
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Section 5: Dynamic Sanctum Media / Gallery */}
            {(activeTab === 'media' || !activeTab) && (
              <View style={[styles.sectionBlock, activeTab === 'media' && styles.sectionBlockLast]}>
                <Text style={styles.sectionHeading}>
                  {UI_TRANSLATIONS.mediaHeading?.[langKey] || 'Sanctum Photos & Media'}
                </Text>

                {mediaLoading ? (
                  <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#173D32" />
                    <Text style={{ marginTop: 8, fontSize: 12, color: '#71857C' }}>
                      Loading sanctum photos & media...
                    </Text>
                  </View>
                ) : mediaList && mediaList.length > 0 ? (
                  <View style={styles.mediaGrid}>
                    {mediaList.map((item, idx) => {
                      const imgUri = item.url || item.mediaUrl || item.imageUrl;
                      return (
                        <View key={item.id || idx} style={styles.mediaCard}>
                          {imgUri ? (
                            <Image
                              source={{ uri: imgUri }}
                              style={styles.mediaImage}
                              resizeMode="cover"
                            />
                          ) : (
                            <View style={[styles.mediaImage, styles.mediaImagePlaceholder]}>
                              <Text style={{ fontSize: 24 }}>📷</Text>
                            </View>
                          )}
                          <View style={styles.mediaCardInfo}>
                            <Text style={styles.mediaCardTitle} numberOfLines={1}>
                              {item.title || 'Sanctum View'}
                            </Text>
                            {item.caption ? (
                              <Text style={styles.mediaCardCaption} numberOfLines={2}>
                                {item.caption}
                              </Text>
                            ) : null}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View style={styles.emptyNoticeBox}>
                    <Text style={styles.emptyNoticeIcon}>📷</Text>
                    <Text style={styles.emptyNoticeTitle}>No Photos Uploaded Yet</Text>
                    <Text style={styles.emptyNoticeText}>
                      Sanctum photos and video streams will appear here once uploaded by the temple authorities.
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Section 5: Contact Information */}
            {(activeTab === 'contact' || !activeTab) && (
              <View style={[styles.sectionBlock, styles.sectionBlockLast]}>
                <Text style={styles.sectionHeading}>
                  {UI_TRANSLATIONS.contactHeading[langKey] || 'Contact Information'}
                </Text>
                <Text style={styles.contactAddressText}>
                  {activeTemple.address}
                </Text>
                {activeTemple.contact?.phone && (
                  <TouchableOpacity
                    style={styles.contactLinkRow}
                    activeOpacity={0.7}
                    onPress={handleCallTemple}
                  >
                    <Text style={styles.contactLinkIcon}>📞</Text>
                    <Text style={styles.contactLinkText}>
                      {activeTemple.contact.phone}
                    </Text>
                  </TouchableOpacity>
                )}
                {activeTemple.contact?.website && (
                  <TouchableOpacity
                    style={styles.contactLinkRow}
                    activeOpacity={0.7}
                    onPress={() => handleOpenWebsite(activeTemple.contact?.website)}
                  >
                    <Text style={styles.contactLinkIcon}>🌐</Text>
                    <Text style={styles.contactLinkText}>
                      {activeTemple.contact.website.replace('https://', '')}
                    </Text>
                  </TouchableOpacity>
                )}

                {/* M3: Special Opening Hours */}
                {specialHours.length > 0 && (
                  <View style={{ marginTop: 18 }}>
                    <Text style={styles.sectionHeading}>Special Opening Hours</Text>
                    {specialHours.map((sh: any) => (
                      <View key={sh.id} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#EDE6D4' }}>
                        <Text style={{ fontWeight: '700', color: '#0C251E', fontSize: 13 }}>{sh.title}</Text>
                        <Text style={{ color: '#2E7561', fontSize: 12 }}>{sh.timeWindow}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* M3: Published Temple Announcements */}
                {announcements.length > 0 && (
                  <View style={{ marginTop: 18 }}>
                    <Text style={styles.sectionHeading}>Announcements</Text>
                    {announcements.map((a: any) => (
                      <View key={a.id} style={{ padding: 10, borderRadius: 10, backgroundColor: '#F7F3E9', marginBottom: 8 }}>
                        <Text style={{ fontWeight: '700', color: '#0C251E', fontSize: 13 }}>{a.title}</Text>
                        <Text style={{ color: '#4A5D54', fontSize: 12, marginTop: 2 }}>{a.content}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* M3: Dynamic Facilities & Visitor Info */}
                {(facilities.length > 0 || visitorInfo?.dressCode || visitorInfo?.bestTimeToVisit) && (
                  <View style={{ marginTop: 18 }}>
                    <Text style={styles.sectionHeading}>Facilities & Visitor Info</Text>
                    {facilities.length > 0 && (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                        {facilities.map((fac, idx) => (
                          <View key={idx} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: '#E8F2EE' }}>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: '#173D32' }}>{fac}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {visitorInfo?.dressCode ? (
                      <Text style={styles.sectionParagraph}>Dress Code: {visitorInfo.dressCode}</Text>
                    ) : null}
                    {visitorInfo?.bestTimeToVisit ? (
                      <Text style={styles.sectionParagraph}>Best Time to Visit: {visitorInfo.bestTimeToVisit}</Text>
                    ) : null}
                  </View>
                )}

                {/* M3: Expandable Temple FAQs */}
                {faqs.length > 0 && (
                  <View style={{ marginTop: 18 }}>
                    <Text style={styles.sectionHeading}>Frequently Asked Questions</Text>
                    {faqs.map((f: any) => {
                      const open = expandedFaqId === f.id;
                      return (
                        <TouchableOpacity
                          key={f.id}
                          onPress={() => setExpandedFaqId(open ? null : f.id)}
                          style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EDE6D4' }}
                        >
                          <Text style={{ fontWeight: '700', color: '#0C251E', fontSize: 13 }}>
                            {open ? '▾ ' : '▸ '}{f.question}
                          </Text>
                          {open && (
                            <Text style={{ color: '#4A5D54', fontSize: 12, marginTop: 4 }}>{f.answer}</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
                {activeTemple.contact?.email && (
                  <View style={styles.contactLinkRow}>
                    <Text style={styles.contactLinkIcon}>✉️</Text>
                    <Text style={styles.contactPlainEmail}>
                      {activeTemple.contact.email}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* =========================================================================
              TEMPLE ACTIONS & SEVA SERVICES CARD
             ========================================================================= */}
          <View style={styles.actionsSectionCard}>
            <Text style={styles.actionsSectionTitle}>Temple Services &amp; Quick Actions</Text>

            <View style={styles.actionButtonsRow}>
              {/* View Map Button */}
              <TouchableOpacity
                style={[styles.actionButton, styles.mapButton]}
                activeOpacity={0.82}
                onPress={handleOpenMap}
              >
                <LinearGradient
                  colors={['#173D32', '#102C24']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionGradient}
                >
                  <MapPinIcon />
                  <Text style={styles.actionButtonText}>
                    {UI_TRANSLATIONS.viewMap[langKey] || 'View Map'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Call Temple Button */}
              <TouchableOpacity
                style={[styles.actionButton, styles.callButton]}
                activeOpacity={0.82}
                onPress={handleCallTemple}
              >
                <LinearGradient
                  colors={['#173D32', '#102C24']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionGradient}
                >
                  <PhoneIcon />
                  <Text style={styles.actionButtonText}>
                    {UI_TRANSLATIONS.callTemple[langKey] || 'Call Temple'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* View & Book Poojas Button (Primary CTA) */}
            {onOpenPoojaBooking && (
              <TouchableOpacity
                style={styles.primarySevaButton}
                activeOpacity={0.85}
                onPress={() => {
                  const numericId = Number(activeTemple.dbId || activeTemple.id || templeId);
                  if (!Number.isNaN(numericId) && numericId > 0) {
                    onOpenPoojaBooking(numericId, activeTemple.name);
                  } else {
                    AppAlert.alert('Pooja Booking', 'Online pooja booking is available for verified backend temples.');
                  }
                }}
              >
                <LinearGradient
                  colors={['#144235', '#0D2921']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primarySevaGradient}
                >
                  <Text style={styles.primarySevaButtonText}>
                    🪔 {currentLanguage === 'te' ? 'పూజలు & బుకింగ్ చూడండి' : 'View & Book Poojas'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {/* Products & Prasadam Button (Secondary CTA) */}
            {onOpenTempleProducts && (
              <TouchableOpacity
                style={styles.secondarySevaButton}
                activeOpacity={0.85}
                onPress={() => {
                  const numericId = Number(activeTemple.dbId || activeTemple.id || templeId);
                  if (!Number.isNaN(numericId) && numericId > 0) {
                    onOpenTempleProducts(numericId, activeTemple.name);
                  } else {
                    AppAlert.alert('Products & Prasadam', 'Available for verified backend temples.');
                  }
                }}
              >
                <Text style={styles.secondarySevaButtonText}>🛍️ Products &amp; Prasadam</Text>
              </TouchableOpacity>
            )}

            {/* Optional: Watch Live Darshan Button */}
            {activeTemple.hasLiveDarshan && activeTemple.liveStreamId && onOpenLiveDarshan && (
              <TouchableOpacity
                style={styles.liveDarshanButton}
                activeOpacity={0.85}
                onPress={() =>
                  onOpenLiveDarshan(activeTemple.liveStreamId!, activeTemple.name)
                }
              >
                <LinearGradient
                  colors={['#B71C1C', '#7F1D1D']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.liveGradient}
                >
                  <LiveBroadcastIcon />
                  <Text style={styles.liveButtonText}>
                    {UI_TRANSLATIONS.watchLive[langKey] || 'Watch Live Darshan'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF5EB',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  centerLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero Banner Section
  heroBannerContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#0C251E',
  },
  heroImageCrop: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPlaceholderEmblem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  heroGradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  heroHeaderSafeArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 12 : (StatusBar.currentHeight || 20) + 6,
    zIndex: 10,
  },
  heroBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(12, 37, 30, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(245, 207, 120, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    elevation: 6,
  },
  heroSavePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(12, 37, 30, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(245, 207, 120, 0.4)',
  },
  heroSavePillActive: {
    backgroundColor: '#DFA62E',
    borderColor: '#F5CF78',
  },
  heroSavePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFDF8',
  },
  heroSavePillTextActive: {
    color: '#0C251E',
  },
  heroBottomTextGroup: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
    zIndex: 5,
  },
  heroDeityPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(223, 166, 46, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(245, 207, 120, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 6,
  },
  heroDeityPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#F5CF78',
    letterSpacing: 0.4,
  },
  heroTempleName: {
    fontFamily: Platform.select({ ios: 'Poppins-ExtraBold', android: 'Poppins_800ExtraBold', web: 'Poppins, sans-serif', default: 'Poppins_800ExtraBold' }),
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFDF8',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 4,
  },
  heroLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  heroLocationPin: {
    fontSize: 12,
    marginRight: 5,
  },
  heroTempleLocation: {
    flex: 1,
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 13,
    fontWeight: '600',
    color: '#EADEC4',
  },

  // Information Tabs
  tabsContainer: {
    backgroundColor: '#FFFDF9',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E8CD9C',
  },
  tabsScrollContent: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 6.5,
    borderRadius: 18,
    marginRight: 8,
    borderWidth: 1.2,
  },
  tabPillSelected: {
    backgroundColor: '#173D32',
    borderColor: '#D4AF37',
    elevation: 2,
    shadowColor: '#0C251E',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.25,
    shadowRadius: 2.5,
  },
  tabPillUnselected: {
    backgroundColor: '#FFF8ED',
    borderColor: '#E8CD9C',
  },
  tabPillText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 13.5,
    fontWeight: '700',
  },
  tabPillTextSelected: {
    color: '#FFF8E7',
    fontWeight: '700',
  },
  tabPillTextUnselected: {
    color: '#173D32',
    fontWeight: '600',
  },

  // Content Card
  contentCard: {
    backgroundColor: '#FFF9F0',
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: '#E8CD9C',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 14,
    padding: 16,
    elevation: 1.5,
    shadowColor: '#345147',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  sectionBlock: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E0CB',
  },
  sectionBlockLast: {
    marginBottom: 0,
    paddingBottom: 0,
    borderBottomWidth: 0,
  },
  sectionHeading: {
    fontFamily: Platform.select({ ios: 'Poppins-ExtraBold', android: 'Poppins_800ExtraBold', web: 'Poppins, sans-serif', default: 'Poppins_800ExtraBold' }),
    fontSize: 20,
    fontWeight: '800',
    color: '#173D32',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  sectionParagraph: {
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 13.5,
    lineHeight: 21,
    color: '#0C251E',
  },

  // Speciality Bullets
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 3.5,
  },
  bulletDot: {
    fontSize: 16,
    color: '#173D32',
    marginRight: 6,
    lineHeight: 23,
    fontWeight: '700',
  },
  bulletText: {
    flex: 1,
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 13.5,
    lineHeight: 20,
    color: '#0C251E',
  },

  // Timings Rows
  timingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 3,
  },
  timingLabel: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 13.5,
    fontWeight: '700',
    color: '#345147',
    width: 110,
  },
  timingValue: {
    flex: 1,
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 13.5,
    color: '#0C251E',
    fontWeight: '700',
  },
  timingNotesText: {
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 12.5,
    fontStyle: 'italic',
    color: '#345147',
    marginTop: 6,
    lineHeight: 18,
  },
  confirmNoticeText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 12,
    color: '#173D32',
    marginTop: 8,
    fontWeight: '700',
  },

  // Contact Info
  contactAddressText: {
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 13.5,
    lineHeight: 20,
    color: '#0C251E',
    marginBottom: 8,
  },
  contactLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  contactLinkIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  contactLinkText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 13.5,
    color: '#173D32',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  contactPlainEmail: {
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 13.5,
    color: '#345147',
  },

  // Action Buttons & Seva Services Card
  actionsSectionCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: '#E6D6B8',
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 16,
    elevation: 2,
    shadowColor: '#0C251E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  actionsSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#112620',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#0C251E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
  },
  mapButton: {},
  callButton: {},
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#C8902B',
    borderRadius: 14,
  },
  actionButtonText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFDF8',
    marginLeft: 7,
  },
  primarySevaButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#0C251E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  primarySevaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13.5,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: '#DFA62E',
  },
  primarySevaButtonText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 14.5,
    fontWeight: '700',
    color: '#F5CF78',
    letterSpacing: 0.3,
  },
  secondarySevaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12.5,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#FAF4E6',
    borderWidth: 1.2,
    borderColor: '#C8902B',
    marginBottom: 10,
  },
  secondarySevaButtonText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 14,
    fontWeight: '700',
    color: '#112620',
    letterSpacing: 0.2,
  },

  // Live Darshan Button
  liveDarshanButton: {
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#7F1D1D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  liveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  liveButtonText: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
    letterSpacing: 0.3,
  },

  // Dynamic Festivals
  festivalCard: {
    backgroundColor: '#FFFDF9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8CD9C',
    borderLeftWidth: 3.5,
    borderLeftColor: '#C8902B',
    padding: 13,
    marginBottom: 10,
  },
  festivalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  festivalIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FAF1DE',
    borderWidth: 1,
    borderColor: '#E8CD9C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  festivalTitle: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 15.5,
    color: '#0C251E',
    fontWeight: '700',
  },
  festivalPeriod: {
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 12,
    color: '#A16207',
    marginTop: 2,
    fontWeight: '600',
  },
  festivalDescription: {
    fontFamily: Platform.select({ ios: 'Poppins-Medium', android: 'Poppins_500Medium', web: 'Poppins, sans-serif', default: 'Poppins_500Medium' }),
    fontSize: 13.5,
    fontWeight: '500',
    color: '#345147',
    lineHeight: 20,
    marginTop: 4,
  },

  // Dynamic Sanctum Media / Gallery
  mediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  mediaCard: {
    width: '48%',
    backgroundColor: '#FFFDF9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8CD9C',
    overflow: 'hidden',
    marginBottom: 10,
  },
  mediaImage: {
    width: '100%',
    height: 110,
    backgroundColor: '#EAE4D8',
  },
  mediaImagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaCardInfo: {
    padding: 8,
  },
  mediaCardTitle: {
    fontFamily: Platform.select({ ios: 'Poppins-ExtraBold', android: 'Poppins_800ExtraBold', web: 'Poppins, sans-serif', default: 'Poppins_800ExtraBold' }),
    fontSize: 16.5,
    fontWeight: '800',
    color: '#0C251E',
  },
  mediaCardCaption: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 13,
    color: '#71857C',
    marginTop: 2,
  },

  // Empty notices
  emptyNoticeBox: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAF5EA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EADFC9',
    marginVertical: 4,
  },
  emptyNoticeIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  emptyNoticeTitle: {
    fontFamily: Platform.select({ ios: 'Poppins-ExtraBold', android: 'Poppins_800ExtraBold', web: 'Poppins, sans-serif', default: 'Poppins_800ExtraBold' }),
    fontSize: 18,
    fontWeight: '800',
    color: '#173D32',
    marginBottom: 4,
  },
  emptyNoticeText: {
    fontFamily: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins_600SemiBold', web: 'Poppins, sans-serif', default: 'Poppins_600SemiBold' }),
    fontSize: 12,
    color: '#71857C',
    textAlign: 'center',
    lineHeight: 17,
  },
});

