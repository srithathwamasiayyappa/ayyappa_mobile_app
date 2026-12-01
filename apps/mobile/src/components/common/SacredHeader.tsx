/**
 * SacredHeader — Single shared header component used across all devotional screens.
 *
 * Style reference: TemplesListScreen (Hindu Temples) header.
 *   - Deep green (#173D32) LinearGradient background
 *   - Height: status-bar + 64dp (Android) / 96dp (iOS)
 *   - Back arrow: circular semi-transparent white button (left, absolute)
 *   - Title: Poppins Bold, 21px, cream (#FFF8E7), centred
 *   - Corner filigrees: golden leaf SVG, top-left & top-right (absolute, pointer-events none)
 *   - Bottom border: 1.5px #D4AF37 gold line
 *   - Elevation 6 / shadow
 *
 * Screens that use this component:
 *   1. ServicesScreen          (categories / category services)
 *   2. CategoryListingScreen   (subcategories)
 *   3. SubcategoryTypesScreen  (types)
 *   4. PoojaDetailScreen       (view detail — both sub-list & full-reading views)
 *   5. ChooseDeityScreen       (god selection)
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';

// ─── Status-bar / safe-area offset ────────────────────────────────────────────
const SB_HEIGHT = Platform.OS === 'android' ? Math.max(StatusBar.currentHeight ?? 0, 38) : 0;

// ─── Corner Filigree — exact copy from TemplesListScreen ──────────────────────
const HeaderCornerFiligree = ({ flipped = false }: { flipped?: boolean }) => (
  <View style={flipped ? { transform: [{ scaleX: -1 }] } : undefined} pointerEvents="none">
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

// ─── Back Arrow — exact copy from TemplesListScreen ───────────────────────────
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

// ─── Component props ──────────────────────────────────────────────────────────
export interface SacredHeaderProps {
  title: string;
  onBack?: () => void;
  showBack?: boolean;
  /** Optional element placed in the right slot instead of the default filigree */
  rightElement?: React.ReactNode;
}

// ─── Component ────────────────────────────────────────────────────────────────
export const SacredHeader: React.FC<SacredHeaderProps> = ({
  title,
  onBack,
  showBack = true,
  rightElement,
}) => {
  return (
    <LinearGradient
      colors={['#173D32', '#173D32', '#173D32']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.header}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Inner row — centred title + absolutely-placed buttons */}
        <View style={styles.headerInner}>
          {/* Left filigree — absolute top-left */}
          <View style={styles.leftFiligree} pointerEvents="none">
            <HeaderCornerFiligree />
          </View>

          {/* Title — absolutely centred (pointerEvents none so back button is never blocked) */}
          <View style={styles.titleContainer} pointerEvents="none">
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title}
            </Text>
          </View>

          {/* Right ornament or interactive rightElement */}
          {rightElement ? (
            <View style={styles.rightActionSlot}>
              {rightElement}
            </View>
          ) : (
            <View style={styles.rightOrnament} pointerEvents="none">
              <HeaderCornerFiligree flipped />
            </View>
          )}

          {/* Back button — rendered last so it always sits on top for touches */}
          {showBack && onBack ? (
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.7}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <BackArrowIcon />
            </TouchableOpacity>
          ) : null}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

// ─── Styles — pixel-perfect match to TemplesListScreen header ─────────────────
const styles = StyleSheet.create({
  header: {
    paddingTop: Platform.OS === 'android' ? SB_HEIGHT : 0,
    borderBottomWidth: 1.5,
    borderBottomColor: '#D4AF37',
    elevation: 6,
    shadowColor: '#0C251E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
  },
  safeArea: {
    width: '100%',
  },
  headerInner: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 14,
    zIndex: 999,
    elevation: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 54,   // keeps text clear of back btn + right ornament
  },
  headerTitle: {
    fontFamily: Platform.select({
      ios: 'Poppins-ExtraBold',
      android: 'Poppins_800ExtraBold',
      web: 'Poppins, sans-serif',
      default: 'Poppins_800ExtraBold',
    }),
    fontSize: 21,
    fontWeight: '700',
    color: '#FFF8E7',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  rightOrnament: {
    position: 'absolute',
    right: 4,
    top: 2,
    zIndex: 5,
  },
  rightActionSlot: {
    position: 'absolute',
    right: 16,
    zIndex: 10,
  },
  leftFiligree: {
    position: 'absolute',
    left: 4,
    top: 2,
    zIndex: 5,
  },
});
