import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../constants/theme';

export const globalStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60, paddingHorizontal: spacing.xl },
  emptyText: { color: colors.textSecondary, fontSize: fontSize.md, textAlign: 'center', marginTop: spacing.md },
  divider: { height: 1, backgroundColor: colors.divider },
  badge: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1, borderColor: colors.primaryBright,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm, paddingVertical: 3,
  },
  badgeText: { color: colors.primary, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 0.5 },
});
