import React from 'react';
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';

const HeaderCornerFiligree = ({ flipped = false }: { flipped?: boolean }) => (
  <Svg
    width={48}
    height={48}
    viewBox="0 0 48 48"
    fill="none"
    style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}
  >
    <Path
      d="M4 44 C4 22, 14 10, 38 6 M10 44 C10 28, 18 18, 36 14 M4 32 C12 24, 20 18, 28 8"
      stroke="#DFA62E"
      strokeWidth={1.3}
      strokeOpacity={0.35}
      strokeLinecap="round"
    />
    <Circle cx="12" cy="12" r="2" fill="#F5CF78" fillOpacity={0.45} />
    <Circle cx="22" cy="8" r="1.4" fill="#DFA62E" fillOpacity={0.4} />
  </Svg>
);

const BackArrowIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19l-7-7 7-7"
      stroke="#FFFDF8"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CameraBadgeIcon = () => (
  <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
    <Path
      d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
      fill="#FFFDF8"
    />
    <Circle cx="12" cy="13" r="4" fill="#8B1D24" />
  </Svg>
);

const PencilIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"
      stroke="#0C251E"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export interface ProfileScreenHeaderProps {
  title?: string;
  onBack?: () => void;
}

export const ProfileScreenHeader: React.FC<ProfileScreenHeaderProps> = ({
  title = 'My Profile',
  onBack,
}) => {
  return (
    <LinearGradient
      colors={['#0C251E', '#173D32', '#215344']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.headerContainer}
    >
      <View style={styles.headerOrnamentLeft}>
        <HeaderCornerFiligree />
      </View>
      <View style={styles.headerOrnamentRight}>
        <HeaderCornerFiligree flipped />
      </View>

      <View style={styles.headerContentRow}>
        {onBack ? (
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={onBack}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <BackArrowIcon />
          </TouchableOpacity>
        ) : (
          <View style={styles.headerIconBtnSpacer} />
        )}

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>

        <View style={styles.headerIconBtnSpacer} />
      </View>

      <LinearGradient
        colors={['transparent', '#F5CF78', '#DFA62E', '#F5CF78', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.goldSeparator}
      />
    </LinearGradient>
  );
};

export const UserAvatarThumbnail: React.FC<{ style?: any }> = ({ style }) => (
  <LinearGradient
    colors={['#134033', '#0B261E']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[styles.avatarImage, { justifyContent: 'center', alignItems: 'center' }, style]}
  >
    <Svg width={36} height={36} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.2" r="3.8" fill="#F5CF78" fillOpacity={0.92} />
      <Path
        d="M4.8 19.6C4.8 15.8 7.9 13.4 12 13.4C16.1 13.4 19.2 15.8 19.2 19.6"
        stroke="#F5CF78"
        strokeWidth={2.1}
        strokeLinecap="round"
        fill="#DFA62E"
        fillOpacity={0.22}
      />
    </Svg>
  </LinearGradient>
);

export interface ProfileHeroCardProps {
  avatarSource?: ImageSourcePropType | null;
  uploadingAvatar?: boolean;
  onPressAvatar?: () => void;
  onAvatarError?: () => void;
  rolePillText: string;
  displayName: string;
  displayContact: string;
  isGuest?: boolean;
  guestCtaLabel?: string;
  onPressGuestCta?: () => void;
  accountStatusLabel?: string;
  languageCode?: string;
  blessingText?: string;
}

export const ProfileHeroCard: React.FC<ProfileHeroCardProps> = ({
  avatarSource,
  uploadingAvatar = false,
  onPressAvatar,
  onAvatarError,
  rolePillText,
  displayName,
  displayContact,
  isGuest = false,
  guestCtaLabel = 'Login / Register',
  onPressGuestCta,
  accountStatusLabel,
  languageCode = 'EN',
  blessingText = 'Swami Saranam',
}) => {
  return (
    <LinearGradient
      colors={['#0F352A', '#184A3C', '#0C2820']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.heroIdentityCard}
    >
      <View style={styles.heroTopRow}>
        <TouchableOpacity
          style={styles.avatarContainer}
          activeOpacity={onPressAvatar ? 0.85 : 1}
          onPress={onPressAvatar}
          disabled={!onPressAvatar || uploadingAvatar}
        >
          <View style={styles.avatarBorder}>
            {uploadingAvatar ? (
              <View
                style={[
                  styles.avatarImage,
                  { justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF7E6' },
                ]}
              >
                <ActivityIndicator size="small" color="#DFA62E" />
              </View>
            ) : avatarSource ? (
              <Image
                source={avatarSource}
                style={styles.avatarImage}
                resizeMode="cover"
                onError={onAvatarError}
              />
            ) : (
              <UserAvatarThumbnail />
            )}
          </View>
          {onPressAvatar && (
            <View style={styles.avatarCameraBadge}>
              <CameraBadgeIcon />
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.profileInfoContainer}>
          <View style={styles.heroRolePill}>
            <Text style={styles.heroRolePillText}>{rolePillText}</Text>
          </View>
          <Text style={styles.heroDevoteeName} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.heroDevoteeContact} numberOfLines={1}>
            {displayContact}
          </Text>

          {isGuest && onPressGuestCta && (
            <TouchableOpacity
              style={styles.editProfileBtn}
              activeOpacity={0.8}
              onPress={onPressGuestCta}
            >
              <PencilIcon />
              <Text style={styles.editProfileBtnText}>{guestCtaLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.heroStatsStrip}>
        <View style={styles.heroStatItem}>
          <Text style={styles.heroStatLabel}>ACCOUNT</Text>
          <Text style={styles.heroStatValue}>
            {accountStatusLabel || (isGuest ? 'Guest' : 'Verified')}
          </Text>
        </View>
        <View style={styles.heroStatDivider} />
        <View style={styles.heroStatItem}>
          <Text style={styles.heroStatLabel}>LANGUAGE</Text>
          <Text style={styles.heroStatValue}>{String(languageCode || 'EN').toUpperCase()}</Text>
        </View>
        <View style={styles.heroStatDivider} />
        <View style={styles.heroStatItem}>
          <Text style={styles.heroStatLabel}>BLESSING</Text>
          <Text style={styles.heroStatValue}>{blessingText}</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: Platform.OS === 'android' ? Math.max(StatusBar.currentHeight ?? 0, 38) + 4 : 12,
    paddingBottom: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  headerOrnamentLeft: {
    position: 'absolute',
    top: 4,
    left: 4,
    zIndex: 1,
    opacity: 0.85,
  },
  headerOrnamentRight: {
    position: 'absolute',
    top: 4,
    right: 4,
    zIndex: 1,
    opacity: 0.85,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    zIndex: 2,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnSpacer: {
    width: 40,
  },
  headerTitleBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFDF8',
    fontFamily: Platform.select({
      ios: 'Poppins-ExtraBold',
      android: 'Poppins_800ExtraBold',
      web: 'Poppins, sans-serif',
      default: 'Poppins_800ExtraBold',
    }),
    letterSpacing: 0.4,
  },
  goldSeparator: {
    height: 2.5,
    width: '100%',
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  heroIdentityCard: {
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: '#DFA62E',
    padding: 16,
    marginBottom: 18,
    shadowColor: '#071914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 16,
    position: 'relative',
  },
  avatarBorder: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2.5,
    borderColor: '#DFA62E',
    padding: 2.5,
    backgroundColor: '#FFF9F0',
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
  avatarCameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#8B1D24',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
  },
  profileInfoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  heroRolePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(223, 166, 46, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 207, 120, 0.55)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 5,
  },
  heroRolePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F5CF78',
    letterSpacing: 0.6,
  },
  heroDevoteeName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFDF8',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  heroDevoteeContact: {
    fontSize: 12.5,
    color: '#D5E5DE',
    fontWeight: '500',
  },
  editProfileBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 5,
  },
  editProfileBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0C251E',
  },
  heroStatsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(223, 166, 46, 0.28)',
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#A8C6BB',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  heroStatValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8DC91',
  },
  heroStatDivider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(223, 166, 46, 0.28)',
  },
});
