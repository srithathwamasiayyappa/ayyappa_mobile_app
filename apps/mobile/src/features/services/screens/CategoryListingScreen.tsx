import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Platform,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SacredHeader } from '../../../components/common/SacredHeader';
import Svg, { Path, Polygon } from 'react-native-svg';
import { SupportedLanguage } from '../../../types';
import { CategoryListingSkeleton } from '../../../components/common/CategorySkeleton';
import { ApiService, resolveMediaUrl } from '../../../services/api';

const { width: WINDOW_WIDTH, height: WINDOW_HEIGHT } = Dimensions.get('window');
const { width: SCREEN_WIDTH_FULL, height: SCREEN_HEIGHT_FULL } = Dimensions.get('screen');
const SCREEN_WIDTH = Math.min(WINDOW_WIDTH, SCREEN_WIDTH_FULL);
const SCREEN_HEIGHT = Math.max(WINDOW_HEIGHT, SCREEN_HEIGHT_FULL);
const isLargeOrTallScreen = SCREEN_HEIGHT >= 800 || (SCREEN_HEIGHT / SCREEN_WIDTH) >= 1.95;

// Dynamic status bar / safe area height for Android (with explicit support for 6.7" & 6.8" screens)
const ANDROID_STATUS_BAR_HEIGHT = Platform.OS === 'android'
  ? Math.max(StatusBar.currentHeight || 0, isLargeOrTallScreen ? 44 : 36)
  : 0;

interface Props {
  categoryId: string;
  categoryTitle?: string;
  currentLanguage: SupportedLanguage;
  initialDeity?: string;
  onSelectItem: (id: string, title: string, rawId?: string, isCategoryWithTypes?: boolean) => void;
  onBack: () => void;
}

// Corner Filigree Ornaments for Header
const HeaderCornerFiligree = () => (
  <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
    <Path d="M2 2 C12 2 22 8 28 16 C24 18 18 16 12 22 C8 16 6 8 2 2 Z" fill="#DFA62E" fillOpacity={0.65} />
  </Svg>
);

// Solid Maroon Play Triangle Icon
const PlayTriangleIcon = () => (
  <Svg width={14} height={16} viewBox="0 0 14 16" fill="none">
    <Polygon points="2,1 13,8 2,15" fill="#173D32" />
  </Svg>
);

// Pre-bundled deity artworks
const DEITY_IMAGES: Record<string, any> = {
  ayyappa: require('../../../../assets/deities/ayyappa.jpg'),
  ganesha: require('../../../../assets/deities/ganesha.jpg'),
  venkateswara: require('../../../../assets/deities/venkateswara.jpg'),
  devi: require('../../../../assets/deities/durga.jpg'),
  shiva: require('../../../../assets/deities/shiva.jpg'),
  hanuman: require('../../../../assets/deities/hanuman.jpg'),
  murugan: require('../../../../assets/deities/card_murugan.jpg'),
};

interface ListingItem {
  id: string;
  rawId?: string;
  title: string;
  desc: string;
  deityId: string;
  image: any;
}

// Filter tabs definition (All | Ayyappa | Shiva | Devi | Ganesha | Venkateswara | Hanuman | Murugan)
const BASE_FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'ayyappa', label: 'Ayyappa' },
  { id: 'shiva', label: 'Shiva' },
  { id: 'devi', label: 'Devi' },
  { id: 'ganesha', label: 'Ganesha' },
  { id: 'venkateswara', label: 'Venkateswara' },
  { id: 'hanuman', label: 'Hanuman' },
  { id: 'murugan', label: 'Murugan' },
];

const DEITY_TAB_LABELS: Record<string, Record<string, string>> = {
  te: {
    all: 'అన్నీ',
    ayyappa: 'అయ్యప్ప',
    shiva: 'శివ',
    devi: 'దేవి',
    ganesha: 'వినాయక',
    venkateswara: 'వెంకటేశ్వర',
    hanuman: 'హనుమాన్',
    murugan: 'సుబ్రహ్మణ్య',
  },
  kn: {
    all: 'ಎಲ್ಲಾ',
    ayyappa: 'ಅಯ್ಯಪ್ಪ',
    shiva: 'ಶಿವ',
    devi: 'ದೇವಿ',
    ganesha: 'ಗಣೇಶ',
    venkateswara: 'ವೆಂಕಟೇಶ್ವರ',
    hanuman: 'ಹನುಮಾನ್',
    murugan: 'ಮುರುಗ',
  },
  ta: {
    all: 'அனைத்தும்',
    ayyappa: 'ஐயப்பன்',
    shiva: 'சிவன்',
    devi: 'தேவி',
    ganesha: 'விநாயகர்',
    venkateswara: 'வெங்கடேஸ்வரா',
    hanuman: 'ஹனுமான்',
    murugan: 'முருகன்',
  },
  hi: {
    all: 'सभी',
    ayyappa: 'अय्यप्पा',
    shiva: 'शिव',
    devi: 'देवी',
    ganesha: 'गणेश',
    venkateswara: 'वेंकटेश्वर',
    hanuman: 'हनुमान',
    murugan: 'मुरुगन',
  },
  ml: {
    all: 'എല്ലാം',
    ayyappa: 'അയ്യപ്പൻ',
    shiva: 'ശിവൻ',
    devi: 'ദേവി',
    ganesha: 'ഗണപതി',
    venkateswara: 'വെങ്കിടേശ്വരൻ',
    hanuman: 'ഹനുമാൻ',
    murugan: 'മുരുകൻ',
  },
  en: {
    all: 'All',
    ayyappa: 'Ayyappa',
    shiva: 'Shiva',
    devi: 'Devi',
    ganesha: 'Ganesha',
    venkateswara: 'Venkateswara',
    hanuman: 'Hanuman',
    murugan: 'Murugan',
  },
};

const CATEGORY_TITLES_BY_LANG: Record<string, Record<string, string>> = {
  te: {
    'pooja-vidhanam': 'పూజా విధానము',
    pooja: 'పూజా విధానము',
    stotras: 'దివ్య స్తోత్రాలు',
    astothrams: 'దివ్య స్తోత్రాలు',
    slokas: 'నిత్య శ్లోకాలు',
    'daily-slokas': 'నిత్య శ్లోకాలు',
    bhajans: 'భజనలు & కీర్తనలు',
    songs: 'భజనలు & కీర్తనలు',
    harathis: 'హారతులు & కీర్తనలు',
  },
  kn: {
    'pooja-vidhanam': 'ಪೂಜಾ ವಿಧಾನ',
    pooja: 'ಪೂಜಾ ವಿಧಾನ',
    stotras: 'ದಿವ್ಯ ಸ್ತೋತ್ರಗಳು',
    astothrams: 'ದಿವ್ಯ ಸ್ತೋತ್ರಗಳು',
    slokas: 'ನಿತ್ಯ ಶ್ಲೋಕಗಳು',
    'daily-slokas': 'ನಿತ್ಯ ಶ್ಲೋಕಗಳು',
    bhajans: 'ಭಜನೆಗಳು & ಕೀರ್ತನೆಗಳು',
    songs: 'ಭಜನೆಗಳು & ಕೀರ್ತನೆಗಳು',
    harathis: 'ಆರತಿಗಳು & ಕೀರ್ತನೆಗಳು',
  },
  ta: {
    'pooja-vidhanam': 'பூஜா விதானம்',
    pooja: 'பூஜா விதானம்',
    stotras: 'திவ்ய ஸ்தோத்திரங்கள்',
    astothrams: 'திவ்ய ஸ்தோத்திரங்கள்',
    slokas: 'நித்ய ஸ்லோகங்கள்',
    'daily-slokas': 'நித்ய ஸ்லோகங்கள்',
    bhajans: 'பஜனைகள் & பாடல்கள்',
    songs: 'பஜனைகள் & பாடல்கள்',
    harathis: 'ஆரத்திகள் & பாடல்கள்',
  },
  hi: {
    'pooja-vidhanam': 'पूजा विधान',
    pooja: 'पूजा विधान',
    stotras: 'दिव्य स्तोत्र',
    astothrams: 'दिव्य स्तोत्र',
    slokas: 'नित्य श्लोक',
    'daily-slokas': 'नित्य श्लोक',
    bhajans: 'भजन एवं कीर्तन',
    songs: 'भजन एवं कीर्तन',
    harathis: 'आरतियां एवं भजन',
  },
  ml: {
    'pooja-vidhanam': 'പൂജാ വിധി',
    pooja: 'പൂജാ വിധി',
    stotras: 'ദിവ്യ സ്തോത്രങ്ങൾ',
    astothrams: 'ദിവ്യ സ്തോത്രങ്ങൾ',
    slokas: 'നിത്യ ശ്ലോകങ്ങൾ',
    'daily-slokas': 'നിത്യ ശ്ലോകങ്ങൾ',
    bhajans: 'ഭജനകളും ഗാനങ്ങളും',
    songs: 'ഭജനകളും ഗാനങ്ങളും',
    harathis: 'ആരതികളും ഗാനങ്ങളും',
  },
  en: {
    'pooja-vidhanam': 'Pooja Vidhanam',
    pooja: 'Pooja Vidhanam',
    stotras: 'Divine Stotras',
    astothrams: 'Divine Stotras',
    slokas: 'Daily Slokas',
    'daily-slokas': 'Daily Slokas',
    bhajans: 'Bhajans & Songs',
    songs: 'Bhajans & Songs',
    harathis: 'Harathis & Songs',
  },
};

// Safe Devotional Artwork Thumbnail with automatic deity fallback on network error
const CardThumbnail: React.FC<{ source: any; deityId: string }> = ({ source, deityId }) => {
  const fallback = DEITY_IMAGES[deityId] || DEITY_IMAGES.ayyappa;
  const [imgSrc, setImgSrc] = useState<any>(source || fallback);

  useEffect(() => {
    setImgSrc(source || fallback);
  }, [source, deityId]);

  return (
    <Image
      source={imgSrc}
      style={styles.imageThumbnail}
      resizeMode="cover"
      onError={() => setImgSrc(fallback)}
    />
  );
};

export const CategoryListingScreen: React.FC<Props> = ({
  categoryId = 'pooja-vidhanam',
  categoryTitle,
  currentLanguage = 'en',
  initialDeity = 'all',
  onSelectItem,
  onBack,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>(initialDeity || 'all');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [dynamicItems, setDynamicItems] = useState<ListingItem[] | null>(null);
  const [serviceDeities, setServiceDeities] = useState<Array<{ id: string; label: string }>>([]);
  const [deitiesLoaded, setDeitiesLoaded] = useState<boolean>(false);

  // Fetch deities assigned to this devotional service strictly from DB (no static fallback)
  useEffect(() => {
    let isCancelled = false;
    setDeitiesLoaded(false);
    ApiService.getDeities({ service: categoryId, lang: currentLanguage })
      .then((rows) => {
        if (isCancelled) return;
        const mapped = (Array.isArray(rows) ? rows : []).map((d) => ({
          id: String((d as any).slug || d.id || '').toLowerCase().trim(),
          label: d.name || String((d as any).slug || d.id || ''),
        })).filter((d) => Boolean(d.id));
        setServiceDeities(mapped);
        setDeitiesLoaded(true);
      })
      .catch(() => {
        if (isCancelled) return;
        setServiceDeities([]);
        setDeitiesLoaded(true);
      });
    return () => {
      isCancelled = true;
    };
  }, [categoryId, currentLanguage]);

  // Dynamic filter tabs strictly from DB-assigned deities for this service
  const filterTabs = React.useMemo(() => {
    const allLabel = DEITY_TAB_LABELS[(currentLanguage || 'en').toLowerCase()]?.all || 'All';
    const base = [{ id: 'all', label: allLabel }, ...serviceDeities];
    if (!initialDeity || initialDeity === 'all') return base;
    const normInit = initialDeity.toLowerCase().trim();
    const exists = base.some((t) => t.id === normInit);
    if (!exists && deitiesLoaded) {
      return base;
    }
    return base;
  }, [serviceDeities, initialDeity, currentLanguage, deitiesLoaded]);

  // Load subcategories dynamically from DB via API (Instant live sync with Admin Panel)
  const fetchSubcategories = useCallback(async (isRefresh = false, overrideDeity?: string) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    const deityToFetch = overrideDeity !== undefined ? overrideDeity : selectedFilter;

    try {
      const items = await ApiService.getSubcategories(
        categoryId,
        currentLanguage,
        undefined,
        deityToFetch !== 'all' ? deityToFetch : undefined
      );

      if (Array.isArray(items) && items.length > 0) {
        const mapped: ListingItem[] = items.map((item: any) => {
          const txt = ((item.slug || '') + ' ' + (item.title || '')).toLowerCase();
          let detectedDeity = item.deityId ? item.deityId.toLowerCase() : '';

          if (!detectedDeity || detectedDeity === 'all') {
            if (/ganesh|vinayak|vignesh|vighnesh|ganapath|modak|గణపతి|వినాయక|విఘ్నేశ్వర|విఘ్నేశ|గణేశ|మోదక/.test(txt)) detectedDeity = 'ganesha';
            else if (/subrahmanya|subramanya|murugan|kartikeya|saravana|shanmukha|vel|skanda|kanda|sashti|kavasam|pazhani|palani|సుబ్రహ్మణ్య|మురుగన్|కార్తికేయ|షణ్ముఖ|స్కంద|షష్ఠి|కవచం|పళని/.test(txt)) detectedDeity = 'murugan';
            else if (/venkates|vishnu|koodalmanikya|achyuta|govinda|narayana|perumal|satyanarayana|guruvayoor|ramanuja|వేంకట|వెంకట|విష్ణు|సత్యనారాయణ|గోవింద|నారాయణ|శ్రీనివాస|గురువాయూరప్ప|రామానుజ/.test(txt)) detectedDeity = 'venkateswara';
            else if (/devi|durga|lakshmi|lalitha|kanakadhara|mahalakshmi|meenakshi|kamakshi|saraswathi|gomatha|kamadhenu|vasavi|akhiland|kanyaka|varalakshmi|దేవి|లక్ష్మి|దుర్గ|లలిత|సరస్వతి|గోమాత|కామధేను|వరలక్ష్మి|మాళికాపురత్తమ్మ|వాసవి|వాసవీ|అఖిలాండ|కన్యక/.test(txt)) detectedDeity = 'devi';
            else if (/hanuman|anjaneya|maruti|bajrang|sundarakanda|హనుమాన్|ఆంజనేయ|మారుతి|రామదూత/.test(txt)) detectedDeity = 'hanuman';
            else if (/shiva|linga|bilva|rudra|natara|mrityunjaya|kedar|vishwanath|shankara|renuka|someshwara|mallikarjuna|శివ|లింగ|బిల్వ|రుద్ర|మృత్యుంజయ|పరమశివ|కేదార|నటరాజ|విశ్వనాథ|శంకర/.test(txt)) detectedDeity = 'shiva';
            else if (/ayyap|sastha|harivarasanam|shabarimala|uthara|sannidhanam|padi|maaladharan|sharanu|harathi|irumudi|kettu|kattu|poorvaang|poorvang|dharmasastha|dharma sastha|మాలాధారణ|పూర్వాంగ|శబరి|అయ్యప్ప|శాస్తా|శాస్త|శబరిమల|హరివరాసనం|శరణం|హారతి|ఇరుముడి|పడి|మణికంఠ|manikanta/.test(txt)) detectedDeity = 'ayyappa';
            else if (/rama|ram|శ్రీరామ|రామ/.test(txt)) detectedDeity = 'rama';
            else if (/krishna|కృష్ణ/.test(txt)) detectedDeity = 'krishna';
            else if (/surya|aditya|సూర్య|ఆదిత్య/.test(txt)) detectedDeity = 'surya';
            else if (/navagraha|నవగ్రహ/.test(txt)) detectedDeity = 'navagraha';
            else if (/morning|meal|night|bedtime|ప్రాతః|భోజన|రాత్రి|శయన/.test(txt)) detectedDeity = 'all';
            else detectedDeity = 'other';
          }
          const itemDeity = detectedDeity.toLowerCase();
          let imageSource = DEITY_IMAGES[itemDeity] || DEITY_IMAGES.ayyappa;
          const rawImg = item.imageUrl || item.image || item.artwork;
          if (rawImg && typeof rawImg === 'string' && rawImg.trim()) {
            imageSource = { uri: resolveMediaUrl(rawImg) };
          }

          return {
            id: item.slug || String(item.id),
            rawId: String(item.id),
            title: item.title,
            desc: item.description || item.desc || '',
            deityId: itemDeity,
            image: imageSource,
          };
        });
        setDynamicItems(mapped);
      } else {
        setDynamicItems([]);
      }
    } catch (e) {
      console.warn('Error fetching dynamic subcategories:', e);
      setDynamicItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoryId, currentLanguage, selectedFilter]);

  useEffect(() => {
    const rawD = initialDeity && initialDeity !== 'all' ? initialDeity.toLowerCase().trim() : 'all';
    const activeD = rawD === 'all' ? 'all' : rawD.replace(/^(lord-|goddess-|sri-)/, '');
    setSelectedFilter(activeD);
    fetchSubcategories(false, activeD);
  }, [initialDeity, categoryId]);

  const handleFilterChange = (filterId: string) => {
    setSelectedFilter(filterId);
    fetchSubcategories(false, filterId);
  };

  // Derive title dynamically based on categoryId and user's selected language
  const langKey = (currentLanguage || 'te').toLowerCase();
  const langMap = CATEGORY_TITLES_BY_LANG[langKey] || CATEGORY_TITLES_BY_LANG.en;
  const normCatId = (categoryId || '').toLowerCase();
  const displayTitle =
    langMap[normCatId] ||
    categoryTitle ||
    CATEGORY_TITLES_BY_LANG.en[normCatId] ||
    'Devotional Services';

  // Strictly database-driven via API: filter to only deities assigned to this devotional service in DB
  const allCategoryItems = dynamicItems || [];
  const allowedDeitySet = React.useMemo(() => {
    const set = new Set<string>();
    for (const d of serviceDeities) {
      const raw = d.id.toLowerCase().trim();
      set.add(raw);
      set.add(raw.replace(/^(lord-|goddess-|sri-)/, ''));
    }
    return set;
  }, [serviceDeities]);

  const filteredItems = React.useMemo(() => {
    if (!deitiesLoaded) return allCategoryItems;
    return allCategoryItems.filter((item) => {
      const d = (item.deityId || '').toLowerCase().trim();
      const norm = d.replace(/^(lord-|goddess-|sri-)/, '');
      return d === 'all' || allowedDeitySet.has(d) || allowedDeitySet.has(norm);
    });
  }, [allCategoryItems, deitiesLoaded, allowedDeitySet]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#173D32" translucent={false} />

      {/* =========================================================
          1. SACRED MAROON HEADER WITH BACK ARROW & CORNER FILIGREE
         ========================================================= */}
      <SacredHeader title={displayTitle} onBack={onBack} />

      {/* =========================================================
          2. HORIZONTAL DEITY FILTER ROW (Only shown when no God was pre-selected)
         ========================================================= */}
      {(!initialDeity || initialDeity === 'all') && (
      <View style={styles.filterBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {filterTabs.map((tab) => {
            const isSelected = selectedFilter === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => handleFilterChange(tab.id)}
                activeOpacity={0.8}
                style={[
                  styles.filterTab,
                  isSelected ? styles.filterTabSelected : styles.filterTabUnselected,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={tab.label}
              >
                {isSelected ? (
                  <LinearGradient
                    colors={['#173D32', '#173D32', '#0C251E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.filterTabGradient}
                  >
                    <Text style={styles.filterTextSelected}>
                      {DEITY_TAB_LABELS[currentLanguage]?.[tab.id] || tab.label}
                    </Text>
                  </LinearGradient>
                ) : (
                  <Text style={styles.filterTextUnselected}>
                    {DEITY_TAB_LABELS[currentLanguage]?.[tab.id] || tab.label}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
      )}

      {/* =========================================================
          3. VERTICAL LIST OF POOJA / CATEGORY CARDS
         ========================================================= */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchSubcategories(true)}
            colors={['#173D32', '#DFA62E']}
            tintColor="#173D32"
          />
        }
      >
        {loading && !refreshing ? (
          <CategoryListingSkeleton count={6} />
        ) : filteredItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No items available for this deity.</Text>
            <TouchableOpacity
              style={styles.showAllBtn}
              onPress={() => handleFilterChange('all')}
            >
              <Text style={styles.showAllText}>Show All</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cardsContainer}>
            {filteredItems.map((item) => (
              <TouchableOpacity
                key={item.rawId || item.id}
                style={styles.poojaCard}
                activeOpacity={0.82}
                onPress={() => {
                  const isCategoryWithTypes =
                    item.id === 'sri-vigneshwara-ashtottara' ||
                    item.id === 'sri-maha-ganapathi-pooja' ||
                    item.id === 'sri-subramanya-ashtottara' ||
                    item.id === 'sri-subrahmanya' ||
                    item.id === 'sri-subrahmanyeshwara' ||
                    item.id === 'sri-ayyappa-ashtottara' ||
                    item.id === 'sri-dharma-sastha-pooja' ||
                    item.id === 'sri-dharma-sastha' ||
                    item.id === 'sri-ayyappa-sharanu-gosha' ||
                    item.id === 'ayyappa-harathi' ||
                    item.id === 'mangala-harathi' ||
                    item.id === 'ganapathi-bhajanalu' ||
                    item.rawId === '3' ||
                    item.rawId === '11' ||
                    item.rawId === '93' ||
                    item.rawId === '6' ||
                    item.rawId === '7' ||
                    item.rawId === '8' ||
                    item.rawId === '21' ||
                    item.rawId === '25' ||
                    item.rawId === '26' ||
                    item.rawId === '27' ||
                    item.rawId === '28' ||
                    item.rawId === '52' ||
                    item.rawId === '120' ||
                    item.rawId === '130' ||
                    item.rawId === '229' ||
                    item.id === 'ashtottaramulu' ||
                    item.id === 'kedareswara-vratham' ||
                    item.id === 'rudrabhishekam' ||
                    item.id === 'shiva-stotram-sub' ||
                    item.id === 'varalakshmi-vratham' ||
                    item.id === 'varalakshmi-vratha-kalpam' ||
                    item.id === 'sri-satyanarayana-swamy-vratham' ||
                    item.id === 'satyanarayana-vratham' ||
                    item.id === 'vinayaka-vratha-kalpam' ||
                    (item.title && item.title.includes('అష్టోత్తరములు')) ||
                    (item.title && item.title.includes('వరలక్ష్మి')) ||
                    (item.title && item.title.includes('సత్యనారాయణ')) ||
                    (item.title && item.title.includes('వినాయక వ్రత')) ||
                    (item.title && (
                      item.title.includes('మహాగణపతి') ||
                      item.title.toLowerCase().includes('mahaganapathi') ||
                      item.title.includes('సుబ్రహ్మణ్య') ||
                      item.title.toLowerCase().includes('subrahmanya') ||
                      item.title.toLowerCase().includes('subramanya') ||
                      item.title.includes('ధర్మ శాస్త') ||
                      item.title.includes('ధర్మశాస్త') ||
                      item.title.toLowerCase().includes('dharma sastha') ||
                      item.title.toLowerCase().includes('dharmasastha')
                    ));

                  if (isCategoryWithTypes) {
                    onSelectItem(item.id, item.title, item.rawId, true);
                    return;
                  }

                  const isPadiCard =
                    item.id === 'ayyappa-padi-pooja' ||
                    item.rawId === '117' ||
                    item.id === '117' ||
                    (item.id && String(item.id).toLowerCase().includes('padi')) ||
                    (item.title && (
                      item.title.includes('పడి') ||
                      item.title.toLowerCase().includes('padi') ||
                      item.title.includes('అయ్యప్ప పూజ')
                    ));
                  if (isPadiCard) {
                    onSelectItem('ayyappa-padi-pooja', item.title, item.rawId || '117');
                  } else {
                    onSelectItem(item.id, item.title, item.rawId);
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={item.title}
              >
                {/* Left: Square Devotional Artwork Thumbnail */}
                <View style={styles.imageThumbnailWrapper}>
                  <CardThumbnail
                    source={item.image}
                    deityId={item.deityId}
                  />
                  <View style={styles.imageThumbnailBorder} />
                </View>

                {/* Center: Title & Short Description */}
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {item.desc}
                  </Text>
                </View>

                {/* Right: Solid Maroon Play/Forward Triangle Icon */}
                <View style={styles.playIconContainer}>
                  <PlayTriangleIcon />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF5EB',
  },
  safeHeaderArea: {
    backgroundColor: '#173D32',
    paddingTop: ANDROID_STATUS_BAR_HEIGHT,
  },
  headerBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    position: 'relative',
    borderBottomWidth: 1.2,
    borderBottomColor: '#DFA62E',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  cornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{ scaleX: -1 }],
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backArrowText: {
    color: '#FFF8EB',
    fontSize: 24,
    fontWeight: '700',
    marginTop: Platform.OS === 'ios' ? -2 : -4,
  },
  headerTitleContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleText: {
    fontFamily: Platform.select({ ios: 'Poppins-ExtraBold', android: 'Poppins_800ExtraBold', web: 'Poppins, sans-serif', default: 'Poppins_800ExtraBold' }),
    fontSize: 25,
    fontWeight: '800',
    color: '#FFF8EB',
    letterSpacing: 0.5,
  },

  // Horizontal Deity Filter Bar
  filterBarContainer: {
    backgroundColor: '#FAF5EB',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(223, 166, 46, 0.25)',
  },
  filterScrollContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  filterTab: {
    borderRadius: 18,
    minHeight: 34,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  filterTabUnselected: {
    backgroundColor: '#FFFDF8',
    borderWidth: 1.2,
    borderColor: '#E6C898',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  filterTabSelected: {
    borderWidth: 1,
    borderColor: '#DFA62E',
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  filterTabGradient: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTextSelected: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  filterTextUnselected: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#173D32',
    letterSpacing: 0.2,
  },

  // Content Cards List
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 24,
  },
  cardsContainer: {
    width: '100%',
    gap: 10,
  },
  poojaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF8',
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: '#E6C898',
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: '#071914',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  imageThumbnailWrapper: {
    width: 62,
    height: 62,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    marginRight: 12,
  },
  imageThumbnail: {
    width: '100%',
    height: '100%',
  },
  imageThumbnailBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(223, 166, 46, 0.45)',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 6,
  },
  cardTitle: {
    fontFamily: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins_700Bold', web: 'Poppins, sans-serif', default: 'Poppins_700Bold' }),
    fontSize: 15.5,
    lineHeight: 21,
    fontWeight: '700',
    color: '#0C251E',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  cardDescription: {
    fontSize: 12.5,
    color: '#6B4B3D',
    lineHeight: 17,
    fontWeight: '600',
  },
  playIconContainer: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },

  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#7D6A58',
    marginBottom: 12,
  },
  showAllBtn: {
    backgroundColor: '#173D32',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  showAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

