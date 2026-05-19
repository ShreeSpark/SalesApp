import { Platform } from 'react-native';

export const colors = {
  primary: '#0099CC',
  primaryBright: '#00D4FF',
  primaryLight: '#E0F7FF',
  primaryGlow: 'rgba(0, 212, 255, 0.18)',
  primaryGlowStrong: 'rgba(0, 153, 204, 0.25)',

  accent: '#6C3AED',
  accentLight: '#EDE9FF',

  danger: '#E53935',
  dangerLight: '#FFEBEE',
  warning: '#F57C00',
  warningLight: '#FFF3E0',
  success: '#00897B',
  successLight: '#E0F2F1',

  background: '#EDE8FF',
  surface: '#FDFCFF',
  card: '#FDFCFF',
  cardAlt: '#F0ECFF',

  text: '#12082E',
  textSecondary: '#3D3060',
  textMuted: '#8878B0',

  border: '#D8D0F0',
  borderActive: '#00D4FF',
  divider: '#E2DAF5',

  white: '#FFFFFF',
  black: '#000000',
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const borderRadius = {
  sm: 6, md: 10, lg: 14, xl: 18, xxl: 24, full: 999,
};

export const fontSize = {
  xs: 11, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, xxxl: 30,
};

export const fontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  black: '900' as const,
};

// Platform detection
export const isWeb = Platform.OS === 'web';

/**
 * Creates platform-specific shadow styles.
 * On web, returns only boxShadow; on native, returns shadow* props.
 */
export function createShadow(params: {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation?: number;
}) {
  if (isWeb) {
    const { shadowColor, shadowOffset, shadowOpacity, shadowRadius } = params;
    const alpha = Math.round(shadowOpacity * 255).toString(16).padStart(2, '0');
    return {
      boxShadow: `${shadowOffset.width}px ${shadowOffset.height}px ${shadowRadius}px ${shadowColor}${alpha}`,
    };
  }
  return {
    shadowColor: params.shadowColor,
    shadowOffset: params.shadowOffset,
    shadowOpacity: params.shadowOpacity,
    shadowRadius: params.shadowRadius,
    elevation: params.elevation,
  };
}

export const shadow = {
  small: createShadow({
    shadowColor: '#0099CC',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  }),
  medium: createShadow({
    shadowColor: '#0099CC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 5,
  }),
  card: createShadow({
    shadowColor: '#1A2B4A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  }),
  glow: createShadow({
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  }),
};