import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { CommonActions } from '@react-navigation/native';
import { AuthUser } from '../types';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadow, createShadow } from '../constants/theme';
import { globalStyles } from '../styles/global';
import { logout } from '../api/api';

export default function ProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('reqUser').then(u => { if (u) setUser(JSON.parse(u)); });
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } catch (_) {
      // proceed even if server call fails
    }
    await AsyncStorage.multiRemove(['reqToken', 'reqRefreshToken', 'reqUser']);
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
  };

  const initials = user?.email?.substring(0, 2).toUpperCase() || 'RK';
  const roleColor = user?.roles === 'ADMIN' ? colors.accent : colors.primary;

  return (
    <ScrollView style={globalStyles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: colors.surface, paddingHorizontal: spacing.lg,
        paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.divider,
        ...shadow.card,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: colors.primaryBright }} />
          <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.black, color: colors.text }}>My Account</Text>
        </View>
        <TouchableOpacity
          style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.dangerLight, borderWidth: 1, borderColor: 'rgba(229,57,53,0.2)', justifyContent: 'center', alignItems: 'center' }}
          onPress={() => setConfirmLogout(true)}
        >
          <MaterialIcons name="logout" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>

      {/* Cover */}
      <View style={{ height: 120, backgroundColor: colors.primary }} />

      {/* Avatar */}
      <View style={{ alignItems: 'center', marginTop: -44, marginBottom: spacing.sm }}>
        <View style={{
          width: 88, height: 88, borderRadius: 44,
          backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center',
          borderWidth: 3, borderColor: colors.primaryBright,
          ...createShadow({
            shadowColor: colors.primaryBright,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 14,
            elevation: 8,
          }),
        }}>
          <Text style={{ fontSize: fontSize.xxl, fontWeight: fontWeight.black, color: colors.primary }}>{initials}</Text>
        </View>
      </View>

      <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text, textAlign: 'center' }}>
        {user?.email || 'User'}
      </Text>

      {/* Role Badge */}
      <View style={{ alignItems: 'center', marginTop: spacing.sm, marginBottom: spacing.lg }}>
        <View style={{ backgroundColor: roleColor + '18', borderRadius: borderRadius.full, paddingHorizontal: spacing.lg, paddingVertical: 5, borderWidth: 1, borderColor: roleColor + '44' }}>
          <Text style={{ color: roleColor, fontWeight: fontWeight.black, fontSize: fontSize.sm, letterSpacing: 1 }}>{user?.roles || 'STAFF'}</Text>
        </View>
      </View>

      {/* Logout confirm inline banner */}
      {confirmLogout && (
        <View style={{
          backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#ef4444',
          borderRadius: 10, padding: 14, marginHorizontal: spacing.lg, marginBottom: spacing.md,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <MaterialIcons name="logout" size={18} color="#ef4444" />
            <Text style={{ color: '#ef4444', fontWeight: '700', marginLeft: 6 }}>Confirm Logout</Text>
          </View>
          <Text style={{ color: '#94a3b8', fontSize: 13, marginBottom: 12 }}>
            Are you sure you want to logout? Your session will be revoked.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              onPress={() => setConfirmLogout(false)}
              style={{ flex: 1, paddingVertical: 9, borderRadius: 8, borderWidth: 1, borderColor: '#475569', alignItems: 'center' }}
            >
              <Text style={{ color: '#94a3b8', fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleLogout}
              disabled={loggingOut}
              style={{ flex: 1, paddingVertical: 9, borderRadius: 8, backgroundColor: '#ef4444', alignItems: 'center' }}
            >
              {loggingOut
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={{ color: '#fff', fontWeight: '700' }}>Logout</Text>
              }
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Info */}
      <View style={{ backgroundColor: colors.surface, marginHorizontal: spacing.lg, borderRadius: borderRadius.xl, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border, ...shadow.card }}>
        <Text style={{ fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.md }}>Account Information</Text>
        {[
          { label: 'Email', value: user?.email },
          { label: 'Role', value: user?.roles },
          { label: 'Store', value: user?.storeName },
          { label: 'User ID', value: user?.id },
        ].map(({ label, value }) => (
          <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>{label}</Text>
            <Text style={{ fontSize: fontSize.sm, color: colors.text, fontWeight: fontWeight.medium, flex: 1, textAlign: 'right' }} numberOfLines={1}>{value || '—'}</Text>
          </View>
        ))}
      </View>

      {/* Quick Links */}
      <View style={{ backgroundColor: colors.surface, marginHorizontal: spacing.lg, borderRadius: borderRadius.xl, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border, ...shadow.card }}>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider }}
          onPress={() => navigation.navigate('RequisitionsTab')}
        >
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: 'rgba(0,153,204,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md }}>
            <MaterialIcons name="list-alt" size={20} color={colors.primary} />
          </View>
          <Text style={{ flex: 1, fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.medium }}>Requisitions</Text>
          <MaterialIcons name="chevron-right" size={22} color={colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md }}
          onPress={() => navigation.navigate('Report')}
        >
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.successLight, borderWidth: 1, borderColor: 'rgba(0,137,123,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md }}>
            <MaterialIcons name="bar-chart" size={20} color={colors.success} />
          </View>
          <Text style={{ flex: 1, fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.medium }}>Purchase Report</Text>
          <MaterialIcons name="chevron-right" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity
        style={{ backgroundColor: colors.dangerLight, borderRadius: borderRadius.xl, padding: spacing.md, alignItems: 'center', marginHorizontal: spacing.lg, marginBottom: spacing.xxxl, borderWidth: 1, borderColor: 'rgba(229,57,53,0.2)' }}
        onPress={() => setConfirmLogout(true)}
        activeOpacity={0.85}
      >
        <Text style={{ color: colors.danger, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}