import './src/polyfills';
import React, { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, View, Text, TextInput, BackHandler, ToastAndroid, Platform, Image, Dimensions, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GlobalAppAlertHost } from './src/components/common/AppAlertModal';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Global Poppins Typography Configuration for the entire application (Bold default)
const defaultAppFont = Platform.select({
  ios: 'Poppins-Bold',
  android: 'Poppins_700Bold',
  web: 'Poppins, sans-serif',
  default: 'Poppins_700Bold',
});

let isIndicFontActive = false;

// Patch Text.render once so Indic languages (te, kn, hi, ta) always use NTR_400Regular
// even when individual screens specify Poppins or serif in StyleSheet
try {
  const TextAny = Text as any;
  const origTextRender = TextAny.render;
  if (origTextRender && !TextAny.__ntrPatched) {
    TextAny.__ntrPatched = true;
    TextAny.render = function (...args: any[]) {
      const origin = origTextRender.apply(this, args);
      if (origin && origin.props) {
        const flatStyle = StyleSheet.flatten(origin.props.style) || {};
        const fw = String(flatStyle.fontWeight || '');
        const isBoldWeight = fw === '800' || fw === '900' || fw === '1000' || fw === 'bold';
        const isSemiBold = fw === '600';
        const extractText = (c: any): string => {
          if (typeof c === 'string' || typeof c === 'number') return String(c);
          if (Array.isArray(c)) return c.map(extractText).join('');
          return '';
        };
        const rawText = extractText(origin.props.children);
        const hasIndicChars = /[\u0900-\u0D7F]/.test(rawText);

        // On Android, custom @expo-google-fonts TTFs (Poppins_700Bold, Poppins_800ExtraBold)
        // must NOT be paired with fontWeight:'700'/'800' or Android can ignore the TTF and fall back.
        if (!isIndicFontActive || (!hasIndicChars && rawText.trim().length > 0)) {
          if (Platform.OS === 'android') {
            if (fw === '800' || fw === '900' || fw === '1000') {
              return React.cloneElement(origin, {
                style: [origin.props.style, { fontFamily: 'Poppins_800ExtraBold', fontWeight: undefined }],
              });
            }
            if (isSemiBold) {
              return React.cloneElement(origin, {
                style: [origin.props.style, { fontFamily: 'Poppins_600SemiBold', fontWeight: undefined }],
              });
            }
            return React.cloneElement(origin, {
              style: [origin.props.style, { fontFamily: 'Poppins_700Bold', fontWeight: undefined }],
            });
          }
          return origin;
        }

        // Indic language active with Indic characters: strictly use SreeKrushnadevaraya_400Regular across all screens
        const isBold = fw === '700' || fw === '800' || fw === '900' || fw === '1000' || fw === 'bold';
        const isSemi = fw === '600';
        const baseFontSize = typeof flatStyle.fontSize === 'number' ? flatStyle.fontSize : 14;
        const sizeMultiplier = isBold ? 1.22 : isSemi ? 1.16 : 1.12;
        const scaledFontSize = Math.round(baseFontSize * sizeMultiplier);

        const indicStyle: any = {
          fontFamily: 'SreeKrushnadevaraya_400Regular',
          fontWeight: 'normal',
          fontSize: scaledFontSize,
          includeFontPadding: true,
        };
        if (isBold || isSemi) {
          if (!flatStyle.textShadowColor) {
            indicStyle.textShadowColor = typeof flatStyle.color === 'string' ? flatStyle.color : '#112620';
            indicStyle.textShadowOffset = { width: isBold ? 0.65 : 0.4, height: isBold ? 0.25 : 0.15 };
            indicStyle.textShadowRadius = isBold ? 0.7 : 0.4;
          }
        }
        if (typeof flatStyle.lineHeight === 'number') {
          indicStyle.lineHeight = Math.ceil(scaledFontSize * 1.5);
        }
        return React.cloneElement(origin, {
          style: [origin.props.style, indicStyle],
        });
      }
      return origin;
    };
  }
  const TextInputAny = TextInput as any;
  const origTextInputRender = TextInputAny.render;
  if (origTextInputRender && !TextInputAny.__ntrPatched) {
    TextInputAny.__ntrPatched = true;
    TextInputAny.render = function (...args: any[]) {
      const origin = origTextInputRender.apply(this, args);
      if (isIndicFontActive && origin && origin.props) {
        return React.cloneElement(origin, {
          style: [origin.props.style, { fontFamily: 'SreeKrushnadevaraya_400Regular', fontWeight: 'normal', includeFontPadding: true }],
        });
      }
      return origin;
    };
  }
} catch (e) {
  // Non-fatal
}

// Configure defaultProps so every <Text> and <TextInput> without explicit style uses Poppins
try {
  const TextComponent = Text as any;
  if (!TextComponent.defaultProps) {
    TextComponent.defaultProps = {};
  }
  TextComponent.defaultProps.style = [
    { fontFamily: defaultAppFont },
    TextComponent.defaultProps.style,
  ];

  const TextInputComponent = TextInput as any;
  if (!TextInputComponent.defaultProps) {
    TextInputComponent.defaultProps = {};
  }
  TextInputComponent.defaultProps.style = [
    { fontFamily: defaultAppFont },
    TextInputComponent.defaultProps.style,
  ];
} catch (e) {
  // Non-fatal if platform runtime seals defaultProps
}

// Sacred Lord Ayyappa Watermark Artwork (Rendered centered with subtle opacity across all screens except splash)
const AYYAPPA_WATERMARK = require('./assets/ayyappa_watermark.png');
import { Asset } from 'expo-asset';
import { SplashScreen } from './src/features/splash/screens/SplashScreen';
import { WelcomeScreen } from './src/features/welcome/screens/WelcomeScreen';
import { OnboardingScreen } from './src/features/onboarding/screens/OnboardingScreen';
import { ChooseDeityScreen } from './src/features/deity/screens/ChooseDeityScreen';
import { RoleSelectionScreen, UserRole } from './src/features/auth/screens/RoleSelectionScreen';
import { AuthScreen } from './src/features/auth/screens/AuthScreen';
import { CompleteAccountScreen } from './src/features/auth/screens/CompleteAccountScreen';
import { LanguageSelectionScreen } from './src/features/language/screens/LanguageSelectionScreen';
import { HomeScreen } from './src/features/home/screens/HomeScreen';
import { ServicesScreen } from './src/features/services/screens/ServicesScreen';
import { ProfileScreen } from './src/features/profile/screens/ProfileScreen';
import { EditProfileScreen } from './src/features/profile/screens/EditProfileScreen';
import { SecurityCenterScreen } from './src/features/profile/screens/SecurityCenterScreen';
import { CompleteProfileScreen } from './src/features/profile/screens/CompleteProfileScreen';
import { TermsScreen } from './src/features/profile/screens/TermsScreen';
import { PrivacyPolicyScreen } from './src/features/profile/screens/PrivacyPolicyScreen';
import { RefundPolicyScreen } from './src/features/profile/screens/RefundPolicyScreen';
import { NotificationsScreen } from './src/features/profile/screens/NotificationsScreen';
import { AboutScreen, preloadAboutContent } from './src/features/home/screens/AboutScreen';
import { ContactScreen } from './src/features/contact/screens/ContactScreen';
import { PanchangamScreen } from './src/features/panchangam/screens/PanchangamScreen';
import { FestivalsScreen } from './src/features/festivals/screens/FestivalsScreen';
import { DetailScreen } from './src/features/devotional-content/screens/DetailScreen';
import { CategoryListingScreen } from './src/features/services/screens/CategoryListingScreen';
import { SubcategoryTypesScreen } from './src/features/services/screens/SubcategoryTypesScreen';
import { PoojaDetailScreen } from './src/features/services/screens/PoojaDetailScreen';
import { SlokaDetailScreen } from './src/features/services/screens/SlokaDetailScreen';
import { BhajansSongsScreen } from './src/features/services/screens/BhajansSongsScreen';
import { LiveStreamsScreen } from './src/features/services/screens/LiveStreamsScreen';
import { TemplesListScreen } from './src/features/services/screens/TemplesListScreen';
import { TempleProfileScreen } from './src/features/services/screens/TempleProfileScreen';
import { PoojaServicesListScreen } from './src/features/pooja/screens/PoojaServicesListScreen';
import { PoojaServiceDetailScreen } from './src/features/pooja/screens/PoojaServiceDetailScreen';
import { PoojaBookingFlowScreen } from './src/features/pooja/screens/PoojaBookingFlowScreen';
import { MyPoojaBookingsScreen } from './src/features/pooja/screens/MyPoojaBookingsScreen';
import { DevoteeKycScreen } from './src/features/pooja/screens/DevoteeKycScreen';
import { BookingPaymentScreen } from './src/features/pooja/screens/BookingPaymentScreen';
import { TempleProductsScreen } from './src/features/pooja/screens/TempleProductsScreen';
import { MyOperationsScreen } from './src/features/pooja/screens/MyOperationsScreen';
import { FoodDonationScreen } from './src/features/services/screens/FoodDonationScreen';
import { DonationsScreen } from './src/features/services/screens/DonationsScreen';
import { BottomTabBar } from './src/components/navigation/BottomTabBar';
import { FlashUpdateModal, FlashUpdatePayload } from './src/components/common/FlashUpdateModal';
import { ApiService } from './src/services/api';
import { StorageService, MobileScreen } from './src/services/storageService';
import { LocationService, standardizeCityName } from './src/services/locationService';
import { SupportedLanguage, MainTab, TempleItem } from './src/types';
import {
  useFonts,
  Poppins_300Light,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
// @ts-ignore
import { SreeKrushnadevaraya_400Regular } from '@expo-google-fonts/sree-krushnadevaraya';

interface DetailState {
  id: string;
  title: string;
  deity?: string;
  rawId?: string;
  parentTitle?: string;
  category?: string;
}

interface NavHistoryEntry {
  screen: MobileScreen;
  detail: DetailState | null;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: any;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode; onReset?: () => void }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode; onReset?: () => void }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('[AppErrorBoundary] Caught render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#FAF5EB', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#06452E', marginBottom: 12, textAlign: 'center' }}>
            Saranam Ayyappa
          </Text>
          <Text style={{ fontSize: 13, color: '#555', textAlign: 'center', marginBottom: 24, lineHeight: 20 }}>
            {String(this.state.error?.message || this.state.error || 'A screen component could not be rendered')}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#06452E', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 24 }}
            onPress={() => {
              this.setState({ hasError: false, error: null });
              if (this.props.onReset) this.props.onReset();
            }}
          >
            <Text style={{ color: '#FFFDF8', fontWeight: '700', fontSize: 15 }}>Continue to Home →</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_300Light,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
    'Poppins-Light': Poppins_300Light,
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
    'Poppins-Bold': Poppins_700Bold,
    'Poppins-ExtraBold': Poppins_800ExtraBold,
    Poppins: Poppins_400Regular,
    SreeKrushnadevaraya_400Regular,
    SreeKrushnadevaraya: SreeKrushnadevaraya_400Regular,
  });

  const [fontTimeoutPassed, setFontTimeoutPassed] = useState(false);

  useEffect(() => {
    // Safety fallback: Never keep the user stuck on the initial emblem screen
    const timer = setTimeout(() => {
      setFontTimeoutPassed(true);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  const shouldRenderApp = fontsLoaded || !!fontError || fontTimeoutPassed;

  const [currentScreen, setCurrentScreen] = useState<MobileScreen>('splash');
  const [navHistory, setNavHistory] = useState<NavHistoryEntry[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('en');
  const [activePoojaTemple, setActivePoojaTemple] = useState<{ id: number; name: string } | null>(null);
  const [activePoojaService, setActivePoojaService] = useState<any | null>(null);

  // Strictly apply SreeKrushnadevaraya_400Regular for Telugu, Kannada, Hindi, Tamil; Poppins for English
  useEffect(() => {
    const useIndic = ['te', 'kn', 'hi', 'ta'].includes(selectedLanguage);
    isIndicFontActive = useIndic;
    const activeFont = useIndic ? 'SreeKrushnadevaraya_400Regular' : defaultAppFont;
    try {
      const TextComponent = Text as any;
      if (!TextComponent.defaultProps) TextComponent.defaultProps = {};
      TextComponent.defaultProps.style = [{ fontFamily: activeFont, ...(useIndic ? { fontWeight: 'normal' } : {}) }];

      const TextInputComponent = TextInput as any;
      if (!TextInputComponent.defaultProps) TextInputComponent.defaultProps = {};
      TextInputComponent.defaultProps.style = [{ fontFamily: activeFont, ...(useIndic ? { fontWeight: 'normal' } : {}) }];
    } catch (e) {
      // Non-fatal if platform runtime seals defaultProps
    }
  }, [selectedLanguage]);
  const [hasLanguageSelected, setHasLanguageSelected] = useState<boolean>(false);

  useEffect(() => {
    AsyncStorage.getItem('@ayyappa_language_selected')
      .then((val) => {
        if (val === 'true') setHasLanguageSelected(true);
      })
      .catch(() => { });
  }, []);
  const [currentDeity, setCurrentDeity] = useState<any>(null);
  const [activeDetail, setActiveDetail] = useState<DetailState | null>(null);
  const [activeTempleData, setActiveTempleData] = useState<TempleItem | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('DEVOTEE');
  const [authInitialStep, setAuthInitialStep] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [isReady, setIsReady] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const [postAuthSecurityPending, setPostAuthSecurityPending] = useState<boolean>(false);
  const [pendingServiceTarget, setPendingServiceTarget] = useState<{ id: string; title: string } | null>(null);
  const [flashUpdate, setFlashUpdate] = useState<FlashUpdatePayload | null>(null);
  const [flashVisible, setFlashVisible] = useState(false);
  const lastBackPressRef = useRef<number>(0);

  // Sync and restore unified location state only if user has previously chosen/detected one
  useEffect(() => {
    preloadAboutContent(selectedLanguage).catch(() => {});
  }, [selectedLanguage]);

  useEffect(() => {
    LocationService.hasSavedLocation().then(async (hasSaved) => {
      if (!hasSaved) return;
      const loc = await LocationService.getSavedLocation();
      if (loc && loc.cityName) {
        setCurrentLocation(standardizeCityName(loc.cityName));
      }
    });
  }, []);

  // Fetch active Flash Latest Update when on Home (strictly respects devotionalUpdatesEnabled toggle)
  useEffect(() => {
    const uid = currentUser?.id ? Number(currentUser.id) : 0;
    if (!uid || currentScreen !== 'home') {
      return;
    }
    let cancelled = false;
    const roleParam = selectedRole === 'DHARMA_KARTHA' ? 'DHARMA_KARTHA' : 'CUSTOMER';
    ApiService.getFlashLatestUpdate(uid, roleParam).then(async (res) => {
      if (cancelled) return;
      if (!res.enabled || !res.flash) {
        setFlashVisible(false);
        return;
      }
      try {
        const dismissedId = await AsyncStorage.getItem('@ayyappa_dismissed_flash_id');
        if (dismissedId && Number(dismissedId) === Number(res.flash.id)) {
          return;
        }
      } catch {}
      setFlashUpdate(res.flash);
      setFlashVisible(true);
    });
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, currentScreen, selectedRole]);

  const handleLocationChange = (city: string) => {
    const std = standardizeCityName(city);
    setCurrentLocation(std);
    LocationService.saveLocation(std);
  };

  // Unified navigator: pushes previous screen to history stack
  const navigateTo = (screen: MobileScreen, detail: DetailState | null = null) => {
    if (screen !== currentScreen || detail?.id !== activeDetail?.id) {
      setNavHistory((prev) => [...prev, { screen: currentScreen, detail: activeDetail }]);
    }
    setCurrentScreen(screen);
    setActiveDetail(detail);
    StorageService.saveNavigationState(screen, detail);
  };

  // Unified goBack: pops previous screen from history stack with intelligent fallbacks
  const handleGoBack = (): boolean => {
    // 1. Pop from navHistory if available
    if (navHistory.length > 0) {
      const prevEntry = navHistory[navHistory.length - 1];
      setNavHistory((hist) => hist.slice(0, -1));
      setCurrentScreen(prevEntry.screen);
      setActiveDetail(prevEntry.detail);
      StorageService.saveNavigationState(prevEntry.screen, prevEntry.detail);
      return true;
    }

    // 2. Fallbacks based on current screen (step back within current flow, never jump straight to Home)
    if (currentScreen === 'temple_detail') {
      setCurrentScreen('temples');
      setActiveDetail(null);
      StorageService.saveNavigationState('temples', null);
      return true;
    }

    if (currentScreen === 'subcategory_types') {
      setCurrentScreen('categories');
      setActiveDetail(null);
      StorageService.saveNavigationState('categories', null);
      return true;
    }

    if (['category_listing', 'pooja_detail', 'sloka_detail', 'detail', 'bhajans_songs', 'services'].includes(currentScreen)) {
      setCurrentScreen('categories');
      setActiveDetail(null);
      StorageService.saveNavigationState('categories', null);
      return true;
    }

    if (['panchangam', 'contact', 'live_streams', 'about', 'temples', 'food_donation', 'donations', 'notifications'].includes(currentScreen)) {
      setCurrentScreen('home');
      setActiveDetail(null);
      StorageService.saveNavigationState('home', null);
      return true;
    }

    if (['terms', 'privacy_policy', 'refund_policy', 'edit_profile'].includes(currentScreen)) {
      setCurrentScreen('profile');
      StorageService.saveNavigationState('profile', null);
      return true;
    }

    if (currentScreen === 'security_center') {
      const fromProfile = navHistory.length > 0 && navHistory[navHistory.length - 1].screen === 'profile';
      const nextScreen: MobileScreen = fromProfile ? 'profile' : 'home';
      setPostAuthSecurityPending(false);
      setCurrentScreen(nextScreen);
      StorageService.saveNavigationState(nextScreen, null);
      return true;
    }

    if (currentScreen === 'role_selection') {
      setCurrentScreen('onboarding');
      StorageService.saveNavigationState('onboarding', null);
      return true;
    }

    if (currentScreen === 'onboarding') {
      setCurrentScreen('welcome');
      StorageService.saveNavigationState('welcome', null);
      return true;
    }

    if (currentScreen === 'choose_deity') {
      setCurrentScreen('home');
      StorageService.saveNavigationState('home', null);
      return true;
    }

    if (currentScreen === 'language') {
      if (!currentUser && navHistory.length === 0) {
        return false;
      }
      setCurrentScreen(currentUser ? 'profile' : 'home');
      StorageService.saveNavigationState(currentUser ? 'profile' : 'home', null);
      return true;
    }

    if (currentScreen === 'auth') {
      if (!currentUser) {
        setCurrentScreen('role_selection');
        StorageService.saveNavigationState('role_selection', null);
        return true;
      }
    }

    if (currentScreen === 'complete_profile') {
      setCurrentScreen('auth');
      StorageService.saveNavigationState('auth', null);
      return true;
    }

    if (currentScreen === 'categories' || currentScreen === 'profile') {
      setCurrentScreen('home');
      StorageService.saveNavigationState('home', null);
      return true;
    }

    return false;
  };

  const handleHardwareBackRef = React.useRef<() => boolean>(() => false);
  handleHardwareBackRef.current = () => {
    // 1. If still on splash video, ignore
    if (currentScreen === 'splash') {
      return true;
    }

    // 2. Try handling through the navigation stack
    const handled = handleGoBack();
    if (handled) {
      return true;
    }

    // 3. At root level ('home' or 'welcome' on initial launch): double-tap to exit on Android
    if (currentScreen === 'home' || currentScreen === 'welcome') {
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        BackHandler.exitApp();
        return true;
      }
      lastBackPressRef.current = now;
      if (Platform.OS === 'android') {
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
      }
      return true; // Intercept first back press to prevent accidental exit
    }

    return false;
  };

  // Register Android Mobile Hardware / Gesture Back Button Handler once so child screens take priority
  useEffect(() => {
    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () =>
      handleHardwareBackRef.current()
    );
    return () => backSubscription.remove();
  }, []);

  // Restore navigation and language state from persistent storage on mount
  useEffect(() => {
    // Warm image cache in background so splash & screens render instantly
    Asset.loadAsync([
      require('./assets/splash_scenery_img3.jpg'),
      require('./assets/splash_ayyappa_foreground.png'),
      require('./assets/ayyappa_watermark.png'),
      require('./assets/deities/deity_selection_bg.jpg'),
      require('./assets/deities/saranam_deity_emblem.png'),
      require('./assets/role_selection/role_customer.jpg'),
      require('./assets/role_selection/role_dharma_kartha.jpg'),
    ]).catch(() => { });

    async function loadPersistedState() {
      const restored = await StorageService.restoreState();
      setSelectedLanguage(restored.language);
      setActiveDetail(restored.activeDetail);
      if (restored.currentUser) {
        setCurrentUser(restored.currentUser);
      }
      const savedDeity = await StorageService.getStoredDeity();
      if (savedDeity) {
        setCurrentDeity(savedDeity);
      }
      const savedRole = await StorageService.getPendingRole();
      const restoredUserRole = String(restored.currentUser?.activeRole || restored.currentUser?.role || '').toUpperCase();
      if (restoredUserRole === 'DHARMA_KARTHA') {
        setSelectedRole('DHARMA_KARTHA');
      } else if (restoredUserRole === 'CUSTOMER' || restoredUserRole === 'DEVOTEE') {
        setSelectedRole('DEVOTEE');
      } else if (savedRole) {
        setSelectedRole(savedRole as UserRole);
      }
      if (
        restored.currentUser &&
        (restored.initialScreen === 'home' ||
          restored.initialScreen === 'categories' ||
          restored.initialScreen === 'profile')
      ) {
        setCurrentScreen(restored.initialScreen);
      }
      setIsReady(true);
    }
    loadPersistedState();
  }, []);

  // Preload Terms & Conditions, Privacy Policy, and Refund Policy in background
  useEffect(() => {
    ApiService.preloadLegalDocuments(selectedLanguage).catch(() => { });
  }, [selectedLanguage]);

  // When Splash Screen finishes -> First launch strictly starts with Onboarding
  const handleSplashFinish = (targetScreen?: MobileScreen) => {
    StorageService.getStoredUser()
      .then((user) => {
        if (user) {
          setCurrentScreen('home');
          StorageService.saveNavigationState('home', null);
        } else {
          // Devotee starts with the 2 onboarding screens
          setCurrentScreen('onboarding');
          StorageService.saveNavigationState('onboarding', null);
        }
      })
      .catch((err) => {
        console.warn('Splash finish fallback:', err);
        setCurrentScreen('onboarding');
        StorageService.saveNavigationState('onboarding', null);
      });
  };

  // When devotee taps "Get Started" on Welcome Screen -> Show Onboarding
  const handleWelcomeGetStarted = () => {
    setCurrentScreen('onboarding');
    StorageService.saveNavigationState('onboarding', null);
  };

  // When devotee finishes or skips Onboarding -> Proceed to Choose Your Role
  const handleOnboardingFinish = () => {
    console.log('[DevotionalApp] Onboarding completed -> Navigating to role_selection');
    StorageService.setOnboardingCompleted();
    setCurrentScreen('role_selection');
    StorageService.saveNavigationState('role_selection', null);
  };

  // When devotee selects role and taps Continue -> Proceed to Login
  const handleRoleContinue = (role: UserRole) => {
    setSelectedRole(role);
    StorageService.setPendingRole(role);
    setAuthInitialStep('LOGIN');
    setCurrentScreen('auth');
    StorageService.saveNavigationState('auth', null);
  };

  // When devotee taps Back on Role Selection Screen -> Return to Onboarding
  const handleRoleBack = () => {
    setCurrentScreen('onboarding');
    StorageService.saveNavigationState('onboarding', null);
  };

  // When devotee chooses Deity and taps Continue -> Directly filter services/subcategories by the selected god
  const handleDeityContinue = (selectedDeity: any) => {
    setCurrentDeity(selectedDeity);
    StorageService.setStoredDeity(selectedDeity);

    const deitySlug = (selectedDeity?.slug || selectedDeity?.id || 'all').toLowerCase();

    if (pendingServiceTarget) {
      const target = pendingServiceTarget;
      setPendingServiceTarget(null);
      handleOpenDetail(target.id, target.title, deitySlug, true);
      return;
    }

    if (navHistory.length > 0 && navHistory[navHistory.length - 1].screen === 'profile') {
      handleGoBack();
    } else {
      // Directly filter subcategories/services and show based upon the god (Never navigate to complete_profile!)
      navigateTo('category_listing', {
        id: 'pooja-vidhanam',
        title: 'Pooja Vidhanam',
        deity: deitySlug,
      });
    }
  };

  // When devotee taps Back on Login / Auth -> Return to Role Selection
  const handleAuthBack = () => {
    if (!currentUser) {
      setCurrentScreen('role_selection');
      StorageService.saveNavigationState('role_selection', null);
    } else {
      setCurrentScreen('profile');
      StorageService.saveNavigationState('profile', null);
    }
  };

  // When devotee taps Back on Language Screen
  const handleLanguageBack = () => {
    if (navHistory.length > 0) {
      handleGoBack();
    } else if (currentUser) {
      setCurrentScreen('profile');
      StorageService.saveNavigationState('profile', null);
    }
  };

  // When devotee taps Back on Choose Deity -> Return to previous screen or Language Selection
  const handleDeityBack = () => {
    if (pendingServiceTarget) {
      setPendingServiceTarget(null);
      handleGoBack();
      return;
    }
    setCurrentScreen(hasLanguageSelected ? 'home' : 'language');
    StorageService.saveNavigationState(hasLanguageSelected ? 'home' : 'language', null);
  };

  // When devotee taps Back on Onboarding Screen 1
  const handleOnboardingBackToWelcome = () => {
    // Screen 1 has no back button
  };

  // When devotee taps "Explore as Guest" on Welcome Screen
  const handleWelcomeExploreGuest = () => {
    setCurrentScreen('onboarding');
    StorageService.saveNavigationState('onboarding', null);
  };

  const needsSecurityVerification = async (userObj: any): Promise<boolean> => {
    const isDk = selectedRole === 'DHARMA_KARTHA' || userObj?.role === 'DHARMA_KARTHA';
    let mobileVerified = Boolean(
      userObj?.accountCompletion?.mobileVerified ??
      userObj?.mobileVerified ??
      userObj?.isVerifiedPhone ??
      (userObj?.phoneNumber && String(userObj.phoneNumber).replace(/[^0-9]/g, '').length >= 10)
    );
    let emailVerified = Boolean(
      userObj?.accountCompletion?.emailVerified ??
      userObj?.emailVerified ??
      userObj?.isEmailVerified
    );

    try {
      const st = await ApiService.getAccountStatus();
      if (st) {
        if (typeof st.mobileVerified === 'boolean') mobileVerified = st.mobileVerified;
        if (typeof st.emailVerified === 'boolean') emailVerified = st.emailVerified;
      }
    } catch {}

    return isDk ? (!mobileVerified || !emailVerified) : !mobileVerified;
  };

  // When devotee logs in or registers successfully -> Proceed to Language Selection, then Security Center only if verification is incomplete
  const handleAuthSuccess = async (user: any) => {
    const resolvedRole: UserRole =
      String(user?.activeRole || user?.role || selectedRole || '').toUpperCase() === 'DHARMA_KARTHA'
        ? 'DHARMA_KARTHA'
        : 'DEVOTEE';
    setSelectedRole(resolvedRole);
    StorageService.setPendingRole(resolvedRole);
    setCurrentUser(user);
    StorageService.setStoredUser(user);
    if (!hasLanguageSelected) {
      setPostAuthSecurityPending(true);
      setCurrentScreen('language');
      StorageService.saveNavigationState('language', null);
      return;
    }
    setPostAuthSecurityPending(false);
    const shouldVerify = await needsSecurityVerification(user);
    const nextScreen: MobileScreen = shouldVerify ? 'security_center' : 'home';
    setCurrentScreen(nextScreen);
    StorageService.saveNavigationState(nextScreen, null);
  };

  const handleProfileDone = (updated?: any) => {
    if (updated) {
      setCurrentUser(updated);
      StorageService.setStoredUser(updated);
    }
    setCurrentScreen('home');
    StorageService.saveNavigationState('home', null);
  };

  const handleSkipAuth = () => {
    // Guest devotees also strictly proceed to Language Selection -> God Selection
    setCurrentScreen(hasLanguageSelected ? 'home' : 'language');
    StorageService.saveNavigationState(hasLanguageSelected ? 'home' : 'language', null);
  };

  // After devotee selects their language -> If coming from Login/Register and verification is incomplete, go to Security Center; otherwise Home/Profile
  const handleLanguageSelect = async (lang: SupportedLanguage) => {
    setHasLanguageSelected(true);
    AsyncStorage.setItem('@ayyappa_language_selected', 'true').catch(() => { });
    setSelectedLanguage(lang);
    StorageService.setStoredLanguage(lang);
    setActiveDetail(null);
    if (navHistory.length > 0 && navHistory[navHistory.length - 1].screen === 'profile') {
      handleGoBack();
    } else if (postAuthSecurityPending || currentUser) {
      setPostAuthSecurityPending(false);
      const shouldVerify = await needsSecurityVerification(currentUser);
      const nextScreen: MobileScreen = shouldVerify ? 'security_center' : 'home';
      setCurrentScreen(nextScreen);
      StorageService.saveNavigationState(nextScreen, null);
    } else {
      setCurrentScreen('home');
      StorageService.saveNavigationState('home', null);
    }
  };

  const handleTabChange = (tab: MainTab) => {
    if (tab === 'home') {
      navigateTo('home');
    } else if (tab === 'services' || tab === 'categories') {
      navigateTo('categories');
    } else if (tab === 'temples') {
      navigateTo('temples', { id: 'temples', title: 'Temples in India' });
    } else if (tab === 'panchangam') {
      navigateTo('panchangam');
    } else if (tab === 'profile') {
      navigateTo('profile');
    }
  };

  const isGodSelectionService = (sId: string): boolean => {
    const s = (sId || '').toLowerCase();
    return (
      s === 'pooja' ||
      s === 'pooja-vidhanam' ||
      s === 'poojalu-vrathaalu' ||
      s.includes('pooja') ||
      s === 'stotras' ||
      s === 'stotram' ||
      s === 'sutras' ||
      s === 'astothram' ||
      s === 'astothrams' ||
      s === 'divine-stotras' ||
      s.includes('stotra') ||
      s.includes('sutra') ||
      s === 'slokas' ||
      s === 'daily-slokas' ||
      s.includes('sloka') ||
      s === 'bhajans' ||
      s === 'songs' ||
      s === 'bhajans-songs' ||
      s === 'bhajans_songs' ||
      s.includes('bhajan')
    );
  };

  const handleOpenDetail = (id: string, title: string, deity?: string, forceDirect = false) => {
    if (!forceDirect && isGodSelectionService(id)) {
      setPendingServiceTarget({ id, title });
      navigateTo('choose_deity', { id, title });
      return;
    }
    const activeDeity = deity || currentDeity?.id || currentDeity?.slug || 'all';
    if (id === 'bhajans' || id === 'harathis' || id === 'songs' || id === 'bhajans-songs' || id === '116') {
      navigateTo('category_listing', { id: 'songs', title: title || 'Bhajans & Songs', deity: activeDeity });
    } else if (id === 'slokas' || id === 'daily-slokas' || id === '115') {
      navigateTo('category_listing', { id: 'slokas', title: title || 'Daily Slokas', deity: activeDeity });
    } else if (id === 'live-streams' || id === 'live' || id === 'live_streams' || id === 'live-darshan') {
      navigateTo('live_streams', { id, title: title || 'Live Streams', deity: activeDeity });
    } else if (id === 'temples' || id === 'temples-in-india' || id === 'temple_listing') {
      navigateTo('temples', { id, title: title || 'Temples in India', deity: activeDeity });
    } else if (id.startsWith('temple-') || id.startsWith('temple:') || id === 'temple_detail') {
      const cleanId = id.startsWith('temple:') ? id.replace('temple:', '') : id;
      navigateTo('temple_detail', { id: cleanId, title, deity: activeDeity });
    } else if (id === 'food-donation' || id === 'annadanam' || id === 'food_donation') {
      if (Platform.OS === 'ios') return;
      navigateTo('food_donation', { id, title: title || 'Food Donation (Annadanam)', deity: activeDeity });
    } else if (id === 'donations' || id === 'donation' || id === 'seva-booking') {
      if (Platform.OS === 'ios') return;
      navigateTo('donations', { id, title: title || 'Donations', deity: activeDeity });
    } else if (id === 'festivals' || id === 'festival' || id === 'festivals-calendar' || id === 'temple-festivals') {
      navigateTo('festivals', { id, title: title || 'Festivals & Sacred Days', deity: activeDeity });
    } else {
      const listingCategories = ['pooja-vidhanam', 'astothrams', 'slokas', 'bhajans', 'harathis'];
      const lowerId = (id || '').toLowerCase();
      const isListingCategory =
        listingCategories.includes(lowerId) ||
        lowerId === 'pooja' ||
        lowerId === 'pooja-vidhanam' ||
        lowerId === 'poojalu-vrathaalu' ||
        lowerId === 'stotras' ||
        lowerId === 'divine-stotras' ||
        lowerId === 'slokas' ||
        lowerId === 'daily-slokas' ||
        lowerId === 'astothrams' ||
        lowerId === 'ashtottara' ||
        lowerId === 'bhajans' ||
        lowerId === 'songs' ||
        lowerId === 'harathis' ||
        lowerId === 'bhajans-songs' ||
        !lowerId.includes('-');

      if (isListingCategory) {
        navigateTo('category_listing', { id, title, deity: activeDeity });
      } else if (id.includes('pooja') || id.includes('vratham') || id.includes('abhishekam')) {
        navigateTo('pooja_detail', { id, title, deity: activeDeity });
      } else if (
        id.includes('sloka') ||
        id.includes('stotram') ||
        id.includes('tandava') ||
        id.includes('pancharatnam') ||
        id.includes('gayatri') ||
        id.includes('suprabhatam') ||
        id.includes('ashtakam') ||
        id.includes('chalisa')
      ) {
        navigateTo('sloka_detail', { id, title, deity: activeDeity });
      } else {
        navigateTo('detail', { id, title, deity: activeDeity });
      }
    }
  };

  const handleOpenPanchangam = () => {
    navigateTo('panchangam');
  };

  const handleOpenFestivals = () => {
    navigateTo('festivals');
  };

  const handleBackToHome = () => {
    handleGoBack();
  };

  const handleOpenAbout = () => {
    navigateTo('about');
  };

  const handleOpenContact = () => {
    navigateTo('contact');
  };

  const handleOpenLanguage = () => {
    navigateTo('language');
  };

  const handleLogout = async () => {
    await ApiService.logoutSession();
    setCurrentUser(null);
    StorageService.setStoredUser(null);
    setNavHistory([]);
    setCurrentScreen('auth');
    StorageService.saveNavigationState('auth', null);
  };

  const handleRoleSwitch = async (nextRole: 'DEVOTEE' | 'DHARMA_KARTHA') => {
    const backendRole = nextRole === 'DHARMA_KARTHA' ? 'DHARMA_KARTHA' : 'CUSTOMER';
    try {
      const res = await ApiService.switchRole(backendRole);
      setSelectedRole(nextRole);
      StorageService.setPendingRole(nextRole);
      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          role: res?.activeRole || backendRole,
          roles: res?.roles || currentUser.roles,
          dharmaKarthaStatus: res?.dharmaKarthaStatus || currentUser.dharmaKarthaStatus,
        };
        setCurrentUser(updatedUser);
        StorageService.setStoredUser(updatedUser);
      }
    } catch (e) {
      console.warn('Role switch failed:', e);
    }
  };

  const handleProfileSaved = (updated?: any) => {
    if (updated) {
      setCurrentUser(updated);
      StorageService.setStoredUser(updated);
    }
    setCurrentScreen('profile');
    StorageService.saveNavigationState('profile', null);
  };

  const isMainTabScreen =
    currentScreen === 'home' ||
    currentScreen === 'categories' ||
    currentScreen === 'services' ||
    currentScreen === 'temples' ||
    currentScreen === 'panchangam' ||
    currentScreen === 'festivals' ||
    currentScreen === 'profile' ||
    currentScreen === 'category_listing' ||
    currentScreen === 'bhajans_songs' ||
    currentScreen === 'live_streams' ||
    currentScreen === 'temple_detail' ||
    currentScreen === 'food_donation' ||
    currentScreen === 'donations' ||
    currentScreen === 'edit_profile' ||
    currentScreen === 'security_center' ||
    currentScreen === 'notifications' ||
    currentScreen === 'terms' ||
    currentScreen === 'privacy_policy' ||
    currentScreen === 'refund_policy' ||
    currentScreen === 'about' ||
    currentScreen === 'contact';

  const isSaffronHeaderScreen =
    currentScreen === 'splash' ||
    currentScreen === 'welcome' ||
    currentScreen === 'onboarding' ||
    currentScreen === 'role_selection' ||
    currentScreen === 'choose_deity' ||
    currentScreen === 'language' ||
    currentScreen === 'auth' ||
    currentScreen === 'home' ||
    currentScreen === 'detail' ||
    currentScreen === 'pooja_detail' ||
    currentScreen === 'sloka_detail' ||
    currentScreen === 'bhajans_songs' ||
    currentScreen === 'live_streams' ||
    currentScreen === 'temples' ||
    currentScreen === 'temple_detail' ||
    currentScreen === 'category_listing' ||
    currentScreen === 'panchangam' ||
    currentScreen === 'about' ||
    currentScreen === 'contact' ||
    currentScreen === 'terms' ||
    currentScreen === 'privacy_policy' ||
    currentScreen === 'refund_policy' ||
    currentScreen === 'food_donation' ||
    currentScreen === 'donations' ||
    currentScreen === 'notifications';

  let activeTab: MainTab = 'home';
  if (currentScreen === 'home') {
    activeTab = 'home';
  } else if (
    currentScreen === 'categories' ||
    currentScreen === 'services' ||
    currentScreen === 'category_listing' ||
    currentScreen === 'bhajans_songs' ||
    currentScreen === 'live_streams' ||
    currentScreen === 'food_donation' ||
    currentScreen === 'donations'
  ) {
    activeTab = 'services';
  } else if (currentScreen === 'temples' || currentScreen === 'temple_detail') {
    activeTab = 'temples';
  } else if (currentScreen === 'panchangam') {
    activeTab = 'panchangam';
  } else if (
    currentScreen === 'profile' ||
    currentScreen === 'edit_profile' ||
    currentScreen === 'security_center' ||
    currentScreen === 'notifications' ||
    currentScreen === 'terms' ||
    currentScreen === 'privacy_policy' ||
    currentScreen === 'refund_policy' ||
    currentScreen === 'about' ||
    currentScreen === 'contact'
  ) {
    activeTab = 'profile';
  }

  if (!shouldRenderApp) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0C251E', justifyContent: 'center', alignItems: 'center' }}>
        <StatusBar style="light" backgroundColor="#0C251E" translucent />
        <Image
          source={require('./assets/deities/saranam_deity_emblem.png')}
          style={{
            width: SCREEN_WIDTH * 0.86,
            height: SCREEN_WIDTH * 0.86 * 1.176,
            maxWidth: 380,
            maxHeight: 446,
          }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        style={isSaffronHeaderScreen ? 'light' : 'dark'}
        backgroundColor={isSaffronHeaderScreen ? '#D84315' : '#FAF5EB'}
        translucent={false}
      />

      {/* Screen Body */}
      <View style={styles.body}>
        <AppErrorBoundary onReset={() => setCurrentScreen('home')}>
          {currentScreen === 'splash' && (
            <SplashScreen onFinish={handleSplashFinish} />
          )}

          {currentScreen === 'onboarding' && (
            <OnboardingScreen
              onFinish={handleOnboardingFinish}
            />
          )}

          {currentScreen === 'role_selection' && (
            <RoleSelectionScreen
              onContinue={handleRoleContinue}
              onBack={handleRoleBack}
            />
          )}

          {currentScreen === 'choose_deity' && (
            <ChooseDeityScreen
              currentLanguage={selectedLanguage}
              serviceFilter={pendingServiceTarget?.id || activeDetail?.id}
              onContinue={handleDeityContinue}
              onBack={handleDeityBack}
            />
          )}

          {currentScreen === 'auth' && (
            <AuthScreen
              currentLanguage={selectedLanguage}
              selectedRole={selectedRole}
              initialStep={authInitialStep}
              onLoginSuccess={handleAuthSuccess}
              onSkip={handleSkipAuth}
              onBack={handleAuthBack}
            />
          )}

          {currentScreen === 'complete_account' && (
            <CompleteAccountScreen
              currentLanguage={selectedLanguage}
              onComplete={() => {
                setCurrentScreen(hasLanguageSelected ? 'home' : 'language');
                StorageService.saveNavigationState(hasLanguageSelected ? 'home' : 'language', null);
              }}
              onSkip={() => {
                setCurrentScreen(hasLanguageSelected ? 'home' : 'language');
                StorageService.saveNavigationState(hasLanguageSelected ? 'home' : 'language', null);
              }}
            />
          )}

          {currentScreen === 'complete_profile' && (
            <CompleteProfileScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              onProfileSaved={handleProfileDone}
              onSkip={() => handleProfileDone(currentUser)}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'language' && (
            <LanguageSelectionScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              currentDeity={currentDeity}
              onLanguageSelected={handleLanguageSelect}
            />
          )}

          {currentScreen === 'home' && (
            <HomeScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              currentDeity={currentDeity}
              currentLocation={currentLocation}
              onLocationChange={handleLocationChange}
              onOpenLanguageScreen={handleOpenLanguage}
              onOpenAboutScreen={handleOpenAbout}
              onOpenContactScreen={handleOpenContact}
              onOpenDetail={handleOpenDetail}
              onOpenPanchangam={handleOpenPanchangam}
              onOpenFestivals={handleOpenFestivals}
              onNavigateToCategories={() => handleTabChange('categories')}
              onOpenNotifications={() => navigateTo('notifications')}
              onOpenProfile={() => navigateTo('profile')}
              onOpenSearch={() => handleTabChange('categories')}
            />
          )}

          {currentScreen === 'categories' && (
            <ServicesScreen
              currentLanguage={selectedLanguage}
              currentDeity={currentDeity}
              onOpenDetail={handleOpenDetail}
              onOpenPanchangam={handleOpenPanchangam}
              onDeityChange={(deity) => {
                setCurrentDeity(deity);
                StorageService.setStoredDeity(deity);
              }}
              onBack={handleGoBack}
              showBackButton={false}
            />
          )}

          {currentScreen === 'profile' && (
            <ProfileScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              currentDeity={currentDeity}
              selectedRole={selectedRole}
              userRole={selectedRole}
              onRoleSwitch={handleRoleSwitch}
              onOpenEditProfile={() => navigateTo('edit_profile')}
              onOpenNotifications={() => navigateTo('notifications')}
              onOpenTerms={() => navigateTo('terms')}
              onOpenPrivacyPolicy={() => navigateTo('privacy_policy')}
              onOpenRefundPolicy={() => navigateTo('refund_policy')}
              onOpenAbout={() => navigateTo('about')}
              onOpenAuth={() => navigateTo('auth')}
              onLanguageChange={(lang) => setSelectedLanguage(lang)}
              onDeityChange={(deity) => {
                setCurrentDeity(deity);
                StorageService.setStoredDeity(deity);
              }}
              onLogout={handleLogout}
              onBack={handleGoBack}
              showBackButton={false}
              onOpenFestivals={handleOpenFestivals}
              onUserUpdated={(updatedUser) => {
                setCurrentUser(updatedUser);
                StorageService.setStoredUser(updatedUser);
              }}
              onNavigateDestination={(screen: string, detail?: { id: string; title: string }) => {
                navigateTo(screen as MobileScreen, detail || null);
              }}
            />
          )}

          {currentScreen === 'edit_profile' && (
            <EditProfileScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              isOnboarding={false}
              onBack={handleGoBack}
              onProfileSaved={handleProfileSaved}
              onLanguageChange={handleLanguageSelect}
              onNavigateTab={(tab) => {
                if (tab === 'home') navigateTo('home');
                else if (tab === 'categories') navigateTo('categories');
                else if (tab === 'profile') navigateTo('profile');
              }}
            />
          )}

          {currentScreen === 'security_center' && (
            <SecurityCenterScreen
              currentUser={currentUser}
              userRole={selectedRole}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'terms' && (
            <TermsScreen
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'privacy_policy' && (
            <PrivacyPolicyScreen
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'refund_policy' && (
            <RefundPolicyScreen
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'about' && (
            <AboutScreen
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
              onNavigate={(screen, detail) => {
                navigateTo(screen as MobileScreen, detail || null);
              }}
            />
          )}

          {currentScreen === 'contact' && (
            <ContactScreen
              currentLanguage={selectedLanguage}
              onBack={handleBackToHome}
            />
          )}

          {currentScreen === 'panchangam' && (
            <PanchangamScreen
              currentLanguage={selectedLanguage}
              currentLocation={currentLocation}
              onLocationChange={handleLocationChange}
              onBack={handleGoBack}
              showBackButton={false}
            />
          )}

          {currentScreen === 'festivals' && (
            <FestivalsScreen
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'category_listing' && activeDetail && (
            <CategoryListingScreen
              categoryId={activeDetail.id}
              categoryTitle={activeDetail.title}
              currentLanguage={selectedLanguage}
              initialDeity={activeDetail.deity || 'all'}
              onSelectItem={(id, title, rawId, isCategoryWithTypes) => {
                if (
                  isCategoryWithTypes ||
                  id === 'sri-vigneshwara-ashtottara' ||
                  id === 'sri-maha-ganapathi-pooja' ||
                  id === 'sri-subramanya-ashtottara' ||
                  id === 'sri-subrahmanya' ||
                  id === 'sri-subrahmanyeshwara' ||
                  id === 'sri-ayyappa-ashtottara' ||
                  id === 'sri-dharma-sastha-pooja' ||
                  id === 'sri-dharma-sastha' ||
                  rawId === '6' ||
                  rawId === '7' ||
                  rawId === '8' ||
                  rawId === '229' ||
                  (title && (
                    title.includes('మహాగణపతి') ||
                    title.toLowerCase().includes('mahaganapathi') ||
                    title.includes('సుబ్రహ్మణ్య') ||
                    title.toLowerCase().includes('subrahmanya') ||
                    title.toLowerCase().includes('subramanya') ||
                    title.includes('ధర్మ శాస్త') ||
                    title.includes('ధర్మశాస్త') ||
                    title.toLowerCase().includes('dharma sastha') ||
                    title.toLowerCase().includes('dharmasastha')
                  ))
                ) {
                  navigateTo('subcategory_types', { id, title, rawId, parentTitle: activeDetail.title });
                } else if (
                  activeDetail.id === 'pooja-vidhanam' ||
                  id.includes('pooja') ||
                  id.includes('vratham') ||
                  id.includes('abhishekam')
                ) {
                  navigateTo('pooja_detail', { id, title, rawId });
                } else if (
                  activeDetail.id === 'bhajans' ||
                  activeDetail.id === 'songs' ||
                  activeDetail.id === 'harathis' ||
                  id === 'bhajans' ||
                  id === 'harathis' ||
                  id.includes('bhajan') ||
                  id.includes('harathi') ||
                  id.includes('keerthana') ||
                  id.includes('song')
                ) {
                  navigateTo('sloka_detail', { id, title, rawId, category: 'bhajans', parentTitle: activeDetail.title });
                } else if (
                  activeDetail.id === 'slokas' ||
                  activeDetail.id === 'astothrams' ||
                  activeDetail.id === 'stotras' ||
                  activeDetail.id === 'divine-stotras' ||
                  id.includes('sloka') ||
                  id.includes('stotram') ||
                  id.includes('astothram') ||
                  id.includes('ashtottaram') ||
                  id.includes('tandava') ||
                  id.includes('pancharatnam') ||
                  id.includes('gayatri') ||
                  id.includes('suprabhatam') ||
                  id.includes('ashtakam') ||
                  id.includes('chalisa') ||
                  id.includes('kavasam')
                ) {
                  navigateTo('sloka_detail', { id, title, rawId });
                } else {
                  navigateTo('detail', { id, title, rawId });
                }
              }}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'subcategory_types' && activeDetail && (
            <SubcategoryTypesScreen
              subcategoryId={activeDetail.id}
              subcategoryTitle={activeDetail.title}
              parentCategoryTitle={activeDetail.parentTitle || 'Pooja Vidhanam'}
              currentLanguage={selectedLanguage}
              onSelectType={(type) => {
                const lowerSlug = (type.slug || type.id || '').toLowerCase();
                if (
                  lowerSlug.includes('pooja') ||
                  lowerSlug.includes('vratham') ||
                  lowerSlug.includes('abhishekam')
                ) {
                  navigateTo('pooja_detail', { id: type.slug || type.id, title: type.title, rawId: type.id });
                } else {
                  navigateTo('sloka_detail', { id: type.slug || type.id, title: type.title, rawId: type.id });
                }
              }}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'bhajans_songs' && (
            <BhajansSongsScreen
              initialCategory={
                activeDetail?.id === 'harathis'
                  ? 'harathis'
                  : activeDetail?.id === 'songs'
                    ? 'songs'
                    : 'bhajans'
              }
              currentLanguage={selectedLanguage}
              currentDeity={currentDeity}
              onBack={handleGoBack}
              onOpenTrackDetail={(trackId, trackTitle) => {
                navigateTo('sloka_detail', { id: trackId, title: trackTitle });
              }}
            />
          )}

          {currentScreen === 'live_streams' && (
            <LiveStreamsScreen
              currentLanguage={selectedLanguage}
              currentDeity={currentDeity}
              onBack={handleGoBack}
              onOpenTempleDetail={(templeId, templeName) => {
                navigateTo('temple_detail', { id: templeId, title: templeName });
              }}
            />
          )}

          {currentScreen === 'temples' && (
            <TemplesListScreen
              currentLanguage={selectedLanguage}
              currentDeity={currentDeity?.name || currentDeity?.id}
              onBack={handleGoBack}
              showBackButton={false}
              onSelectTemple={(temple) => {
                setActiveTempleData(temple);
                navigateTo('temple_detail', { id: temple.id, title: temple.name });
              }}
            />
          )}

          {currentScreen === 'temple_detail' && activeDetail && (
            <TempleProfileScreen
              templeId={activeDetail.id}
              templeData={activeTempleData}
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
              onOpenLiveDarshan={(streamId, templeTitle) => {
                navigateTo('live_streams', { id: streamId, title: templeTitle });
              }}
              onOpenPoojaBooking={(tId, tName) => {
                setActivePoojaTemple({ id: tId, name: tName });
                navigateTo('pooja_services', { id: String(tId), title: tName });
              }}
              onOpenTempleProducts={(tId, tName) => {
                setActivePoojaTemple({ id: tId, name: tName });
                navigateTo('temple_products', { id: String(tId), title: tName });
              }}
            />
          )}

          {currentScreen === 'pooja_services' && activePoojaTemple && (
            <PoojaServicesListScreen
              templeId={activePoojaTemple.id}
              templeName={activePoojaTemple.name}
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
              onSelectService={(svc) => {
                setActivePoojaService(svc);
                navigateTo('pooja_service_detail', { id: String(svc.id), title: svc.name });
              }}
            />
          )}

          {currentScreen === 'pooja_service_detail' && activePoojaTemple && activePoojaService && (
            <PoojaServiceDetailScreen
              templeId={activePoojaTemple.id}
              serviceId={activePoojaService.id}
              initialService={activePoojaService}
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
              onProceedToBook={(svc) => {
                setActivePoojaService(svc);
                navigateTo('pooja_booking_flow', { id: String(svc.id), title: svc.name });
              }}
            />
          )}

          {currentScreen === 'pooja_booking_flow' && activePoojaTemple && activePoojaService && (
            <PoojaBookingFlowScreen
              templeId={activePoojaTemple.id}
              service={activePoojaService}
              currentUser={currentUser}
              onBack={handleGoBack}
              onBookingComplete={() => {
                navigateTo('my_pooja_bookings', { id: 'my_pooja_bookings', title: 'My Pooja Bookings' });
              }}
            />
          )}

          {currentScreen === 'my_pooja_bookings' && (
            <MyPoojaBookingsScreen
              onBack={handleGoBack}
              onOpenPayment={(bookingId) => {
                navigateTo('booking_payment', { id: String(bookingId), title: 'Booking Payment' });
              }}
            />
          )}

          {currentScreen === 'devotee_kyc' && (
            <DevoteeKycScreen currentUser={currentUser} onBack={handleGoBack} />
          )}

          {currentScreen === 'booking_payment' && activeDetail && (
            <BookingPaymentScreen bookingId={Number(activeDetail.id)} onBack={handleGoBack} />
          )}

          {currentScreen === 'temple_products' && activePoojaTemple && (
            <TempleProductsScreen
              templeId={activePoojaTemple.id}
              templeName={activePoojaTemple.name}
              currentLanguage={selectedLanguage}
              onBack={handleGoBack}
            />
          )}

          {currentScreen === 'my_operations' && (
            <MyOperationsScreen currentLanguage={selectedLanguage} onBack={handleGoBack} />
          )}

          {(currentScreen === 'pooja_detail' ||
            currentScreen === 'sloka_detail' ||
            currentScreen === 'detail') &&
            activeDetail && (
              <DetailScreen
                title={activeDetail.title}
                itemId={activeDetail.id}
                rawId={activeDetail.rawId}
                currentLanguage={selectedLanguage}
                onBack={handleGoBack}
              />
            )}

          {Platform.OS !== 'ios' && currentScreen === 'food_donation' && (
            <FoodDonationScreen
              currentLanguage={selectedLanguage}
              initialTab={activeDetail?.id === 'contribute' ? 'contribute' : 'locations'}
              onBack={handleGoBack}
              onNavigateToDonations={() => navigateTo('donations')}
            />
          )}

          {Platform.OS !== 'ios' && currentScreen === 'donations' && (
            <DonationsScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              onBack={handleGoBack}
              onNavigateToAnnadanam={() =>
                navigateTo('food_donation', { id: 'contribute', title: 'Food Donation (Annadanam)' })
              }
              onNavigateToAuth={() => navigateTo('auth')}
            />
          )}

          {currentScreen === 'notifications' && (
            <NotificationsScreen
              currentLanguage={selectedLanguage}
              currentUser={currentUser}
              userRole={selectedRole === 'DHARMA_KARTHA' ? 'DHARMA_KARTHA' : 'CUSTOMER'}
              onBack={handleGoBack}
              onNavigateDestination={(screen: string, detail?: { id: string; title: string }) => {
                navigateTo(screen as MobileScreen, detail || null);
              }}
            />
          )}
        </AppErrorBoundary>

        {/* Sacred Devotional Watermark - Centered on Every Page Except Splash and Home Screens */}
        {currentScreen !== 'splash' && currentScreen !== 'home' && (
          <View style={styles.globalWatermarkContainer} pointerEvents="none">
            <Image
              source={AYYAPPA_WATERMARK}
              style={styles.globalWatermarkImage}
              resizeMode="contain"
            />
          </View>
        )}
      </View>

      {/* Bottom Navigation Tab Bar (Home, Categories, Profile) shown downside */}
      {isMainTabScreen && (
        <BottomTabBar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          language={selectedLanguage}
        />
      )}

      {/* Flash Latest Update Modal (Strictly shown only if user opted in) */}
      <FlashUpdateModal
        visible={flashVisible}
        flash={flashUpdate}
        onDismiss={async () => {
          setFlashVisible(false);
          if (flashUpdate?.id) {
            try {
              await AsyncStorage.setItem('@ayyappa_dismissed_flash_id', String(flashUpdate.id));
            } catch {}
          }
        }}
        onAction={async (flash) => {
          setFlashVisible(false);
          if (flash?.id) {
            try {
              await AsyncStorage.setItem('@ayyappa_dismissed_flash_id', String(flash.id));
            } catch {}
          }
          const target = (flash.deepLinkScreen || '').replace(/^app:\/\//, '').replace(/^\//, '').trim();
          const title = flash.deepLinkTitle || flash.title || 'Details';
          if (target === 'panchangam') navigateTo('panchangam');
          else if (target === 'festivals') navigateTo('festivals');
          else if (target === 'temples') navigateTo('temples');
          else if (target === 'donations' || target === 'food_donation' || target === 'food-donation' || target === 'annadanam' || target === 'seva-booking') {
            if (Platform.OS !== 'ios') navigateTo(target === 'donations' ? 'donations' : 'food_donation');
          }
          else if (target === 'live-streams') navigateTo('live_streams');
          else if (target === 'notifications') navigateTo('notifications');
          else if (target === 'pooja-vidhanam') navigateTo('pooja_detail', { id: 'pooja-vidhanam', title });
          else if (target === 'stotras' || target === 'slokas') navigateTo('sloka_detail', { id: target, title });
          else if (target === 'bhajans_songs' || target === 'bhajans') navigateTo('bhajans_songs', { id: 'bhajans', title });
          else if (target) navigateTo('detail', { id: target, title });
        }}
      />
      <GlobalAppAlertHost />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF5EB',
  },
  body: {
    flex: 1,
    position: 'relative',
  },
  globalWatermarkContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    opacity: 0.08,
  },
  globalWatermarkImage: {
    width: Math.min(SCREEN_WIDTH * 0.88, 380),
    height: Math.min(SCREEN_HEIGHT * 0.65, 500),
  },
});
