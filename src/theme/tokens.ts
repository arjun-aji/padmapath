import { Platform, ViewStyle } from 'react-native';

export const PadmaColors = {
  // Brand Primary & Accents
  primaryTeal: '#063F3D',
  deepTeal: '#052F30',
  tealSoft: '#0D5855',
  tealTint: '#E9F2F1',
  tealSurface: '#F1F6F5',

  gold: '#D4B15F',
  lightGold: '#E9D69D',
  goldTint: '#FBF6E8',
  goldBorder: '#E5CE93',

  // Neutrals
  white: '#FFFFFF',
  background: '#F6F8F7',
  surfaceAlt: '#EEF3F2',
  border: '#DCE5E3',
  borderStrong: '#C3D1CE',

  // Typography
  textPrimary: '#172B2A',
  textSecondary: '#71817D',
  textMuted: '#8B9A96',

  // Semantic
  success: '#16845B',
  successBg: '#EAF7F1',
  successBorder: '#B7E4D0',

  warning: '#D99A32',
  warningBg: '#FDF6E7',
  warningBorder: '#F3DBA8',

  error: '#D9534F',
  errorBg: '#FDECEC',
  errorBorder: '#F5C2C0',

  info: '#1D6FA5',
  infoBg: '#ECF5FB',
  infoBorder: '#BDDDF2',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const Typography = {
  hero: {
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  bodySemiBold: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500' as const,
  },
  small: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
  },
} as const;

export const Shadows: Record<'soft' | 'card' | 'elevated', ViewStyle> = {
  soft: Platform.select({
    ios: {
      shadowColor: '#052F30',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#052F30',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: '#052F30',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.07,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#052F30',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.07,
      shadowRadius: 16,
    },
  }) as ViewStyle,
  elevated: Platform.select({
    ios: {
      shadowColor: '#052F30',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
    android: {
      elevation: 6,
    },
    default: {
      shadowColor: '#052F30',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
  }) as ViewStyle,
};
