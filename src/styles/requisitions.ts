import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadow, createShadow } from '../constants/theme';

export const requisitionStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, paddingHorizontal: spacing.lg,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.divider,
    ...shadow.card,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleBar: {
    width: 4, height: 22, borderRadius: 2,
    backgroundColor: colors.primaryBright,
    ...createShadow({
      shadowColor: colors.primaryBright,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.9,
      shadowRadius: 6,
    }),
  },
  headerTitle: { fontSize: fontSize.xl, fontWeight: fontWeight.black, color: colors.text, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 1 },
  headerRight: { flexDirection: 'row', gap: spacing.sm },
  headerIconBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: colors.primaryLight,
    borderWidth: 1, borderColor: colors.primaryGlow,
    justifyContent: 'center', alignItems: 'center',
  },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, marginHorizontal: spacing.lg,
    marginTop: spacing.md, borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md, height: 44,
    borderWidth: 1.5, borderColor: colors.border, gap: spacing.sm,
    ...shadow.card,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: fontSize.sm },

  // Filter chips
  filterRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.surface, borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md, paddingVertical: 6,
    borderWidth: 1.5, borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primaryLight, borderColor: colors.primary,
  },
  filterChipText: { fontSize: fontSize.xs, color: colors.textSecondary, fontWeight: fontWeight.medium },
  filterChipTextActive: { color: colors.primary, fontWeight: fontWeight.bold },

  // Status tabs
  statusTabs: {
    flexDirection: 'row', backgroundColor: colors.surface,
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    borderRadius: borderRadius.xl, padding: 4,
    borderWidth: 1, borderColor: colors.border,
  },
  statusTab: {
    flex: 1, paddingVertical: 8, alignItems: 'center',
    borderRadius: borderRadius.lg,
  },
  statusTabActive: { backgroundColor: colors.primary },
  statusTabText: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: fontWeight.semibold },
  statusTabTextActive: { color: colors.white },

  // Summary bar
  summaryBar: {
    flexDirection: 'row', backgroundColor: colors.surface,
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    borderRadius: borderRadius.xl, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, ...shadow.card,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, backgroundColor: colors.divider },
  summaryValue: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.primary },
  summaryLabel: { fontSize: 10, color: colors.textMuted, marginTop: 2 },

  // Card
  card: {
    backgroundColor: colors.surface, marginHorizontal: spacing.lg,
    marginBottom: spacing.md, borderRadius: borderRadius.xl,
    padding: spacing.lg, borderWidth: 1, borderColor: colors.border,
    ...shadow.card,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
  cardTitle: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text, flex: 1, marginRight: spacing.sm },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: colors.cardAlt, borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm, paddingVertical: 3,
  },
  metaText: { fontSize: fontSize.xs, color: colors.textSecondary },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  cardDate: { fontSize: fontSize.xs, color: colors.textMuted },
  qtyBadge: {
    backgroundColor: colors.primaryLight, borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm, paddingVertical: 3,
    borderWidth: 1, borderColor: 'rgba(0,153,204,0.2)',
  },
  qtyText: { fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.primary },

  // Status badge
  statusBadge: {
    borderRadius: borderRadius.full, paddingHorizontal: spacing.md, paddingVertical: 4,
    borderWidth: 1,
  },
  statusText: { fontSize: fontSize.xs, fontWeight: fontWeight.bold },

  listContent: { paddingTop: spacing.md, paddingBottom: 80 },
});

export const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  PENDING:              { bg: '#FFF3E0', text: '#F57C00', border: 'rgba(245,124,0,0.3)' },
  PURCHASED:            { bg: '#E0F7FF', text: '#0099CC', border: 'rgba(0,153,204,0.3)' },
  PARTIALLY_PURCHASED:  { bg: '#EDE7F6', text: '#7B1FA2', border: 'rgba(123,31,162,0.3)' },
  REMOVED:              { bg: '#F5F5F5', text: '#9E9E9E', border: 'rgba(158,158,158,0.3)' },
};

export const STOCK_COLORS: Record<string, { bg: string; text: string }> = {
  LOW_STOCK:    { bg: '#FFF3E0', text: '#F57C00' },
  OUT_OF_STOCK: { bg: '#FFEBEE', text: '#E53935' },
};