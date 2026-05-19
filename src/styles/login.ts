import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, createShadow } from '../constants/theme';

export const loginStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, overflow: 'hidden' },

  bgGradient1: {
    position: 'absolute', top: -100, right: -100,
    width: 400, height: 400, borderRadius: 200,
    backgroundColor: colors.primary, opacity: 0.15,
  },
  bgGradient2: {
    position: 'absolute', bottom: -150, left: -150,
    width: 500, height: 500, borderRadius: 250,
    backgroundColor: colors.accent, opacity: 0.1,
  },

  scrollContent: {
    flexGrow: 1, paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl, justifyContent: 'center',
  },

  logoSection: { alignItems: 'center', marginBottom: spacing.xxxl, zIndex: 10 },
  logoGlow: {
    position: 'absolute', width: 160, height: 160,
    borderRadius: 80, backgroundColor: colors.primary,
    opacity: 0.08, top: -20, left: -20,
  },
  logoCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.primaryLight,
    borderWidth: 2, borderColor: colors.primaryBright,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: spacing.lg,
    ...createShadow({
      shadowColor: colors.primaryBright,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 6,
    }),
  },
  brandName: {
    fontSize: fontSize.xxxl, fontWeight: fontWeight.black,
    color: colors.text, letterSpacing: -0.5, marginBottom: spacing.xs,
  },
  brandAccent: { color: colors.primary },
  brandTagline: {
    fontSize: fontSize.sm, color: colors.textMuted,
    letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: fontWeight.semibold,
  },

  formSection: { marginBottom: spacing.xl, zIndex: 5 },
  formTitle: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.xs },
  formSubtitle: { fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.lg },

  inputContainer: { marginBottom: spacing.md },
  inputField: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md, borderWidth: 1.5,
    borderColor: colors.border, height: 56, gap: spacing.sm,
  },
  inputFieldFocused: {
    borderColor: colors.primary, backgroundColor: colors.primaryLight,
    ...createShadow({
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 4,
    }),
  },
  input: { flex: 1, color: colors.text, fontSize: fontSize.md, fontWeight: fontWeight.medium },

  loginButton: {
    flexDirection: 'row', backgroundColor: colors.primary,
    borderRadius: borderRadius.lg, height: 56,
    alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.lg,
    ...createShadow({
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 8,
    }),
  },
  loginButtonDisabled: { opacity: 0.6 },
  loginButtonText: { color: colors.white, fontSize: fontSize.md, fontWeight: fontWeight.bold, letterSpacing: 0.5 },

  roleBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.xl, gap: spacing.sm,
  },
  roleBadgeText: { color: colors.textMuted, fontSize: fontSize.xs },
  rolePill: {
    backgroundColor: colors.primaryLight, borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md, paddingVertical: 4,
    borderWidth: 1, borderColor: colors.primaryGlow,
  },
  rolePillText: { color: colors.primary, fontSize: fontSize.xs, fontWeight: fontWeight.bold },
});