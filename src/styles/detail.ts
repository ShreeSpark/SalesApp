import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadow, createShadow } from '../constants/theme';

export const detailStyles = StyleSheet.create({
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
  headerTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.text, flex: 1 },

  scrollContent: { padding: spacing.lg, paddingBottom: 100 },

  heroCard: {
    backgroundColor: colors.surface, borderRadius: borderRadius.xxl,
    padding: spacing.xl, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border, ...shadow.medium,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  productName: { fontSize: fontSize.xl, fontWeight: fontWeight.black, color: colors.text, flex: 1, marginRight: spacing.sm, lineHeight: 26 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },

  statusBadge: { borderRadius: borderRadius.full, paddingHorizontal: spacing.md, paddingVertical: 5, borderWidth: 1 },
  statusText: { fontSize: fontSize.xs, fontWeight: fontWeight.bold },

  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  infoItem: {
    flex: 1, minWidth: '45%', backgroundColor: colors.cardAlt,
    borderRadius: borderRadius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  infoLabel: { fontSize: fontSize.xs, color: colors.textMuted, marginBottom: 3 },
  infoValue: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text },

  section: {
    backgroundColor: colors.surface, borderRadius: borderRadius.xl,
    padding: spacing.lg, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border, ...shadow.card,
  },
  sectionTitle: {
    fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text,
    marginBottom: spacing.md, flexDirection: 'row', alignItems: 'center',
  },
  sectionTitleText: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.divider },
  rowLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  rowValue: { fontSize: fontSize.sm, color: colors.text, fontWeight: fontWeight.medium },

  notesBox: {
    backgroundColor: colors.cardAlt, borderRadius: borderRadius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  notesText: { fontSize: fontSize.sm, color: colors.textSecondary, lineHeight: 20 },

  // Action buttons
  actionBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.surface, padding: spacing.lg,
    borderTopWidth: 1, borderTopColor: colors.divider,
    flexDirection: 'row', gap: spacing.md, ...shadow.medium,
  },
  actionBtn: {
    flex: 1, height: 50, borderRadius: borderRadius.lg,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm,
  },
  purchaseBtn: {
    backgroundColor: colors.primary,
    ...createShadow({
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 6,
    }),
  },
  removeBtn: {
    backgroundColor: colors.dangerLight,
    borderWidth: 1.5, borderColor: 'rgba(229,57,53,0.3)',
  },
  actionBtnText: { fontSize: fontSize.sm, fontWeight: fontWeight.bold },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing.xl, paddingBottom: 40,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: spacing.lg,
  },
  modalTitle: { fontSize: fontSize.xl, fontWeight: fontWeight.black, color: colors.text, marginBottom: spacing.xl },
  modalInput: {
    backgroundColor: colors.cardAlt, borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md, height: 50,
    borderWidth: 1.5, borderColor: colors.border,
    color: colors.text, fontSize: fontSize.sm, marginBottom: spacing.md,
  },
  modalTextArea: { height: 90, paddingTop: spacing.md, textAlignVertical: 'top' },
  modalSubmitBtn: {
    backgroundColor: colors.primary, borderRadius: borderRadius.lg,
    height: 50, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm,
  },
  modalSubmitText: { color: colors.white, fontWeight: fontWeight.bold, fontSize: fontSize.md },
  modalCancelBtn: {
    borderRadius: borderRadius.lg, height: 44,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm,
  },
  modalCancelText: { color: colors.textMuted, fontSize: fontSize.sm },
});