import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { ApiService, resolveProfileImageUrl } from '../../../services/api';
import {
  DharmaKarthaDashboardStats,
  DharmaKarthaProfile,
  DharmaKarthaTemple,
  SupportedLanguage,
} from '../../../types';
import { RegisterMandirScreen } from './RegisterMandirScreen';
import { QuickEditModal, QuickEditSection } from '../components/QuickEditModal';
import { TempleM2ExtendedModal, M2SectionTab } from '../components/TempleM2ExtendedModal';
import { DharmaKarthaPoojaManagerScreen } from '../../pooja/screens/DharmaKarthaPoojaManagerScreen';
import { DharmaKarthaPaymentManagerScreen } from '../../pooja/screens/DharmaKarthaPaymentManagerScreen';
import { DharmaKarthaOperationsScreen } from '../../pooja/screens/DharmaKarthaOperationsScreen';
import { CommonProfileSections } from '../../profile/components/CommonProfileSections';
import { ProfileScreenHeader, ProfileHeroCard } from '../../profile/components/ProfileHeaderAndHero';
import { AppAlertModal, AppAlertAction } from '../../../components/common/AppAlertModal';

interface Props {
  currentLanguage: SupportedLanguage;
  currentUser?: any;
  onBack?: () => void;
  avatarSource?: any;
  uploadingAvatar?: boolean;
  onOpenAvatarModal?: () => void;
  onAvatarError?: () => void;
  onOpenEditProfile: () => void;
  onOpenSecurityCenter?: () => void;
  onOpenNotifications: () => void;
  onOpenLanguage?: () => void;
  onOpenLegalPolicies?: () => void;
  onOpenTerms: () => void;
  onOpenPrivacyPolicy: () => void;
  onOpenRefundPolicy?: () => void;
  onOpenAbout: () => void;
  onOpenContact?: () => void;
  onLogout: () => void;
  onOpenDeleteAccount?: () => void;
  onSwitchToDevotee?: () => void;
  onSelectTempleDetail?: (temple: any) => void;
}

const DEFAULT_AVATAR = require('../../../../assets/role_selection/role_dharma_kartha.jpg');
const TEMPLE_ICON = require('../../../../assets/deities/saranam_deity_emblem.png');

export const DharmaKarthaDashboardScreen: React.FC<Props> = ({
  currentLanguage,
  currentUser,
  onBack,
  avatarSource,
  uploadingAvatar,
  onOpenAvatarModal,
  onAvatarError,
  onOpenEditProfile,
  onOpenSecurityCenter,
  onOpenNotifications,
  onOpenLanguage,
  onOpenLegalPolicies,
  onOpenTerms,
  onOpenPrivacyPolicy,
  onOpenRefundPolicy,
  onOpenAbout,
  onOpenContact,
  onLogout,
  onOpenDeleteAccount,
  onSwitchToDevotee,
  onSelectTempleDetail,
}) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<DharmaKarthaProfile | null>(null);
  const [stats, setStats] = useState<DharmaKarthaDashboardStats>({
    managedTemples: 0,
    pendingUpdates: 0,
    activeFestivals: 0,
  });
  const [temples, setTemples] = useState<DharmaKarthaTemple[]>([]);
  const [selectedTemple, setSelectedTemple] = useState<DharmaKarthaTemple | null>(null);

  // Active view: 'dashboard' | 'register_mandir' | 'temple_management' | 'pooja_manager' | 'payment_manager' | 'operations_manager'
  const [currentView, setCurrentView] = useState<'dashboard' | 'register_mandir' | 'temple_management' | 'pooja_manager' | 'payment_manager' | 'operations_manager'>('dashboard');

  // Quick edit modal state
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [activeEditSection, setActiveEditSection] = useState<QuickEditSection | null>(null);
  const [m2ModalVisible, setM2ModalVisible] = useState(false);
  const [m2InitialTab, setM2InitialTab] = useState<M2SectionTab>('announcements');
  const [popup, setPopup] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: 'error' | 'success' | 'info' | 'warning';
    actions?: AppAlertAction[];
  }>({ visible: false, title: '', message: '', type: 'warning' });

  const showSelectTemplePopup = (
    title = 'Select Temple',
    message = 'Please add or select a temple first to continue.'
  ) => {
    setPopup({
      visible: true,
      title,
      message,
      type: 'warning',
      actions: [
        { label: 'Cancel', variant: 'secondary' },
        { label: 'Register Mandir', variant: 'primary', onPress: () => setCurrentView('register_mandir') },
      ],
    });
  };

  const userId = currentUser?.id ? Number(currentUser.id) : 1;

  // Dynamic counts calculation from both stats API and loaded temple list
  const dynamicPendingCount = React.useMemo(() => {
    const pendingTemples = (temples || []).filter(
      (t) => t.status === 'PENDING_APPROVAL' || t.status === 'PENDING'
    ).length;
    return Math.max(stats.pendingUpdates || 0, pendingTemples);
  }, [stats.pendingUpdates, temples]);

  const dynamicManagedCount = React.useMemo(() => {
    return Math.max(stats.managedTemples || 0, (temples || []).length);
  }, [stats.managedTemples, temples]);

  // Load all Dharma Kartha dynamic data from DB
  const loadDashboardData = useCallback(async () => {
    try {
      const [statsData, profileData, templesData] = await Promise.all([
        ApiService.getDharmaKarthaStats(userId).catch(() => ({
          managedTemples: 0,
          pendingUpdates: 0,
          activeFestivals: 0,
        })),
        ApiService.getDharmaKarthaProfile(userId).catch(() => null),
        ApiService.getDharmaKarthaTemples(userId).catch(() => []),
      ]);

      setStats(statsData);
      setProfile(profileData);
      setTemples(templesData);
      if (templesData.length > 0 && !selectedTemple) {
        setSelectedTemple(templesData[0]);
      }
    } catch (err) {
      console.warn('Error loading Dharma Kartha data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, selectedTemple]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleOpenQuickEdit = (section: QuickEditSection) => {
    if (temples.length === 0) {
      showSelectTemplePopup(
        'No Mandir Registered',
        'Please register or request management access to a temple before editing details.'
      );
      return;
    }
    setActiveEditSection(section);
    setEditModalVisible(true);
  };

  if (currentView === 'register_mandir') {
    return (
      <RegisterMandirScreen
        userId={userId}
        onBack={() => setCurrentView('dashboard')}
        onSuccess={() => {
          setCurrentView('dashboard');
          loadDashboardData();
        }}
      />
    );
  }

  if (currentView === 'pooja_manager' && selectedTemple) {
    return (
      <DharmaKarthaPoojaManagerScreen
        templeId={Number(selectedTemple.id)}
        templeName={selectedTemple.name}
        onBack={() => setCurrentView('dashboard')}
      />
    );
  }

  if (currentView === 'payment_manager' && selectedTemple) {
    return (
      <DharmaKarthaPaymentManagerScreen
        templeId={Number(selectedTemple.id)}
        templeName={selectedTemple.name}
        onBack={() => setCurrentView('dashboard')}
      />
    );
  }

  if (currentView === 'operations_manager' && selectedTemple) {
    return (
      <DharmaKarthaOperationsScreen
        templeId={Number(selectedTemple.id)}
        templeName={selectedTemple.name}
        onBack={() => setCurrentView('dashboard')}
      />
    );
  }

  if (currentView === 'temple_management') {
    const androidTopInset = Platform.OS === 'android' ? Math.max(StatusBar.currentHeight || 0, 36) : 0;
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.tmHeader, { paddingTop: androidTopInset + 12 }]}>
          <TouchableOpacity onPress={() => setCurrentView('dashboard')} style={styles.tmBackBtn}>
            <Text style={styles.tmBackText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.tmHeaderTitle}>Temple Management</Text>
        </View>

        <ScrollView contentContainerStyle={styles.tmBody} showsVerticalScrollIndicator={false}>
          <View style={styles.quickCardsList}>
            {/* 1. About / History */}
            <View style={styles.quickCard}>
              <View style={styles.quickCardIconBox}>
                <Text style={styles.quickCardIcon}>🏛</Text>
              </View>
              <View style={styles.quickCardTextBox}>
                <Text style={styles.quickCardTitle}>About / History</Text>
                <Text style={styles.quickCardDesc}>
                  Update temple name, history, deities, description and other details.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => handleOpenQuickEdit('about')}
              >
                <Text style={styles.editBtnIcon}>✎</Text>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* 2. Speciality */}
            <View style={styles.quickCard}>
              <View style={styles.quickCardIconBox}>
                <Text style={styles.quickCardIcon}>✨</Text>
              </View>
              <View style={styles.quickCardTextBox}>
                <Text style={styles.quickCardTitle}>Speciality</Text>
                <Text style={styles.quickCardDesc}>
                  Add or update temple specialities and significance.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => handleOpenQuickEdit('speciality')}
              >
                <Text style={styles.editBtnIcon}>✎</Text>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* 3. Time & Aarti */}
            <View style={styles.quickCard}>
              <View style={styles.quickCardIconBox}>
                <Text style={styles.quickCardIcon}>⏱</Text>
              </View>
              <View style={styles.quickCardTextBox}>
                <Text style={styles.quickCardTitle}>Time & Aarti</Text>
                <Text style={styles.quickCardDesc}>
                  Manage daily darshan, pooja and seva timings.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => handleOpenQuickEdit('timings')}
              >
                <Text style={styles.editBtnIcon}>✎</Text>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* 4. Media */}
            <View style={styles.quickCard}>
              <View style={styles.quickCardIconBox}>
                <Text style={styles.quickCardIcon}>🖼</Text>
              </View>
              <View style={styles.quickCardTextBox}>
                <Text style={styles.quickCardTitle}>Media</Text>
                <Text style={styles.quickCardDesc}>
                  Upload and manage sanctum photos, gallery images and hero banner.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => handleOpenQuickEdit('media')}
              >
                <Text style={styles.editBtnIcon}>✎</Text>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* 5. Festivals */}
            <View style={styles.quickCard}>
              <View style={styles.quickCardIconBox}>
                <Text style={styles.quickCardIcon}>📅</Text>
              </View>
              <View style={styles.quickCardTextBox}>
                <Text style={styles.quickCardTitle}>Festivals</Text>
                <Text style={styles.quickCardDesc}>
                  Manage upcoming festivals, special occasions and event details.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => handleOpenQuickEdit('festivals')}
              >
                <Text style={styles.editBtnIcon}>✎</Text>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* 6. Contact */}
            <View style={styles.quickCard}>
              <View style={styles.quickCardIconBox}>
                <Text style={styles.quickCardIcon}>📞</Text>
              </View>
              <View style={styles.quickCardTextBox}>
                <Text style={styles.quickCardTitle}>Contact</Text>
                <Text style={styles.quickCardDesc}>
                  Manage contact numbers, email and temple office details.
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.editBtn, styles.editBtnActiveForest]}
                onPress={() => handleOpenQuickEdit('contact')}
              >
                <Text style={[styles.editBtnIcon, { color: '#FFFDF8' }]}>✎</Text>
                <Text style={[styles.editBtnText, { color: '#FFFDF8' }]}>Edit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <QuickEditModal
          visible={editModalVisible}
          section={activeEditSection}
          temple={selectedTemple}
          temples={temples}
          userId={userId}
          onClose={() => setEditModalVisible(false)}
          onUpdated={() => {
            loadDashboardData();
          }}
        />
        <AppAlertModal
          visible={popup.visible}
          title={popup.title}
          message={popup.message}
          type={popup.type}
          actions={popup.actions}
          onClose={() => setPopup((p) => ({ ...p, visible: false }))}
        />
      </SafeAreaView>
    );
  }

  const rawName = profile?.fullName || currentUser?.fullName || currentUser?.name;
  const displayName = (rawName && !rawName.startsWith('Devotee #')) ? rawName : (currentUser?.phone || currentUser?.phoneNumber || 'Dharma Kartha');
  const displayLocation = profile?.city || currentUser?.city
    ? `${profile?.city || currentUser?.city}, India • Lord Ayyappa`
    : 'Dharma Kartha Trustee • Lord Ayyappa';
  const dkAvatarUri = resolveProfileImageUrl(
    profile?.profileImageUrl || profile?.avatarUrl || currentUser?.profileImageUrl || currentUser?.avatarUrl
  );
  const resolvedAvatarSource = avatarSource !== undefined ? avatarSource : (dkAvatarUri ? { uri: dkAvatarUri } : null);
  const dkContact =
    currentUser?.email ||
    currentUser?.phoneNumber ||
    currentUser?.phone ||
    displayLocation;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFF8EB' }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0C251E" translucent={false} />
      <ProfileScreenHeader title="My Profile" onBack={onBack} />

      <ScrollView
        style={[styles.container, { backgroundColor: '#FFF8EB' }]}
        contentContainerStyle={[styles.contentContainer, { paddingTop: 18, paddingHorizontal: 16 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#DFA62E']} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Shared Hero Identity Card matching Customer My Profile */}
        <ProfileHeroCard
          avatarSource={resolvedAvatarSource}
          uploadingAvatar={uploadingAvatar}
          onPressAvatar={onOpenAvatarModal}
          onAvatarError={onAvatarError}
          rolePillText="✦ DHARMA KARTHA ✦"
          displayName={displayName}
          displayContact={dkContact}
          accountStatusLabel={currentUser?.dharmaKarthaStatus === 'APPROVED' ? 'Verified' : (currentUser?.dharmaKarthaStatus || 'Verified')}
          languageCode={String(currentLanguage || 'en').toUpperCase()}
          blessingText="Swami Saranam"
        />

        {/* Approval Status Gate Banner */}
        {currentUser?.dharmaKarthaStatus && currentUser.dharmaKarthaStatus !== 'APPROVED' && (
          <View style={{
            marginHorizontal: 16,
            marginBottom: 12,
            padding: 12,
            borderRadius: 12,
            backgroundColor: currentUser.dharmaKarthaStatus === 'REJECTED' || currentUser.dharmaKarthaStatus === 'SUSPENDED' ? '#FDECEC' : '#FFF8E1',
            borderWidth: 1,
            borderColor: currentUser.dharmaKarthaStatus === 'REJECTED' || currentUser.dharmaKarthaStatus === 'SUSPENDED' ? '#F5C2C7' : '#F3D27A',
          }}>
            <Text style={{ fontWeight: '700', fontSize: 13, color: '#1A2E25', marginBottom: 4 }}>
              Dharma Kartha Verification: {currentUser.dharmaKarthaStatus}
            </Text>
            <Text style={{ fontSize: 12, color: '#4A5D54' }}>
              {currentUser.dharmaKarthaStatus === 'REJECTED' || currentUser.dharmaKarthaStatus === 'SUSPENDED'
                ? 'Your Dharma Kartha access is restricted. Please contact Super Admin support.'
                : 'Your temple founder profile is awaiting Super Admin approval. You can prepare drafts, and approved temples will publish after verification.'}
            </Text>
          </View>
        )}

        {/* 🪷 Manage Your Temples Banner */}
        <View style={styles.sectionHeaderBanner}>
          <Text style={styles.bannerEmoji}>🪷</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Manage Your Temples</Text>
            <Text style={styles.bannerSubtitle}>Update your temple information, timings, festivals and other details dynamically.</Text>
          </View>
        </View>

        {/* 3 Metric Stat Cards */}
        <View style={styles.statsRow}>
          {/* Card 1: Managed Temples */}
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: '#F1F7F4' }]}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path d="M12 2 L14 6 H10 Z" fill="#2E7561" />
                <Path d="M8 6 H16 L18 10 H6 Z" fill="#2E7561" />
                <Path d="M5 10 H19 L21 14 H3 Z" fill="#2E7561" />
                <Path d="M4 14 H20 V21 H4 Z" stroke="#2E7561" strokeWidth={1.5} />
              </Svg>
            </View>
            <Text style={styles.statLabel} numberOfLines={2}>Managed Temples</Text>
            <Text style={styles.statValue}>{dynamicManagedCount}</Text>
          </View>

          {/* Card 2: Pending Updates */}
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: '#FFF8E7' }]}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Circle cx="12" cy="12" r="9" stroke="#DFA62E" strokeWidth={2} />
                <Path d="M12 7 V12 L15 14" stroke="#DFA62E" strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </View>
            <Text style={styles.statLabel} numberOfLines={2}>Pending Updates</Text>
            <Text style={styles.statValue}>{dynamicPendingCount}</Text>
          </View>

          {/* Card 3: Active Festivals */}
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: '#F0F9F5' }]}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Rect x="3" y="4" width="18" height="17" rx="3" stroke="#2E7561" strokeWidth={2} />
                <Path d="M8 2 V6M16 2 V6M3 9 H21" stroke="#2E7561" strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </View>
            <Text style={styles.statLabel} numberOfLines={2}>Active Festivals</Text>
            <Text style={styles.statValue}>{stats.activeFestivals}</Text>
          </View>
        </View>

        {/* Managed Temples Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitleText}>Managed Temples</Text>
            <TouchableOpacity
              style={styles.addTempleBtn}
              onPress={() => setCurrentView('register_mandir')}
            >
              <Text style={styles.addTempleBtnText}>+ Add New Temple</Text>
            </TouchableOpacity>
          </View>

          {/* If temples exist, display list cards */}
          {temples.length > 0 ? (
            <View style={styles.templesList}>
              {temples.map((temple) => {
                const isSelected = selectedTemple?.id === temple.id;
                return (
                  <TouchableOpacity
                    key={temple.id}
                    style={[styles.templeCard, isSelected && styles.templeCardSelected]}
                    activeOpacity={0.88}
                    onPress={() => setSelectedTemple(temple)}
                  >
                    <View style={styles.templeCardTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.templeCardName} numberOfLines={1}>
                          {temple.name}
                        </Text>
                        <Text style={styles.templeCardDeity}>
                          {temple.primaryDeity} • {temple.city}, {temple.state}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          temple.status === 'PUBLISHED'
                            ? styles.statusPublished
                            : temple.status === 'REJECTED'
                            ? styles.statusRejected
                            : styles.statusPending,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            temple.status === 'PUBLISHED'
                              ? styles.statusPublishedText
                              : temple.status === 'REJECTED'
                              ? styles.statusRejectedText
                              : styles.statusPendingText,
                          ]}
                        >
                          {temple.status === 'PENDING_APPROVAL' ? 'PENDING APPROVAL' : temple.status}
                        </Text>
                      </View>
                    </View>

                    {temple.shortDescription ? (
                      <Text style={styles.templeCardSummary} numberOfLines={2}>
                        {temple.shortDescription}
                      </Text>
                    ) : null}

                    <View style={styles.templeCardActions}>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        onPress={() => {
                          setSelectedTemple(temple);
                          handleOpenQuickEdit('about');
                        }}
                      >
                        <Text style={styles.cardActionBtnText}>Edit Info</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        onPress={() => {
                          setSelectedTemple(temple);
                          handleOpenQuickEdit('timings');
                        }}
                      >
                        <Text style={styles.cardActionBtnText}>Timings</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        onPress={() => {
                          setSelectedTemple(temple);
                          handleOpenQuickEdit('festivals');
                        }}
                      >
                        <Text style={styles.cardActionBtnText}>Festivals</Text>
                      </TouchableOpacity>
                      {onSelectTempleDetail && (
                        <TouchableOpacity
                          style={[styles.cardActionBtn, styles.cardActionBtnPrimary]}
                          onPress={() => onSelectTempleDetail(temple)}
                        >
                          <Text style={styles.cardActionBtnPrimaryText}>View</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                      {(
                        [
                          ['announcements', 'Notices'],
                          ['faqs', 'FAQs'],
                          ['facilities', 'Facilities'],
                          ['staff', 'Staff'],
                        ] as Array<[M2SectionTab, string]>
                      ).map(([tabKey, label]) => (
                        <TouchableOpacity
                          key={tabKey}
                          style={styles.cardActionBtn}
                          onPress={() => {
                            setSelectedTemple(temple);
                            setM2InitialTab(tabKey);
                            setM2ModalVisible(true);
                          }}
                        >
                          <Text style={styles.cardActionBtnText}>{label}</Text>
                        </TouchableOpacity>
                      ))}
                      <TouchableOpacity
                        style={[styles.cardActionBtn, styles.cardActionBtnDanger]}
                        onPress={() => {
                          setPopup({
                            visible: true,
                            title: 'Delete Temple',
                            message: `Are you sure you want to delete "${temple.name}"? This action cannot be undone.`,
                            type: 'warning',
                            actions: [
                              { label: 'Cancel', variant: 'secondary' },
                              {
                                label: 'Delete',
                                variant: 'danger',
                                onPress: async () => {
                                  const res = await ApiService.deleteDharmaKarthaTemple(
                                    userId,
                                    Number(temple.id)
                                  );
                                  if (res?.success === false) {
                                    setPopup({
                                      visible: true,
                                      title: 'Delete Failed',
                                      message: res?.message || 'Could not delete temple. Please try again.',
                                      type: 'error',
                                    });
                                    return;
                                  }
                                  setTemples((prev) => prev.filter((t) => t.id !== temple.id));
                                  if (selectedTemple?.id === temple.id) {
                                    setSelectedTemple(null);
                                  }
                                  loadDashboardData();
                                  setPopup({
                                    visible: true,
                                    title: 'Temple Deleted',
                                    message: `"${temple.name}" has been deleted successfully.`,
                                    type: 'success',
                                  });
                                },
                              },
                            ],
                          });
                        }}
                      >
                        <Text style={styles.cardActionBtnDangerText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}
        </View>

        {/* Temple Management Entry replacing Quick Management */}
        <Text style={styles.sectionGroupHeader}>TEMPLE MANAGEMENT</Text>
        <View style={styles.groupedMenuCard}>
          <TouchableOpacity
            style={styles.groupedMenuRow}
            activeOpacity={0.75}
            onPress={() => setCurrentView('temple_management')}
          >
            <View style={[styles.menuIconBadge, { backgroundColor: '#FFF5DE', borderColor: '#EBD399' }]}>
              <Text style={styles.menuBadgeEmoji}>🏛</Text>
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Temple Management</Text>
              <Text style={styles.menuSubtitle}>About, Speciality, Timings, Media, Festivals &amp; Contact</Text>
            </View>
            <Text style={styles.menuChevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Sidebar Menu Navigation Items matching Web Image 1 */}
        {/* SHARED COMMON PROFILE SECTIONS (Same single component as Customer, with Dharma Kartha sections) */}
        <CommonProfileSections
          accountSectionTitle="ACCOUNT & TEMPLE MANAGEMENT"
          isGuest={false}
          onOpenEditProfile={onOpenEditProfile}
          onOpenSecurityCenter={() => onOpenSecurityCenter?.()}
          onOpenNotifications={onOpenNotifications}
          onOpenLanguage={() => onOpenLanguage?.()}
          onOpenLegalPolicies={() => (onOpenLegalPolicies ? onOpenLegalPolicies() : onOpenTerms())}
          onOpenAbout={onOpenAbout}
          onOpenContact={() => onOpenContact?.()}
          onOpenLogout={onLogout}
          onOpenDeleteAccount={() => onOpenDeleteAccount?.()}
          extraAccountItems={
            <>
              <View style={styles.groupedDivider} />

              <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={() => setCurrentView('register_mandir')}>
                <View style={[styles.menuIconBadge, { backgroundColor: '#FFF5DE', borderColor: '#EBD399' }]}>
                  <Text style={styles.menuBadgeEmoji}>🛕</Text>
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuTitle}>Add / Manage Mandir</Text>
                  <Text style={styles.menuSubtitle}>Register or update your temple</Text>
                </View>
                <Text style={styles.menuChevron}>›</Text>
              </TouchableOpacity>

              <View style={styles.groupedDivider} />

              <TouchableOpacity
                style={styles.groupedMenuRow}
                activeOpacity={0.75}
                onPress={() => {
                  if (!selectedTemple) {
                    showSelectTemplePopup();
                    return;
                  }
                  setCurrentView('pooja_manager');
                }}
              >
                <View style={[styles.menuIconBadge, { backgroundColor: '#FFF5DE', borderColor: '#EBD399' }]}>
                  <Text style={styles.menuBadgeEmoji}>🪔</Text>
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuTitle}>Pooja Services &amp; Bookings</Text>
                  <Text style={styles.menuSubtitle}>Configure poojas, slots &amp; bookings</Text>
                </View>
                <Text style={styles.menuChevron}>›</Text>
              </TouchableOpacity>

              <View style={styles.groupedDivider} />

              <TouchableOpacity
                style={styles.groupedMenuRow}
                activeOpacity={0.75}
                onPress={() => {
                  if (!selectedTemple) {
                    showSelectTemplePopup();
                    return;
                  }
                  setCurrentView('payment_manager');
                }}
              >
                <View style={[styles.menuIconBadge, { backgroundColor: '#EAF4EF', borderColor: '#C5DFD2' }]}>
                  <Text style={styles.menuBadgeEmoji}>🏦</Text>
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuTitle}>Temple Payments &amp; Reconciliation</Text>
                  <Text style={styles.menuSubtitle}>Track payouts &amp; settlements</Text>
                </View>
                <Text style={styles.menuChevron}>›</Text>
              </TouchableOpacity>

              <View style={styles.groupedDivider} />

              <TouchableOpacity
                style={styles.groupedMenuRow}
                activeOpacity={0.75}
                onPress={() => {
                  if (!selectedTemple) {
                    showSelectTemplePopup();
                    return;
                  }
                  setCurrentView('operations_manager');
                }}
              >
                <View style={[styles.menuIconBadge, { backgroundColor: '#FFF5DE', borderColor: '#EBD399' }]}>
                  <Text style={styles.menuBadgeEmoji}>📦</Text>
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuTitle}>Products, Inventory, QR &amp; Reports</Text>
                  <Text style={styles.menuSubtitle}>Prasadam, events &amp; passes</Text>
                </View>
                <Text style={styles.menuChevron}>›</Text>
              </TouchableOpacity>
            </>
          }
        />
      </ScrollView>

      {/* Quick Edit Modal */}
      <QuickEditModal
        visible={editModalVisible}
        section={activeEditSection}
        temple={selectedTemple}
        temples={temples}
        userId={userId}
        onClose={() => setEditModalVisible(false)}
        onUpdated={() => {
          loadDashboardData();
        }}
      />

      {selectedTemple && (
        <TempleM2ExtendedModal
          visible={m2ModalVisible}
          templeId={Number(selectedTemple.id)}
          templeName={selectedTemple.name}
          initialTab={m2InitialTab}
          onClose={() => setM2ModalVisible(false)}
        />
      )}
      <AppAlertModal
        visible={popup.visible}
        title={popup.title}
        message={popup.message}
        type={popup.type}
        actions={popup.actions}
        onClose={() => setPopup((p) => ({ ...p, visible: false }))}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F6F0',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  profileHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EAE4D5',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1.5 }, shadowOpacity: 0.04, shadowRadius: 4 },
      android: { elevation: 1.5 },
    }),
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 6,
  },
  avatarImg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: '#DFA62E',
  },
  avatarGlow: {
    position: 'absolute',
    top: -2.5,
    left: -2.5,
    right: -2.5,
    bottom: -2.5,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(223, 166, 46, 0.4)',
  },
  roleBadgeContainer: {
    marginBottom: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 2.5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DFA62E',
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B37812',
    letterSpacing: 0.5,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0C251E',
    marginBottom: 2,
  },
  profileLocation: {
    fontSize: 12,
    color: '#65776F',
    fontWeight: '700',
  },
  switchRoleBtn: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#F3EFE6',
    borderRadius: 10,
  },
  switchRoleBtnText: {
    fontSize: 12,
    color: '#0C251E',
    fontWeight: '700',
  },
  sectionHeaderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  bannerEmoji: {
    fontSize: 20,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0C251E',
  },
  bannerSubtitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#65776F',
    lineHeight: 21,
    marginTop: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: '#EAE4D5',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2 },
      android: { elevation: 1 },
    }),
  },
  statIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#55665D',
    textAlign: 'center',
    fontWeight: '700',
    lineHeight: 17,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0C251E',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0C251E',
  },
  addTempleBtn: {
    backgroundColor: '#0C251E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  addTempleBtnText: {
    color: '#FFFDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  templesList: {
    gap: 12,
  },
  templeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.2,
    borderColor: '#EAE4D5',
  },
  templeCardSelected: {
    borderColor: '#DFA62E',
    backgroundColor: '#FFFDF8',
  },
  templeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  templeCardName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0C251E',
  },
  templeCardDeity: {
    fontSize: 12,
    color: '#65776F',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPublished: {
    backgroundColor: '#E7F5EE',
  },
  statusPublishedText: {
    color: '#1F6B4E',
    fontSize: 12,
    fontWeight: '700',
  },
  statusPending: {
    backgroundColor: '#FFF4DE',
    borderColor: '#FEE5B5',
    borderWidth: 1,
  },
  statusPendingText: {
    color: '#B57D18',
    fontSize: 12,
    fontWeight: '700',
  },
  statusRejected: {
    backgroundColor: '#FDE8E8',
    borderColor: '#F8B4B4',
    borderWidth: 1,
  },
  statusRejectedText: {
    color: '#9B1C1C',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  templeCardSummary: {
    fontSize: 16,
    color: '#4B5C54',
    lineHeight: 23,
    marginBottom: 10,
  },
  templeCardActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE1',
    paddingTop: 8,
  },
  cardActionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F3EFE6',
  },
  cardActionBtnText: {
    fontSize: 12,
    color: '#0C251E',
    fontWeight: '700',
  },
  cardActionBtnPrimary: {
    backgroundColor: '#0C251E',
    marginLeft: 'auto',
  },
  cardActionBtnPrimaryText: {
    color: '#FFFDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  cardActionBtnDanger: {
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: '#F5C2C2',
    marginLeft: 'auto',
  },
  cardActionBtnDangerText: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAE4D5',
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FAF7F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#E8DEC9',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0C251E',
    marginBottom: 4,
  },
  emptyDesc: {
    fontSize: 15,
    fontWeight: '700',
    color: '#65776F',
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 8,
    marginBottom: 10,
  },
  registerCtaBtn: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  registerCtaBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  registerCtaBtnIcon: {
    fontSize: 14,
    color: '#0C251E',
    fontWeight: 'bold',
  },
  registerCtaBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0C251E',
  },
  quickMgmtHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  sparkleIcon: {
    fontSize: 16,
  },
  quickCardsList: {
    gap: 10,
  },
  quickCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAE4D5',
  },
  quickCardIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FAF7F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  quickCardIcon: {
    fontSize: 18,
  },
  quickCardTextBox: {
    flex: 1,
    marginRight: 8,
  },
  quickCardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0C251E',
  },
  quickCardDesc: {
    fontSize: 15,
    fontWeight: '700',
    color: '#65776F',
    lineHeight: 21,
    marginTop: 2,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D4C9B4',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
    backgroundColor: '#FFFDF9',
  },
  editBtnActiveForest: {
    backgroundColor: '#0C251E',
    borderColor: '#0C251E',
  },
  editBtnIcon: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0C251E',
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0C251E',
  },
  tmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#112620',
    gap: 12,
  },
  tmBackBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: '#1E3C33',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tmBackText: { color: '#F5E4B8', fontWeight: '700', fontSize: 13 },
  tmHeaderTitle: { flex: 1, color: '#FFFDF7', fontSize: 16.5, fontWeight: '700' },
  tmBody: { padding: 14, paddingBottom: 32 },
  sectionGroupHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#5C746B',
    letterSpacing: 0.9,
    marginBottom: 8,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  groupedMenuCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: '#E6D2A6',
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  groupedMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  groupedDivider: {
    height: 1,
    backgroundColor: '#F2E7CE',
    marginLeft: 64,
  },
  menuIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuBadgeEmoji: {
    fontSize: 16,
  },
  menuTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  menuTitle: {
    fontSize: 15.5,
    lineHeight: 20,
    fontWeight: '700',
    color: '#0C251E',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#345147',
    lineHeight: 17,
  },
  menuChevron: {
    fontSize: 20,
    fontWeight: '700',
    color: '#7A8D83',
  },
});
