import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export interface CommonProfileSectionsProps {
  accountSectionTitle?: string;
  extraAccountItems?: React.ReactNode;
  isGuest?: boolean;

  onOpenEditProfile: () => void;
  onOpenSecurityCenter: () => void;
  onOpenNotifications: () => void;
  onOpenLanguage: () => void;
  onOpenLegalPolicies: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onOpenLogout: () => void;
  onOpenDeleteAccount: () => void;

  labels?: {
    editProfile?: string;
    editProfileSubtitle?: string;
    securityCenter?: string;
    securityCenterSubtitle?: string;
    notifications?: string;
    notificationsSubtitle?: string;
    appLanguage?: string;
    appLanguageSubtitle?: string;
    governanceHeader?: string;
    legalPolicies?: string;
    legalPoliciesSubtitle?: string;
    about?: string;
    aboutSubtitle?: string;
    contactSupport?: string;
    contactSupportSubtitle?: string;
    sessionHeader?: string;
    logout?: string;
    deleteAccount?: string;
    deleteAccountSubtitle?: string;
  };
}

const PencilBadgeIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"
      stroke="#0C251E"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MenuNotificationsIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 8 A6 6 0 0 0 6 8 C6 15 3 17 3 17 L21 17 C21 17 18 15 18 8 Z"
      fill="#173D32"
    />
    <Path
      d="M10.3 21 A2 2 0 0 0 13.7 21"
      stroke="#DFA62E"
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Circle cx="12" cy="4" r="1.5" fill="#F3D38E" />
  </Svg>
);

const MenuPreferencesIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="3.5" fill="#FFFDF8" stroke="#173D32" strokeWidth={2.3} />
    <Path
      d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"
      stroke="#173D32"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MenuLegalIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Rect x="4" y="3" width="16" height="18" rx="3" fill="#173D32" />
    <Path
      d="M8 8 H16 M8 12 H16 M8 16 H13"
      stroke="#F3D38E"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
    <Circle cx="16" cy="16" r="2" fill="#DFA62E" />
  </Svg>
);

const MenuAboutIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" fill="#173D32" />
    <Path
      d="M12 16 V11 M12 8 H12.01"
      stroke="#FFFDF8"
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </Svg>
);

const MenuLogoutIcon = ({ size = 22, color = '#9E1B1B' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M16 17l5-5-5-5"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M21 12H9"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MenuDeleteAccountIcon = ({ size = 22, color = '#B71C1C' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 6H21" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Path
      d="M8 6V4C8 3.44772 8.44772 3 9 3H15C15.5523 3 16 3.44772 16 4V6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Path
      d="M19 6L18.1 19.1C18.04 19.99 17.3 20.68 16.41 20.68H7.59C6.7 20.68 5.96 19.99 5.9 19.1L5 6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Path d="M10 11V16" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Path d="M14 11V16" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

const ChevronRightIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 6L15 12L9 18"
      stroke="#5C746B"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CommonProfileSections: React.FC<CommonProfileSectionsProps> = ({
  accountSectionTitle = 'ACCOUNT & DEVOTIONAL',
  extraAccountItems,
  isGuest = false,
  onOpenEditProfile,
  onOpenSecurityCenter,
  onOpenNotifications,
  onOpenLanguage,
  onOpenLegalPolicies,
  onOpenAbout,
  onOpenContact,
  onOpenLogout,
  onOpenDeleteAccount,
  labels,
}) => {
  return (
    <View>
      <Text style={styles.sectionGroupHeader}>{accountSectionTitle}</Text>
      <View style={styles.groupedMenuCard}>
        {/* 1. Edit Profile */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenEditProfile}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#EAF4EF', borderColor: '#C5DFD2' }]}>
            <PencilBadgeIcon />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.editProfile || 'Edit Profile'}</Text>
            <Text style={styles.menuSubtitle}>{labels?.editProfileSubtitle || 'Manage sacred personal details'}</Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>

        <View style={styles.groupedDivider} />

        {/* 2. Security Center */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenSecurityCenter}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#EAF4EF', borderColor: '#C5DFD2' }]}>
            <Text style={{ fontSize: 16 }}>🔒</Text>
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.securityCenter || 'Security Center'}</Text>
            <Text style={styles.menuSubtitle}>
              {labels?.securityCenterSubtitle || 'Manage email, mobile number & password'}
            </Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>

        {/* Role-specific account items (Customer or Dharma Kartha) */}
        {extraAccountItems}

        <View style={styles.groupedDivider} />

        {/* 3. Notifications */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenNotifications}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#EAF4EF', borderColor: '#C5DFD2' }]}>
            <MenuNotificationsIcon />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.notifications || 'Notifications'}</Text>
            <Text style={styles.menuSubtitle}>
              {labels?.notificationsSubtitle || 'Manage alerts & reminders'}
            </Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>

        <View style={styles.groupedDivider} />

        {/* 4. App Language */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenLanguage}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#FFF5DE', borderColor: '#EBD399' }]}>
            <MenuPreferencesIcon />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.appLanguage || 'App Language'}</Text>
            <Text style={styles.menuSubtitle}>
              {labels?.appLanguageSubtitle || 'Change devotional content language'}
            </Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>
      </View>

      {/* GOVERNANCE & APPLICATION */}
      <Text style={styles.sectionGroupHeader}>{labels?.governanceHeader || 'GOVERNANCE & APPLICATION'}</Text>
      <View style={styles.groupedMenuCard}>
        {/* Legal & Policies */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenLegalPolicies}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#EAF4EF', borderColor: '#C5DFD2' }]}>
            <MenuLegalIcon />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.legalPolicies || 'Legal & Policies'}</Text>
            <Text style={styles.menuSubtitle}>{labels?.legalPoliciesSubtitle || 'Terms, Privacy & More'}</Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>

        <View style={styles.groupedDivider} />

        {/* About */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenAbout}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#FFF5DE', borderColor: '#EBD399' }]}>
            <MenuAboutIcon />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.about || 'About'}</Text>
            <Text style={styles.menuSubtitle}>{labels?.aboutSubtitle || '1.0.0'}</Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>

        <View style={styles.groupedDivider} />

        {/* Contact & Support */}
        <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenContact}>
          <View style={[styles.menuIconBadge, { backgroundColor: '#EAF4EF', borderColor: '#C5DFD2' }]}>
            <Text style={{ fontSize: 16 }}>🎧</Text>
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>{labels?.contactSupport || 'Contact & Support'}</Text>
            <Text style={styles.menuSubtitle}>
              {labels?.contactSupportSubtitle || 'Helpdesk, feedback & temple support'}
            </Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRightIcon />
          </View>
        </TouchableOpacity>
      </View>

      {/* SESSION & ACCOUNT */}
      {!isGuest && (
        <>
          <Text style={styles.sectionGroupHeader}>{labels?.sessionHeader || 'SESSION & ACCOUNT'}</Text>
          <View style={[styles.groupedMenuCard, { borderColor: '#EBC8C8' }]}>
            {/* Logout */}
            <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenLogout}>
              <View style={[styles.menuIconBadge, { backgroundColor: '#FFF0F0', borderColor: '#F2C4C4' }]}>
                <MenuLogoutIcon />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={[styles.menuTitle, { color: '#9E1B1B' }]}>{labels?.logout || 'Logout'}</Text>
              </View>
              <View style={styles.chevronContainer}>
                <ChevronRightIcon />
              </View>
            </TouchableOpacity>

            <View style={styles.groupedDivider} />

            {/* Delete Account */}
            <TouchableOpacity style={styles.groupedMenuRow} activeOpacity={0.75} onPress={onOpenDeleteAccount}>
              <View style={[styles.menuIconBadge, { backgroundColor: '#FFF0F0', borderColor: '#F2C4C4' }]}>
                <MenuDeleteAccountIcon />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={[styles.menuTitle, { color: '#B71C1C' }]}>
                  {labels?.deleteAccount || 'Delete Account'}
                </Text>
                <Text style={styles.menuSubtitle}>
                  {labels?.deleteAccountSubtitle || 'Request account & data removal'}
                </Text>
              </View>
              <View style={styles.chevronContainer}>
                <ChevronRightIcon />
              </View>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
  chevronContainer: {
    paddingLeft: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
