import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Ellipse, Line, Defs, RadialGradient, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

/**
 * Ornate Golden Corner Flourish matching the traditional temple scroll frame
 */
const CornerFlourish = ({ flipX = false, flipY = false }: { flipX?: boolean; flipY?: boolean }) => (
  <View
    pointerEvents="none"
    style={[
      styles.cornerFlourishBase,
      flipX ? { right: -2 } : { left: -2 },
      flipY ? { bottom: -2 } : { top: -2 },
      {
        transform: [
          { scaleX: flipX ? -1 : 1 },
          { scaleY: flipY ? -1 : 1 },
        ],
      },
    ]}
  >
    <Svg width={56} height={56} viewBox="0 0 60 60" fill="none">
      <Defs>
        <SvgLinearGradient id="goldLeaf" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FFE680" />
          <Stop offset="50%" stopColor="#DFA62E" />
          <Stop offset="100%" stopColor="#9C6B10" />
        </SvgLinearGradient>
      </Defs>
      <Path
        d="M4 54 C4 26 10 10 54 4 C40 12 30 22 26 32 C22 24 16 18 8 16 C12 24 14 34 10 46 Z"
        fill="url(#goldLeaf)"
      />
      <Path
        d="M8 38 C12 22 22 12 38 8 C28 14 20 22 16 32 Z"
        fill="#FFF3B0"
        fillOpacity={0.65}
      />
      <Circle cx="12" cy="12" r="3.5" fill="#FFE680" stroke="#9C6B10" strokeWidth="1" />
      <Circle cx="24" cy="8" r="2" fill="#FFE680" />
      <Circle cx="8" cy="24" r="2" fill="#FFE680" />
    </Svg>
  </View>
);

/**
 * Hanging Golden Brass Deepam (Oil Lamp) on left & right sides
 */
const HangingDeepam = ({ side }: { side: 'left' | 'right' }) => (
  <View
    pointerEvents="none"
    style={[
      styles.hangingDeepamWrapper,
      side === 'left' ? { left: 4 } : { right: 4 },
    ]}
  >
    <Svg width={36} height={96} viewBox="0 0 36 96" fill="none">
      <Defs>
        <RadialGradient id="lampGlow" cx="50%" cy="68%" r="45%">
          <Stop offset="0%" stopColor="#FFF7B2" stopOpacity="0.95" />
          <Stop offset="45%" stopColor="#FFB800" stopOpacity="0.45" />
          <Stop offset="100%" stopColor="#FFB800" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {/* Chain */}
      <Line x1="18" y1="0" x2="18" y2="54" stroke="#C9921D" strokeWidth="1.6" strokeDasharray="3 2" />
      <Circle cx="18" cy="56" r="2.5" stroke="#DFA62E" strokeWidth="1.4" fill="none" />
      {/* Warm Glow */}
      <Circle cx="18" cy="67" r="15" fill="url(#lampGlow)" />
      {/* Flame */}
      <Path d="M18 57 C15 62 15.5 67 18 67 C20.5 67 21 62 18 57 Z" fill="#FFAE00" />
      <Path d="M18 60 C16.5 63 17 66 18 66 C19 66 19.5 63 18 60 Z" fill="#FFFDF0" />
      {/* Brass Bowl */}
      <Path d="M6 69 Q18 75 30 69 L27 76 Q18 82 9 76 Z" fill="#D4941F" stroke="#8F5D08" strokeWidth="0.9" />
      <Ellipse cx="18" cy="69" rx="12" ry="2.5" fill="#F2C14E" />
      {/* Bottom Finial */}
      <Path d="M15 80 L21 80 L18 87 Z" fill="#D4941F" />
    </Svg>
  </View>
);

/**
 * Bottom Golden Lotus on Emerald Hills Ornament
 */
const BottomLotusOrnament = () => (
  <View pointerEvents="none" style={styles.bottomLotusContainer}>
    <Svg width={180} height={54} viewBox="0 0 180 54" fill="none">
      <Defs>
        <SvgLinearGradient id="lotusGold" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#FFF0A0" />
          <Stop offset="55%" stopColor="#DFA62E" />
          <Stop offset="100%" stopColor="#8F5B09" />
        </SvgLinearGradient>
      </Defs>
      {/* Subtle Emerald Temple Hills */}
      <Path d="M0 54 Q45 28 90 42 Q135 28 180 54 Z" fill="#0B4733" fillOpacity={0.9} />
      <Path d="M15 54 Q60 34 90 45 Q120 34 165 54 Z" fill="#136147" fillOpacity={0.85} />
      {/* Outer Petals */}
      <Path d="M90 46 C68 46 50 38 44 26 C58 26 74 32 90 46 Z" fill="url(#lotusGold)" stroke="#7B4D06" strokeWidth="0.8" />
      <Path d="M90 46 C112 46 130 38 136 26 C122 26 106 32 90 46 Z" fill="url(#lotusGold)" stroke="#7B4D06" strokeWidth="0.8" />
      {/* Mid Petals */}
      <Path d="M90 46 C72 40 62 24 64 12 C76 18 84 30 90 46 Z" fill="url(#lotusGold)" stroke="#7B4D06" strokeWidth="0.8" />
      <Path d="M90 46 C108 40 118 24 116 12 C104 18 96 30 90 46 Z" fill="url(#lotusGold)" stroke="#7B4D06" strokeWidth="0.8" />
      {/* Center Petal */}
      <Path d="M90 6 C80 20 82 36 90 46 C98 36 100 20 90 6 Z" fill="#FFE680" stroke="#7B4D06" strokeWidth="0.9" />
      {/* Lotus Base */}
      <Ellipse cx="90" cy="47" rx="18" ry="3.5" fill="#DFA62E" stroke="#7B4D06" strokeWidth="0.8" />
    </Svg>
  </View>
);

/**
 * Centered Horizontal Gold Divider with Emerald & Gold Lotus
 */
export const SacredLotusDivider = () => (
  <View style={styles.lotusDividerRow}>
    <LinearGradient
      colors={['rgba(201,146,29,0.05)', '#C9921D']}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.lotusDividerLine}
    />
    <Svg width={30} height={20} viewBox="0 0 30 20" fill="none" style={{ marginHorizontal: 8 }}>
      <Path d="M15 2 C12 7 12 13 15 17 C18 13 18 7 15 2 Z" fill="#175941" stroke="#C9921D" strokeWidth="0.9" />
      <Path d="M15 17 C10 14 7 9 7 5 C11 7 13 12 15 17 Z" fill="#217254" stroke="#C9921D" strokeWidth="0.8" />
      <Path d="M15 17 C20 14 23 9 23 5 C19 7 17 12 15 17 Z" fill="#217254" stroke="#C9921D" strokeWidth="0.8" />
      <Path d="M15 17 C8 16 3 13 2 10 C7 10 11 13 15 17 Z" fill="#DFA62E" />
      <Path d="M15 17 C22 16 27 13 28 10 C23 10 19 13 15 17 Z" fill="#DFA62E" />
    </Svg>
    <LinearGradient
      colors={['#C9921D', 'rgba(201,146,29,0.05)']}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={styles.lotusDividerLine}
    />
  </View>
);

/**
 * Dark Emerald Pill Title Banner with Gold Border & Side Scroll Flourishes
 */
export const SacredSectionBanner = ({ title }: { title: string }) => (
  <View style={styles.bannerOuterRow}>
    <Svg width={24} height={18} viewBox="0 0 24 18" fill="none">
      <Path d="M24 9 C16 9 12 3 4 4 C8 7 10 9 2 9 C10 9 8 11 4 14 C12 15 16 9 24 9 Z" fill="#DFA62E" />
    </Svg>
    <LinearGradient
      colors={['#073D2B', '#0D523A', '#073D2B']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.bannerPill}
    >
      <Text style={styles.bannerTitleText}>{title}</Text>
    </LinearGradient>
    <Svg width={24} height={18} viewBox="0 0 24 18" fill="none" style={{ transform: [{ scaleX: -1 }] }}>
      <Path d="M24 9 C16 9 12 3 4 4 C8 7 10 9 2 9 C10 9 8 11 4 14 C12 15 16 9 24 9 Z" fill="#DFA62E" />
    </Svg>
  </View>
);

interface SacredReadingFrameProps {
  children: React.ReactNode;
  fixed?: boolean;
}

export const SacredReadingFrame: React.FC<SacredReadingFrameProps> = ({ children, fixed = false }) => {
  return (
    <LinearGradient
      colors={['#04291D', '#073D2B', '#04291D']}
      style={[styles.outerEmeraldFrame, fixed && styles.outerEmeraldFrameFixed]}
    >
      {/* Top-Center Om Medallion overlapping the arch */}
      <View pointerEvents="none" style={styles.topOmMedallionWrapper}>
        <LinearGradient
          colors={['#0B5038', '#052E20']}
          style={styles.topOmCircle}
        >
          <Text style={styles.topOmSymbol}>ॐ</Text>
        </LinearGradient>
      </View>

      {/* Ornate Golden Border */}
      <View style={[styles.goldOuterBorder, fixed && styles.flexOne]}>
        <View style={[styles.goldInnerBorder, fixed && styles.flexOne]}>
          {/* Parchment Scroll Surface */}
          <LinearGradient
            colors={['#F5DE9E', '#FCF2D2', '#FFF9E8', '#FCF2D2', '#F3D992']}
            locations={[0, 0.14, 0.5, 0.86, 1]}
            style={[styles.parchmentBody, fixed && styles.parchmentBodyFixed]}
          >
            {/* Corner Flourishes */}
            <CornerFlourish />
            <CornerFlourish flipX />
            <CornerFlourish flipY />
            <CornerFlourish flipX flipY />

            {/* Hanging Golden Brass Oil Lamps */}
            <HangingDeepam side="left" />
            <HangingDeepam side="right" />

            {/* Scroll Content */}
            <View style={[styles.contentInner, fixed && styles.contentInnerFixed]}>
              {children}
            </View>

            {/* Bottom Golden Lotus Ornament */}
            <BottomLotusOrnament />
          </LinearGradient>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  outerEmeraldFrame: {
    borderRadius: 22,
    paddingHorizontal: 8,
    paddingTop: 22,
    paddingBottom: 10,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 8,
  },
  outerEmeraldFrameFixed: {
    flex: 1,
    marginHorizontal: 0,
    marginTop: 0,
    marginBottom: 0,
    borderRadius: 0,
    paddingHorizontal: 6,
    paddingTop: 18,
    paddingBottom: 8,
  },
  flexOne: {
    flex: 1,
  },
  parchmentBodyFixed: {
    flex: 1,
    paddingTop: 0,
    paddingBottom: 0,
    paddingHorizontal: 0,
  },
  contentInnerFixed: {
    flex: 1,
    marginTop: 28,
    marginBottom: 44,
    overflow: 'hidden',
    paddingHorizontal: 0,
  },
  topOmMedallionWrapper: {
    position: 'absolute',
    top: 2,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  topOmCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2.2,
    borderColor: '#F2C95D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
  },
  topOmSymbol: {
    fontSize: 19,
    lineHeight: 24,
    color: '#FFE382',
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
  },
  goldOuterBorder: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#DFA62E',
    padding: 3,
    backgroundColor: '#8B6010',
  },
  goldInnerBorder: {
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#FFE58F',
    overflow: 'hidden',
  },
  parchmentBody: {
    position: 'relative',
    paddingTop: 34,
    paddingBottom: 58,
    paddingHorizontal: 18,
    minHeight: 380,
  },
  cornerFlourishBase: {
    position: 'absolute',
    zIndex: 10,
  },
  hangingDeepamWrapper: {
    position: 'absolute',
    top: 26,
    zIndex: 9,
  },
  contentInner: {
    zIndex: 5,
    paddingHorizontal: 6,
  },
  bottomLotusContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 8,
  },
  lotusDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
    paddingHorizontal: 12,
  },
  lotusDividerLine: {
    flex: 1,
    height: 1.2,
  },
  bannerOuterRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  bannerPill: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E8B84B',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  bannerTitleText: {
    color: '#FAE6A2',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
