import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, RefreshControl, ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { getRequisitions, getCategories, getBrands, getMasterBrands, getModels, getStores } from '../api/api';
import { Requisition, FilterOption } from '../types';
import { requisitionStyles as styles, STATUS_COLORS, STOCK_COLORS } from '../styles/requisitions';
import { globalStyles } from '../styles/global';
import { colors, spacing } from '../constants/theme';

const STATUS_TABS = ['ALL', 'PENDING', 'PURCHASED', 'PARTIALLY_PURCHASED', 'REMOVED'];
const STOCK_FILTERS = ['ALL', 'LOW_STOCK', 'OUT_OF_STOCK'];

function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.PENDING;
  return (
    <View style={[styles.statusBadge, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[styles.statusText, { color: c.text }]}>
        {status === 'PARTIALLY_PURCHASED' ? 'PARTIAL' : status}
      </Text>
    </View>
  );
}

function StockBadge({ status }: { status: string }) {
  const c = STOCK_COLORS[status] || { bg: '#F5F5F5', text: '#9E9E9E' };
  return (
    <View style={[styles.metaChip, { backgroundColor: c.bg }]}>
      <MaterialIcons name="inventory-2" size={11} color={c.text} />
      <Text style={[styles.metaText, { color: c.text, fontWeight: '600' }]}>
        {status.replace(/_/g, ' ')}
      </Text>
    </View>
  );
}

function FilterChips({ label, items, selected, onSelect }: {
  label: string;
  items: FilterOption[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <>
      <Text style={{ fontSize: 11, color: colors.textMuted, paddingHorizontal: 16, paddingTop: 10, fontWeight: '600', letterSpacing: 0.5 }}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, !selected && styles.filterChipActive]}
          onPress={() => onSelect('')}
        >
          <Text style={[styles.filterChipText, !selected && styles.filterChipTextActive]}>All</Text>
        </TouchableOpacity>
        {items.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.filterChip, selected === item.id && styles.filterChipActive]}
            onPress={() => onSelect(selected === item.id ? '' : item.id)}
          >
            <Text style={[styles.filterChipText, selected === item.id && styles.filterChipTextActive]}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </>
  );
}

function RequisitionCard({ item, onPress }: { item: Requisition; onPress: () => void }) {
  const date = new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.product?.name || '—'}</Text>
        <StatusBadge status={item.status} />
      </View>
      <View style={styles.cardMeta}>
        {item.category?.name && (
          <View style={styles.metaChip}>
            <MaterialIcons name="category" size={11} color={colors.textMuted} />
            <Text style={styles.metaText}>{item.category.name}</Text>
          </View>
        )}
        {item.brand?.name && (
          <View style={styles.metaChip}>
            <MaterialIcons name="label" size={11} color={colors.textMuted} />
            <Text style={styles.metaText}>{item.brand.name}</Text>
          </View>
        )}
        {item.model?.name && (
          <View style={styles.metaChip}>
            <MaterialIcons name="phone-android" size={11} color={colors.textMuted} />
            <Text style={styles.metaText}>{item.model.name}</Text>
          </View>
        )}
        <StockBadge status={item.stockStatus} />
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardDate}>{date}</Text>
        <View style={styles.qtyBadge}>
          <Text style={styles.qtyText}>Need: {item.requiredQuantity} | Stock: {item.currentStock}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function RequisitionsScreen({ navigation }: any) {
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [userRole, setUserRole] = useState('');

  // Filters state
  const [activeStatus, setActiveStatus] = useState('ALL');
  const [activeStock, setActiveStock] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedMasterBrand, setSelectedMasterBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedStore, setSelectedStore] = useState('');

  // Filter options
  const [categories, setCategories] = useState<FilterOption[]>([]);
  const [brands, setBrands] = useState<FilterOption[]>([]);
  const [masterBrands, setMasterBrands] = useState<FilterOption[]>([]);
  const [models, setModels] = useState<FilterOption[]>([]);
  const [stores, setStores] = useState<FilterOption[]>([]);

  const offset = useRef(0);
  const storeIdRef = useRef('');
  const LIMIT = 20;

  useEffect(() => { init(); }, []);

  useEffect(() => {
    if (!storeIdRef.current) return;
    offset.current = 0;
    setRequisitions([]);
    setHasMore(true);
    fetchRequisitions(true);
  }, [activeStatus, activeStock, selectedCategory, selectedBrand, selectedMasterBrand, selectedModel, selectedStore]);

  const init = async () => {
    try {
      const user = await AsyncStorage.getItem('reqUser');
      let sid = '';
      let role = '';
      if (user) {
        const parsed = JSON.parse(user);
        sid = parsed.storeId || '';
        role = parsed.roles || '';
        setUserRole(role);
      }
      storeIdRef.current = sid;
      if (sid) setSelectedStore(sid);

      // Load all filter options in parallel
      const [catRes, brandRes, mbRes, modelRes, storeRes] = await Promise.allSettled([
        getCategories(),
        getBrands(),
        getMasterBrands(),
        getModels(),
        getStores(),
      ]);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data?.result || []);
      if (brandRes.status === 'fulfilled') setBrands(brandRes.value.data?.result || []);
      if (mbRes.status === 'fulfilled') setMasterBrands(mbRes.value.data?.result || []);
      if (modelRes.status === 'fulfilled') setModels(modelRes.value.data?.result || []);
      if (storeRes.status === 'fulfilled') setStores(storeRes.value.data?.result || []);
      
      // Fetch requisitions after init if storeId is available
      if (sid) {
        try {
          const res = await getRequisitions({
            storeId: sid,
            status: activeStatus !== 'ALL' ? activeStatus : undefined,
            stockStatus: activeStock !== 'ALL' ? activeStock : undefined,
            categoryId: selectedCategory || undefined,
            brandId: selectedBrand || undefined,
            masterBrandId: selectedMasterBrand || undefined,
            modelId: selectedModel || undefined,
            limit: LIMIT,
            offset: 0,
          });
          const data = res.data;
          const list: Requisition[] = data.result || [];
          const t: number = data.total ?? list.length;
          setTotal(t);
          setRequisitions(list);
          offset.current = list.length;
          setHasMore(list.length === LIMIT && list.length < t);
        } catch (e) {
          console.error('Initial fetch error:', e);
        } finally {
          setLoading(false);
        }
      } else {
        console.warn('No storeId found in user data:', user);
        setLoading(false);
      }
    } catch (e) {
      console.error('Init error:', e);
      setLoading(false);
    }
  };

  const fetchRequisitions = async (reset = false) => {
    const sid = selectedStore || storeIdRef.current;
    if (!sid) return;
    try {
      const res = await getRequisitions({
        storeId: sid,
        status: activeStatus !== 'ALL' ? activeStatus : undefined,
        stockStatus: activeStock !== 'ALL' ? activeStock : undefined,
        categoryId: selectedCategory || undefined,
        brandId: selectedBrand || undefined,
        masterBrandId: selectedMasterBrand || undefined,
        modelId: selectedModel || undefined,
        limit: LIMIT,
        offset: reset ? 0 : offset.current,
      });
      const data = res.data;
      const list: Requisition[] = data.result || [];
      const t: number = data.total ?? list.length;
      setTotal(t);
      setHasMore(list.length === LIMIT && offset.current + list.length < t);
      if (reset) { setRequisitions(list); offset.current = list.length; }
      else { setRequisitions(prev => [...prev, ...list]); offset.current += list.length; }
    } catch (e) {
      console.error('Fetch error:', e);
    } finally {
      setLoading(false); setRefreshing(false); setLoadingMore(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true); offset.current = 0; setHasMore(true);
    fetchRequisitions(true);
  }, [activeStatus, activeStock, selectedCategory, selectedBrand, selectedMasterBrand, selectedModel, selectedStore]);

  const onEndReached = () => {
    if (!loadingMore && hasMore) { setLoadingMore(true); fetchRequisitions(false); }
  };

  const clearFilters = () => {
    setSelectedCategory(''); setSelectedBrand('');
    setSelectedMasterBrand(''); setSelectedModel('');
    setActiveStock('ALL');
  };

  const hasActiveFilters = selectedCategory || selectedBrand || selectedMasterBrand || selectedModel || activeStock !== 'ALL';

  const filtered = search.trim()
    ? requisitions.filter(r => (r.product?.name || '').toLowerCase().includes(search.toLowerCase()))
    : requisitions;

  const counts = {
    pending: requisitions.filter(r => r.status === 'PENDING').length,
    outOfStock: requisitions.filter(r => r.stockStatus === 'OUT_OF_STOCK').length,
    lowStock: requisitions.filter(r => r.stockStatus === 'LOW_STOCK').length,
  };

  const isAdmin = userRole === 'ADMIN' || userRole === 'STAFF_MANAGER';

  if (loading) return <View style={globalStyles.loader}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleBar} />
          <View>
            <Text style={styles.headerTitle}>Requisitions</Text>
            <Text style={styles.headerSubtitle}>{total} total items</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          {hasActiveFilters && (
            <TouchableOpacity style={[styles.headerIconBtn, { backgroundColor: colors.warningLight }]} onPress={clearFilters}>
              <MaterialIcons name="filter-alt-off" size={18} color={colors.warning} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.headerIconBtn, showFilters && { backgroundColor: colors.primaryLight }]} onPress={() => setShowFilters(!showFilters)}>
            <MaterialIcons name="filter-list" size={20} color={showFilters ? colors.primary : colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => navigation.navigate('Report')}>
            <MaterialIcons name="bar-chart" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <MaterialIcons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <MaterialIcons name="close" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Summary */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{total}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.warning }]}>{counts.pending}</Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.danger }]}>{counts.outOfStock}</Text>
          <Text style={styles.summaryLabel}>Out of Stock</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.warning }]}>{counts.lowStock}</Text>
          <Text style={styles.summaryLabel}>Low Stock</Text>
        </View>
      </View>

      {/* Status Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.divider }} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: 8, gap: 6 }}>
        {STATUS_TABS.map(s => (
          <TouchableOpacity
            key={s}
            style={[styles.statusTab, activeStatus === s && styles.statusTabActive, { paddingHorizontal: 14 }]}
            onPress={() => setActiveStatus(s)}
          >
            <Text style={[styles.statusTabText, activeStatus === s && styles.statusTabTextActive]}>
              {s === 'ALL' ? 'All' : s === 'PARTIALLY_PURCHASED' ? 'Partial' : s.charAt(0) + s.slice(1).toLowerCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Filter Panel */}
      {showFilters && (
        <View style={{ backgroundColor: colors.surface, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
          {/* Store selector — admin only */}
          {isAdmin && stores.length > 0 && (
            <FilterChips
              label="STORE"
              items={stores}
              selected={selectedStore}
              onSelect={v => { setSelectedStore(v); storeIdRef.current = v; }}
            />
          )}
          <FilterChips label="STOCK STATUS" items={STOCK_FILTERS.slice(1).map(s => ({ id: s, name: s.replace(/_/g, ' ') }))} selected={activeStock === 'ALL' ? '' : activeStock} onSelect={v => setActiveStock(v || 'ALL')} />
          <FilterChips label="CATEGORY" items={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
          <FilterChips label="BRAND" items={brands} selected={selectedBrand} onSelect={setSelectedBrand} />
          <FilterChips label="MASTER BRAND" items={masterBrands} selected={selectedMasterBrand} onSelect={setSelectedMasterBrand} />
          <FilterChips label="MODEL" items={models} selected={selectedModel} onSelect={setSelectedModel} />
        </View>
      )}

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <RequisitionCard item={item} onPress={() => navigation.navigate('RequisitionDetail', { id: item.id })} />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <View style={globalStyles.emptyContainer}>
            <MaterialIcons name="inbox" size={52} color={colors.textMuted} />
            <Text style={globalStyles.emptyText}>No requisitions found</Text>
          </View>
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} /> : null}
      />
    </View>
  );
}
