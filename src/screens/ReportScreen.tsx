import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, TextInput, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { getPurchasedReport } from '../api/api';
import { Requisition } from '../types';
import { reportStyles as styles } from '../styles/report';
import { globalStyles } from '../styles/global';
import { colors } from '../constants/theme';

export default function ReportScreen({ navigation }: any) {
  const [report, setReport] = useState<Requisition[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const storeIdRef = useRef('');
  const offset = useRef(0);
  const LIMIT = 20;

  useEffect(() => {
    AsyncStorage.getItem('reqUser').then(u => {
      if (u) {
        const sid = JSON.parse(u).storeId || '';
        storeIdRef.current = sid;
        fetchReport(sid, '', '', true);
      }
    });
  }, []);

  const fetchReport = async (sid: string, start: string, end: string, reset = false) => {
    if (!sid) return;
    try {
      const res = await getPurchasedReport({
        storeId: sid,
        startDate: start || undefined,
        endDate: end || undefined,
        limit: LIMIT,
        offset: reset ? 0 : offset.current,
      });
      const data = res.data;
      const list: Requisition[] = data.result || [];
      const t = data.total ?? list.length;
      setTotal(t);
      setHasMore(list.length === LIMIT && offset.current + list.length < t);
      if (reset) { setReport(list); offset.current = list.length; }
      else { setReport(prev => [...prev, ...list]); offset.current += list.length; }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false); setRefreshing(false); setLoadingMore(false);
    }
  };

  const applyFilter = () => {
    offset.current = 0; setReport([]); setHasMore(true); setLoading(true);
    fetchReport(storeIdRef.current, startDate, endDate, true);
  };

  const onRefresh = () => {
    setRefreshing(true); offset.current = 0;
    fetchReport(storeIdRef.current, startDate, endDate, true);
  };

  const onEndReached = () => {
    if (!loadingMore && hasMore) {
      setLoadingMore(true);
      fetchReport(storeIdRef.current, startDate, endDate, false);
    }
  };

  if (loading) return <View style={globalStyles.loader}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Purchase Report</Text>
        <Text style={{ color: colors.textMuted, fontSize: 12, marginLeft: 'auto' }}>{total} records</Text>
      </View>

      <View style={styles.filterBar}>
        <View style={styles.filterRow}>
          <TextInput style={styles.dateInput} placeholder="Start (YYYY-MM-DD)" placeholderTextColor={colors.textMuted} value={startDate} onChangeText={setStartDate} />
          <TextInput style={styles.dateInput} placeholder="End (YYYY-MM-DD)" placeholderTextColor={colors.textMuted} value={endDate} onChangeText={setEndDate} />
        </View>
        <TouchableOpacity style={styles.applyBtn} onPress={applyFilter}>
          <Text style={styles.applyBtnText}>Apply</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={report}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const totalCost = item.purchasedQuantity && item.pricePerUnit
            ? (Number(item.purchasedQuantity) * Number(item.pricePerUnit)).toLocaleString('en-IN')
            : '—';
          return (
            <View style={styles.reportCard}>
              <View style={styles.reportCardHeader}>
                <Text style={styles.reportProductName} numberOfLines={2}>{item.product?.name || '—'}</Text>
                <View style={styles.totalCostBadge}>
                  <Text style={styles.totalCostText}>₹{totalCost}</Text>
                </View>
              </View>
              <View style={styles.reportMeta}>
                {item.category?.name && (
                  <View style={styles.metaItem}>
                    <MaterialIcons name="category" size={12} color={colors.textMuted} />
                    <Text style={styles.metaText}>{item.category.name}</Text>
                  </View>
                )}
                <View style={styles.metaItem}>
                  <MaterialIcons name="inventory-2" size={12} color={colors.textMuted} />
                  <Text style={styles.metaText}>Qty: {item.purchasedQuantity ?? '—'}</Text>
                </View>
                <View style={styles.metaItem}>
                  <MaterialIcons name="currency-rupee" size={12} color={colors.textMuted} />
                  <Text style={styles.metaText}>₹{item.pricePerUnit ?? '—'}/unit</Text>
                </View>
                <View style={styles.metaItem}>
                  <MaterialIcons name="calendar-today" size={12} color={colors.textMuted} />
                  <Text style={styles.metaText}>{new Date(item.updatedAt).toLocaleDateString('en-IN')}</Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={globalStyles.emptyContainer}>
            <MaterialIcons name="bar-chart" size={52} color={colors.textMuted} />
            <Text style={globalStyles.emptyText}>No purchase records found</Text>
          </View>
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} /> : null}
      />
    </View>
  );
}
