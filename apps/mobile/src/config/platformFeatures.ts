import { Platform } from 'react-native';

/**
 * Centralized platform-specific feature configuration.
 * iOS operates as a 100% free devotional experience (no IAP, donations,
 * paid Sevas, subscriptions, wallet recharge, or payment checkout).
 * Android and Website retain all existing monetization features.
 */
export const PLATFORM_FEATURES = {
  donations: Platform.OS !== 'ios',
  paidSevas: Platform.OS !== 'ios',
  subscriptions: Platform.OS !== 'ios',
  walletRecharge: Platform.OS !== 'ios',
  paymentGateway: Platform.OS !== 'ios',
  paidContent: Platform.OS !== 'ios',

  poojaVidhanam: true,
  divineStotras: true,
  dailySlokas: true,
  bhajansSongs: true,
  panchangam: true,
  liveDarshan: true,
  temples: true,
  festivals: true,
  devoteeAccount: true,
} as const;

const IOS_BLOCKED_ROUTES = new Set<string>([
  'donations',
  'food-donation',
  'food_donation',
  'annadanam',
  'seva-booking',
  'payment',
  'checkout',
  'subscription',
  'wallet',
]);

export function isRouteAllowedOnPlatform(routeName: string): boolean {
  if (Platform.OS !== 'ios') return true;
  return !IOS_BLOCKED_ROUTES.has(String(routeName || '').toLowerCase());
}
