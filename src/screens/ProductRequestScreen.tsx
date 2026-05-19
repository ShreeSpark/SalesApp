import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  ActivityIndicator, RefreshControl, ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import {
  getStaffProductRequests, getAdminProductRequests,
  createProductRequest, updateProductRequestStatus,
  deleteProductRequest, getCategories,
} from '../api/api';
import { ProductRequest, FilterOption } from '../types';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadow } from '../constants/theme';
import { globalStyles } from '../styles/global';

const STATUS_TABS = ['ALL', 'PENDING', 'DOWNLOADED', 'PURCHASED', 'REMOVED'];

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  PENDING:    { bg: '#FFF3E0', text: '#F57C00', border: 'rgba(245,124,0,0.3)' },
  DOWNLOADED: { bg: '#E3F2FD', text: '#1565C0', border: 'rgba(21,101,192,0.3)' },
  PURCHASED:  { bg: '#E0F7FF', text: '#0099CC', border: 'rgba(0,153,204,0.3)' },
  REMOVED:    { bg: '#F5F5F5', text: '#9E9E9E', border: 'rgba(158,158,158,0.3)' },
};

function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.PENDING;
  return (
    <View style={{ borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: c.bg, borderWidth: 1, borderColor: c.border }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: c.text }}>{status}</Text>
    </View>
  );
}

export default function ProductRequestScreen({ navigation }: any) {
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [userRole, setUserRole] = useState('');
  const [activeStatus, setActiveStatus] = useState('ALL');
  const [categories, setCategories] = useState<FilterOption[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [createCategoryId, setCreateCategoryId] = useState('');
  const [createNote, setCreateNote] = useState('');
  const [createProducts, setCreateProducts] = useState([{ name: '', quantity: '1', notes: '' }]);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const offset = useRef(0);
  const roleRef = useRef('');
  const LIMIT = 20;

  useEffect(() => {
    AsyncStorage.getItem('reqUser').then(u => {
      if (u) {
        const role = JSON.parse(u).roles || '';
        setUserRole(role);
        roleRef.current = role;
      }
    });
    getCategories().then(res => {
      setCategories(res.data.result || res.data || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!roleRef.current) return;
    offset.current = 0;
    setRequests([]);
    setHasMore(true);
    fetchRequests(true);
  }, [activeStatus, selectedCategory, userRole]);

  const fetchRequests = async (reset = false) => {
    const role = roleRef.current;
    if (!role) return;
    const params = {
      categoryId: selectedCategory || undefined,
      status: activeStatus !== 'ALL' ? activeStatus : undefined,
      limit: LIMIT,
      offset: reset ? 0 : offset.current,
    };
    try {
      const res = role === 'ADMIN' || role === 'STAFF_MANAGER'
        ? await getAdminProductRequests(params)
        : await getStaffProductRequests(params);
      const data = res.data;
      const list: ProductRequest[] = data.result || [];
      const t = data.total ?? list.length;
      setTotal(t);
      setHasMore(list.length === LIMIT && offset.current + list.length < t);
      if (reset) { setRequests(list); offset.current = list.length; }
      else { setRequests(prev => [...prev, ...list]); offset.current += list.length; }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false); setRefreshing(false); setLoadingMore(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true); offset.current = 0; setHasMore(true);
    fetchRequests(true);
  }, [activeStatus, selectedCategory]);

  const onEndReached = () => {
    if (!loadingMore && hasMore) { setLoadingMore(true); fetchRequests(false); }
  };

  const handleCreate = async () => {
    if (!createCategoryId) { setCreateError('Select a category'); return; }
    const validProducts = createProducts.filter(p => p.name.trim());
    if (!validProducts.length) { setCreateError('Add at least one product'); return; }
    setCreateError('');
    setCreateLoading(true);
    try {
      await createProductRequest({
        categoryId: createCategoryId,
        note: createNote || undefined,
        products: validProducts.map(p => ({ name: p.name.trim(), quantity: Number(p.quantity) || 1, notes: p.notes || undefined })),
      });
      setShowCreate(false);
      setCreateCategoryId(''); setCreateNote('');
      setCreateProducts([{ name: '', quantity: '1', notes: '' }]);
      offset.current = 0; setRequests([]); setHasMore(true);
      fetchRequests(true);
    } catch (e: any) {
      setCreateError(e.response?.data?.message || 'Failed to create');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateProductRequestStatus(id, status);
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: status as any } : r));
    } catch (e: any) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProductRequest(id);
      setRequests(prev => prev.filter(r => r.id !== id));
      setTotal(t => t - 1);
    } catch (e: any) {
      console.error(e);
    }
  };

  const isAdmin = userRole === 'ADMIN' || userRole === 'STAFF_MANAGER';

  if (loading) return <View style={globalStyles.loader}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, paddingHorizontal: spacing.lg, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.divider, ...shadow.card }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: colors.accent }} />
          <View>
            <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.black, color: colors.text }}>Product Requests</Text>
            <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>{total} total</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => setShowFilters(!showFilters)} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primaryGlow, justifyContent: 'center', alignItems: 'center' }}>
            <MaterialIcons name="filter-list" size={20} color={showFilters ? colors.primary : colors.textMuted} />
          </TouchableOpacity>
          {!isAdmin && (
            <TouchableOpacity onPress={() => setShowCreate(!showCreate)} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' }}>
              <MaterialIcons name="add" size={20} color={colors.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Status Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.divider }} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: 8, gap: 8 }}>
        {STATUS_TABS.map(s => (
          <TouchableOpacity key={s} onPress={() => setActiveStatus(s)} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: activeStatus === s ? colors.accent : colors.cardAlt, borderWidth: 1, borderColor: activeStatus === s ? colors.accent : colors.border }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: activeStatus === s ? colors.white : colors.textMuted }}>
              {s === 'ALL' ? 'All' : s}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Category Filter */}
      {showFilters && (
        <View style={{ backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
          <Text style={{ fontSize: 11, color: colors.textMuted, paddingHorizontal: spacing.lg, paddingTop: 10, fontWeight: '600' }}>CATEGORY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: 8, gap: 8 }}>
            <TouchableOpacity onPress={() => setSelectedCategory('')} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: !selectedCategory ? colors.primaryLight : colors.cardAlt, borderWidth: 1, borderColor: !selectedCategory ? colors.primary : colors.border }}>
              <Text style={{ fontSize: 12, color: !selectedCategory ? colors.primary : colors.textMuted, fontWeight: '600' }}>All</Text>
            </TouchableOpacity>
            {categories.map(c => (
              <TouchableOpacity key={c.id} onPress={() => setSelectedCategory(selectedCategory === c.id ? '' : c.id)} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: selectedCategory === c.id ? colors.primaryLight : colors.cardAlt, borderWidth: 1, borderColor: selectedCategory === c.id ? colors.primary : colors.border }}>
                <Text style={{ fontSize: 12, color: selectedCategory === c.id ? colors.primary : colors.textMuted, fontWeight: '600' }}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Create Form */}
      {showCreate && (
        <View style={{ backgroundColor: colors.surface, margin: 16, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.accent, ...shadow.card }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15, marginBottom: 12 }}>New Product Request</Text>
          {!!createError && <Text style={{ color: colors.danger, fontSize: 12, marginBottom: 8 }}>{createError}</Text>}

          <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 4 }}>Category *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ gap: 8 }}>
            {categories.map(c => (
              <TouchableOpacity key={c.id} onPress={() => setCreateCategoryId(c.id)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: createCategoryId === c.id ? colors.accent : colors.cardAlt, borderWidth: 1, borderColor: createCategoryId === c.id ? colors.accent : colors.border }}>
                <Text style={{ fontSize: 12, color: createCategoryId === c.id ? colors.white : colors.textMuted, fontWeight: '600' }}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TextInput style={{ backgroundColor: colors.cardAlt, borderRadius: 10, padding: 10, color: colors.text, fontSize: 13, marginBottom: 12, borderWidth: 1, borderColor: colors.border }} placeholder="Note (optional)" placeholderTextColor={colors.textMuted} value={createNote} onChangeText={setCreateNote} />

          <Text style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8, fontWeight: '600' }}>Products *</Text>
          {createProducts.map((p, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 8, alignItems: 'center' }}>
              <TextInput style={{ flex: 3, backgroundColor: colors.cardAlt, borderRadius: 10, padding: 10, color: colors.text, fontSize: 13, borderWidth: 1, borderColor: colors.border }} placeholder="Product name *" placeholderTextColor={colors.textMuted} value={p.name} onChangeText={v => setCreateProducts(prev => prev.map((x, j) => j === i ? { ...x, name: v } : x))} />
              <TextInput style={{ flex: 1, backgroundColor: colors.cardAlt, borderRadius: 10, padding: 10, color: colors.text, fontSize: 13, borderWidth: 1, borderColor: colors.border }} placeholder="Qty" placeholderTextColor={colors.textMuted} value={p.quantity} onChangeText={v => setCreateProducts(prev => prev.map((x, j) => j === i ? { ...x, quantity: v } : x))} keyboardType="numeric" />
              {createProducts.length > 1 && (
                <TouchableOpacity onPress={() => setCreateProducts(prev => prev.filter((_, j) => j !== i))}>
                  <MaterialIcons name="remove-circle-outline" size={22} color={colors.danger} />
                </TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity onPress={() => setCreateProducts(prev => [...prev, { name: '', quantity: '1', notes: '' }])} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 14 }}>
            <MaterialIcons name="add-circle-outline" size={18} color={colors.accent} />
            <Text style={{ color: colors.accent, fontSize: 13, fontWeight: '600' }}>Add Product</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity onPress={() => { setShowCreate(false); setCreateError(''); }} style={{ flex: 1, paddingVertical: 11, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
              <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleCreate} disabled={createLoading} style={{ flex: 2, paddingVertical: 11, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center' }}>
              {createLoading ? <ActivityIndicator color={colors.white} size="small" /> : <Text style={{ color: colors.white, fontWeight: '700' }}>Submit Request</Text>}
            </TouchableOpacity>
          </View>
        </View>
      )}

      <FlatList
        data={requests}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        contentContainerStyle={{ paddingTop: spacing.md, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <View style={{ backgroundColor: colors.surface, marginHorizontal: spacing.lg, marginBottom: spacing.md, borderRadius: borderRadius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadow.card }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>{item.category?.name || 'Unknown Category'}</Text>
                {isAdmin && item.staff && <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{item.staff.email}</Text>}
              </View>
              <StatusBadge status={item.status} />
            </View>

            {item.note && <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8, fontStyle: 'italic' }}>{item.note}</Text>}

            <View style={{ backgroundColor: colors.cardAlt, borderRadius: 8, padding: 10, marginBottom: 8 }}>
              {item.products.map((p, i) => (
                <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                  <Text style={{ fontSize: 13, color: colors.text, flex: 1 }}>{p.name}</Text>
                  <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '700' }}>×{p.quantity}</Text>
                </View>
              ))}
            </View>

            <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: isAdmin ? 10 : 0 }}>
              {new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </Text>

            {/* Admin Actions */}
            {isAdmin && item.status !== 'REMOVED' && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {item.status === 'PENDING' && (
                  <TouchableOpacity onPress={() => handleStatusUpdate(item.id, 'DOWNLOADED')} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#E3F2FD', borderWidth: 1, borderColor: '#1565C0' }}>
                    <Text style={{ fontSize: 12, color: '#1565C0', fontWeight: '600' }}>Mark Downloaded</Text>
                  </TouchableOpacity>
                )}
                {(item.status === 'PENDING' || item.status === 'DOWNLOADED') && (
                  <TouchableOpacity onPress={() => handleStatusUpdate(item.id, 'PURCHASED')} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primary }}>
                    <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '600' }}>Mark Purchased</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleStatusUpdate(item.id, 'REMOVED')} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: colors.dangerLight, borderWidth: 1, borderColor: colors.danger }}>
                  <Text style={{ fontSize: 12, color: colors.danger, fontWeight: '600' }}>Remove</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: '#9E9E9E' }}>
                  <Text style={{ fontSize: 12, color: '#9E9E9E', fontWeight: '600' }}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={globalStyles.emptyContainer}>
            <MaterialIcons name="inbox" size={52} color={colors.textMuted} />
            <Text style={globalStyles.emptyText}>No product requests found</Text>
          </View>
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.accent} style={{ marginVertical: 16 }} /> : null}
      />
    </View>
  );
}
