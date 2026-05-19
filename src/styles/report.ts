import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadow, createShadow } from '../constants/theme';

export const reportStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, paddingHorizontal: spacing.lg,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.divider,
    ...shadow.card,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primaryGlow,
    justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
  },
  headerTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.text },

  filterBar: {
    backgroundColor: colors.surface, padding: spacing.lg,
    borderBottomWidth: 1, borderBottomColor: colors.divider,
    gap: spacing.sm,
  },
  filterRow: { flexDirection: 'row', gap: spacing.sm },
  dateInput: {
    flex: 1, height: 42, backgroundColor: colors.cardAlt,
    borderRadius: borderRadius.lg, paddingHorizontal: spacing.md,
    borderWidth: 1.5, borderColor: colors.border,
    color: colors.text, fontSize: fontSize.sm,
  },
  applyBtn: {
    backgroundColor: colors.primary, borderRadius: borderRadius.lg,
    height: 42, paddingHorizontal: spacing.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  applyBtnText: { color: colors.white, fontWeight: fontWeight.bold, fontSize: fontSize.sm },

  summaryCards: { flexDirection: 'row', padding: spacing.lg, gap: spacing.md },
  summaryCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: borderRadius.xl,
    padding: spacing.md, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border, ...shadow.card,
  },
  summaryIcon: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm,
  },
  summaryValue: { fontSize: fontSize.lg, fontWeight: fontWeight.black, color: colors.text },
  summaryLabel: { fontSize: 10, color: colors.textMuted, marginTop: 2, textAlign: 'center' },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  sectionBar: {
    width: 4, height: 18, borderRadius: 2,
    backgroundColor: colors.primaryBright,
    ...createShadow({
      shadowColor: colors.primaryBright,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 6,
    }),
  },
  sectionTitle: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text },

  reportCard: {
    backgroundColor: colors.surface, marginHorizontal: spacing.lg,
    marginBottom: spacing.md, borderRadius: borderRadius.xl,
    padding: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadow.card,
  },
  reportCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
  reportProductName: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text, flex: 1, marginRight: spacing.sm },
  totalCostBadge: {
    backgroundColor: colors.primaryLight, borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(0,153,204,0.2)',
  },
  totalCostText: { fontSize: fontSize.sm, fontWeight: fontWeight.black, color: colors.primary },
  reportMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: fontSize.xs, color: colors.textSecondary },

  listContent: { paddingBottom: 40 },
});