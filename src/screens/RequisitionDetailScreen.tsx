import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { getRequisitionById, markPurchased, removeRequisition } from '../api/api';
import { Requisition } from '../types';
import { detailStyles as styles } from '../styles/detail';
import { globalStyles } from '../styles/global';
import { STATUS_COLORS, STOCK_COLORS } from '../styles/requisitions';
import { colors } from '../constants/theme';

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{String(value)}</Text>
    </View>
  );
}

export default function RequisitionDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const [requisition, setRequisition] = useState<Requisition | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Purchase form
  const [showPurchase, setShowPurchase] = useState(false);
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');

  // Remove form
  const [showRemove, setShowRemove] = useState(false);
  const [reason, setReason] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('reqUser').then(u => {
      if (u) setUserRole(JSON.parse(u).roles || '');
    });
    fetchDetail();
  }, []);

  const fetchDetail = async () => {
    try {
      const res = await getRequisitionById(id);
      setRequisition(res.data);
    } catch {
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPurchased = async () => {
    if (!qty || !price) { setError('Quantity and price are required'); return; }
    setError('');
    setActionLoading(true);
    try {
      await markPurchased(id, {
        purchasedQuantity: Number(qty),
        pricePerUnit: Number(price),
        notes: notes || undefined,
      });
      setShowPurchase(false);
      setQty(''); setPrice(''); setNotes('');
      setSuccess('Marked as purchased!');
      fetchDetail();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async () => {
    if (!reason.trim()) { setError('Reason is required'); return; }
    setError('');
    setActionLoading(true);
    try {
      await removeRequisition(id, { reason });
      setShowRemove(false);
      navigation.goBack();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <View style={globalStyles.loader}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!requisition) return null;

  const sc = STATUS_COLORS[requisition.status] || STATUS_COLORS.PENDING;
  const stc = STOCK_COLORS[requisition.stockStatus] || { bg: '#F5F5F5', text: '#9E9E9E' };
  const canAct = (userRole === 'ADMIN' || userRole === 'STAFF_MANAGER') &&
    requisition.status !== 'PURCHASED' && requisition.status !== 'REMOVED';
  const date = new Date(requisition.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{requisition.product?.name || 'Requisition'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Feedback */}
        {!!error && <View style={{ backgroundColor: '#FFEBEE', borderRadius: 8, padding: 10, margin: 16, marginBottom: 0 }}><Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text></View>}
        {!!success && <View style={{ backgroundColor: '#E0F2F1', borderRadius: 8, padding: 10, margin: 16, marginBottom: 0 }}><Text style={{ color: colors.success, fontSize: 13 }}>{success}</Text></View>}

        {/* Hero */}
        <View style={styles.heroCard}>
          <Text style={styles.productName}>{requisition.product?.name || '—'}</Text>
          {requisition.product?.sku && <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>SKU: {requisition.product.sku}</Text>}
          <View style={styles.badgeRow}>
            <View style={[styles.statusBadge, { backgroundColor: sc.bg, borderColor: sc.border }]}>
              <Text style={[styles.statusText, { color: sc.text }]}>{requisition.status.replace('_', ' ')}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: stc.bg, borderColor: stc.bg }]}>
              <Text style={[styles.statusText, { color: stc.text }]}>{requisition.stockStatus.replace('_', ' ')}</Text>
            </View>
          </View>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Current Stock</Text>
              <Text style={[styles.infoValue, { color: colors.danger }]}>{requisition.currentStock}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Required Qty</Text>
              <Text style={[styles.infoValue, { color: colors.primary }]}>{requisition.requiredQuantity}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{date}</Text>
            </View>
          </View>
        </View>

        {/* Product Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleText}>Product Details</Text>
          <InfoRow label="Category" value={requisition.category?.name} />
          <InfoRow label="Brand" value={requisition.brand?.name} />
          <InfoRow label="Master Brand" value={requisition.masterBrand?.name} />
          <InfoRow label="Model" value={requisition.model?.name} />
        </View>

        {/* Purchase Details */}
        {(requisition.status === 'PURCHASED' || requisition.status === 'PARTIALLY_PURCHASED') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitleText}>Purchase Details</Text>
            <InfoRow label="Purchased Qty" value={requisition.purchasedQuantity} />
            <InfoRow label="Price/Unit" value={requisition.pricePerUnit ? `₹${requisition.pricePerUnit}` : null} />
            <InfoRow label="Notes" value={requisition.notes} />
          </View>
        )}

        {/* Reference */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleText}>Reference</Text>
          <InfoRow label="Requisition ID" value={requisition.id} />
          <InfoRow label="Store ID" value={requisition.storeId} />
        </View>

        {/* Mark Purchased Form */}
        {showPurchase && (
          <View style={{ backgroundColor: colors.surface, margin: 16, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15, marginBottom: 12 }}>Mark as Purchased</Text>
            <TextInput style={styles.modalInput} placeholder="Purchased Quantity *" placeholderTextColor={colors.textMuted} value={qty} onChangeText={setQty} keyboardType="numeric" />
            <TextInput style={styles.modalInput} placeholder="Price Per Unit *" placeholderTextColor={colors.textMuted} value={price} onChangeText={setPrice} keyboardType="numeric" />
            <TextInput style={[styles.modalInput, { height: 70 }]} placeholder="Notes (optional)" placeholderTextColor={colors.textMuted} value={notes} onChangeText={setNotes} multiline />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <TouchableOpacity onPress={() => { setShowPurchase(false); setError(''); }} style={{ flex: 1, paddingVertical: 11, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
                <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleMarkPurchased} disabled={actionLoading} style={{ flex: 2, paddingVertical: 11, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center' }}>
                {actionLoading ? <ActivityIndicator color={colors.white} size="small" /> : <Text style={{ color: colors.white, fontWeight: '700' }}>Confirm Purchase</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Remove Form */}
        {showRemove && (
          <View style={{ backgroundColor: colors.surface, margin: 16, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#ef4444' }}>
            <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 15, marginBottom: 12 }}>Remove Requisition</Text>
            <TextInput style={styles.modalInput} placeholder="Reason *" placeholderTextColor={colors.textMuted} value={reason} onChangeText={setReason} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <TouchableOpacity onPress={() => { setShowRemove(false); setError(''); }} style={{ flex: 1, paddingVertical: 11, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
                <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleRemove} disabled={actionLoading} style={{ flex: 2, paddingVertical: 11, borderRadius: 10, backgroundColor: colors.danger, alignItems: 'center' }}>
                {actionLoading ? <ActivityIndicator color={colors.white} size="small" /> : <Text style={{ color: colors.white, fontWeight: '700' }}>Remove</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Bar */}
      {canAct && !showPurchase && !showRemove && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={[styles.actionBtn, styles.purchaseBtn]} onPress={() => { setShowPurchase(true); setError(''); setSuccess(''); }}>
            <MaterialIcons name="shopping-cart" size={18} color={colors.white} />
            <Text style={[styles.actionBtnText, { color: colors.white }]}>Mark Purchased</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.removeBtn]} onPress={() => { setShowRemove(true); setError(''); setSuccess(''); }}>
            <MaterialIcons name="delete-outline" size={18} color={colors.danger} />
            <Text style={[styles.actionBtnText, { color: colors.danger }]}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
