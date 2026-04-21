import { API_URL } from '../config';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function AuthForm({ mode, role, onBack, onSubmit }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  const isLogin = mode === 'login';
  const roleDisplay = role === 'partner' ? t('role.partner_title') : t('role.user_title');

  const handleAuth = async () => {
    if (!email || !password || (!isLogin && !name)) {
      alert(t('auth.error_required'));
      return;
    }
    if (password.length < 6) {
      alert(t('auth.error_short_password'));
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      alert(t('auth.error_password_mismatch'));
      return;
    }

    const endpoint = isLogin ? `${API_URL}/auth/login` : `${API_URL}/auth/signup`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.detail || data.error || t('auth.error_network'));
        return;
      }
      if (!data.user) {
        alert(t('auth.error_network'));
        return;
      }
      onSubmit(data.user);
    } catch (err) {
      alert(t('auth.error_network'));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topNav}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color={colors.on_surface} />
          </TouchableOpacity>
          <Text style={styles.topNavTitle}>{t('auth.step')}</Text>
          <View style={{ width: 48 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={typography.headline}>
            {isLogin ? t('auth.welcome_back') : t('auth.create_account')}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin 
              ? t('auth.login_portal', { role: roleDisplay })
              : t('auth.signup_portal', { role: roleDisplay })}
          </Text>

          <View style={styles.formContainer}>
            {!isLogin && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>{t('auth.name')}</Text>
                <TextInput 
                  style={styles.input}
                  placeholder={t('auth.placeholder_name')}
                  placeholderTextColor={colors.outline_variant}
                  value={name}
                  onChangeText={setName}
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('auth.email')}</Text>
              <TextInput 
                style={styles.input}
                placeholder={t('auth.placeholder_email')}
                placeholderTextColor={colors.outline_variant}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('auth.password')}</Text>
              <TextInput 
                style={styles.input}
                placeholder={t('auth.placeholder_password')}
                placeholderTextColor={colors.outline_variant}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {!isLogin && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>{t('auth.confirm_password')}</Text>
                <TextInput 
                  style={styles.input}
                  placeholder={t('auth.placeholder_password')}
                  placeholderTextColor={colors.outline_variant}
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>
            )}

            {isLogin && (
              <TouchableOpacity style={styles.forgotBtn}>
                <Text style={styles.forgotText}>{t('auth.forgot_password')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        <View style={styles.bottomNav}>
          <TouchableOpacity 
            style={styles.primaryBtn} 
            activeOpacity={0.8}
            onPress={handleAuth}
          >
            <Text style={styles.primaryBtnText}>
              {isLogin 
                ? t('auth.login_as', { role: roleDisplay })
                : t('auth.signup_as', { role: roleDisplay })}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface_container,
  },
  backBtn: {
    width: 48,
    height: 48,
    justifyContent: 'center',
  },
  topNavTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.outline,
  },
  scrollContent: {
    padding: 32,
    flexGrow: 1,
  },
  subtitle: {
    fontSize: 16,
    color: colors.on_surface_variant,
    marginTop: 8,
    marginBottom: 40,
  },
  formContainer: {
    gap: 24,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.on_surface,
    marginLeft: 4,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: colors.on_surface,
  },
  forgotBtn: {
    alignSelf: 'flex-start',
    marginTop: -8,
  },
  forgotText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  bottomNav: {
    paddingHorizontal: 32,
    paddingVertical: 24,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.surface_container_low,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});
