import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Animated, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { staffLogin, adminLogin, revokeAndLogin, revokeAndLoginStaff } from '../api/api';
import { loginStyles as styles } from '../styles/login';
import { colors } from '../constants/theme';

export default function LoginScreen({ navigation }: any) {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginIdFocused, setLoginIdFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [isAdmin, setIsAdmin] = useState(true);
  const [error, setError] = useState('');
  const [sessionConflict, setSessionConflict] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const saveAndNavigate = async (data: any) => {
    const { accessToken, refreshToken, roles, storeId, storeName } = data;
    await AsyncStorage.setItem('reqToken', accessToken);
    await AsyncStorage.setItem('reqRefreshToken', refreshToken);
    await AsyncStorage.setItem('reqUser', JSON.stringify({ roles, storeId, storeName }));
    navigation.replace('Main');
  };

  const handleLogin = async () => {
    if (!loginId.trim() || !password.trim()) {
      setError(`Please enter ${isAdmin ? 'login ID' : 'email'} and password`);
      return;
    }
    setError('');
    setSessionConflict(false);
    setLoading(true);
    try {
      const res = isAdmin
        ? await adminLogin(loginId.trim(), password)
        : await staffLogin(loginId.trim(), password);
      await saveAndNavigate(res.data);
    } catch (err: any) {
      setLoading(false);
      const code = err.response?.data?.code;
      if (code === 'ACTIVE_SESSION_EXISTS') {
        setSessionConflict(true);
      } else {
        setError(err.response?.data?.message || 'Invalid credentials');
      }
    }
  };

  const handleRevokeAndLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = isAdmin
        ? await revokeAndLogin(loginId.trim(), password)
        : await revokeAndLoginStaff(loginId.trim(), password);
      await saveAndNavigate(res.data);
    } catch (e: any) {
      setLoading(false);
      setError(e.response?.data?.message || 'Something went wrong');
      setSessionConflict(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.bgGradient1} />
      <View style={styles.bgGradient2} />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={{ position: 'relative' }}>
              <View style={styles.logoGlow} />
              <View style={styles.logoCircle}>
                <MaterialIcons name="inventory" size={44} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.brandName}>
              Rk<Text style={styles.brandAccent}>World</Text>
            </Text>
            <Text style={styles.brandTagline}>Requisition Manager</Text>
          </View>

          {/* Form */}
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>Welcome Back</Text>
            <Text style={styles.formSubtitle}>Sign in to manage purchase requisitions</Text>

            {/* Role Toggle */}
            <View style={{ flexDirection: 'row', marginBottom: 20, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: colors.primary }}>
              <TouchableOpacity
                onPress={() => { setIsAdmin(true); setLoginId(''); setError(''); setSessionConflict(false); }}
                style={{ flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: isAdmin ? colors.primary : 'transparent' }}
              >
                <Text style={{ color: isAdmin ? colors.white : colors.primary, fontWeight: '600' }}>Admin</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => { setIsAdmin(false); setLoginId(''); setError(''); setSessionConflict(false); }}
                style={{ flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: !isAdmin ? colors.primary : 'transparent' }}
              >
                <Text style={{ color: !isAdmin ? colors.white : colors.primary, fontWeight: '600' }}>Staff</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <View style={[styles.inputField, loginIdFocused && styles.inputFieldFocused]}>
                <MaterialIcons name={isAdmin ? 'badge' : 'email'} size={20} color={loginIdFocused ? colors.primary : colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder={isAdmin ? 'Login ID' : 'Email address'}
                  placeholderTextColor={colors.textMuted}
                  value={loginId}
                  onChangeText={setLoginId}
                  keyboardType={isAdmin ? 'default' : 'email-address'}
                  autoCapitalize="none"
                  onFocus={() => setLoginIdFocused(true)}
                  onBlur={() => setLoginIdFocused(false)}
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <View style={[styles.inputField, passFocused && styles.inputFieldFocused]}>
                <MaterialIcons name="lock" size={20} color={passFocused ? colors.primary : colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  onFocus={() => setPassFocused(true)}
                  onBlur={() => setPassFocused(false)}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <MaterialIcons name={showPassword ? 'visibility-off' : 'visibility'} size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Error message */}
            {!!error && (
              <Text style={{ color: '#ef4444', fontSize: 13, marginBottom: 10, textAlign: 'center' }}>
                {error}
              </Text>
            )}

            {/* Session conflict inline banner */}
            {sessionConflict && (
              <View style={{
                backgroundColor: '#1e293b',
                borderWidth: 1,
                borderColor: '#f59e0b',
                borderRadius: 10,
                padding: 14,
                marginBottom: 14,
              }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <MaterialIcons name="warning" size={18} color="#f59e0b" />
                  <Text style={{ color: '#f59e0b', fontWeight: '700', marginLeft: 6 }}>Active Session Detected</Text>
                </View>
                <Text style={{ color: '#94a3b8', fontSize: 13, marginBottom: 12 }}>
                  You already have an active session on another device. Do you want to revoke it and login here?
                </Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    onPress={() => setSessionConflict(false)}
                    style={{ flex: 1, paddingVertical: 9, borderRadius: 8, borderWidth: 1, borderColor: '#475569', alignItems: 'center' }}
                  >
                    <Text style={{ color: '#94a3b8', fontWeight: '600' }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleRevokeAndLogin}
                    disabled={loading}
                    style={{ flex: 1, paddingVertical: 9, borderRadius: 8, backgroundColor: '#f59e0b', alignItems: 'center' }}
                  >
                    {loading
                      ? <ActivityIndicator color="#000" size="small" />
                      : <Text style={{ color: '#000', fontWeight: '700' }}>Login Here</Text>
                    }
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {!sessionConflict && (
              <TouchableOpacity
                style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color={colors.white} />
                  : <Text style={styles.loginButtonText}>Sign In</Text>
                }
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>Access for</Text>
            <View style={styles.rolePill}><Text style={styles.rolePillText}>ADMIN</Text></View>
            <Text style={styles.roleBadgeText}>&</Text>
            <View style={styles.rolePill}><Text style={styles.rolePillText}>STAFF</Text></View>
          </View>

        </Animated.View>
      </ScrollView>
    </View>
  );
}
