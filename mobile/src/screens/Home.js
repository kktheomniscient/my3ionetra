import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function Home({ onNavigate }) {
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Decorative top shape matching the sanctuary design */}
      <View style={styles.decorativeTop} />

      <View style={styles.content}>
        <Text style={styles.brand}>3i Onetra</Text>
        <Text style={typography.headline}>{t('home.headline')}</Text>
        <Text style={styles.subtitle}>
          {t('home.subtitle')}
        </Text>
      </View>

      <View style={styles.bottomSection}>
        <TouchableOpacity 
          style={styles.primaryBtn} 
          onPress={() => onNavigate('login')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryBtnText}>{t('home.login')}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryBtn} 
          onPress={() => onNavigate('signup')}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryBtnText}>{t('home.signup')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  decorativeTop: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.primary_container,
    opacity: 0.1,
  },
  content: {
    padding: 32,
    marginTop: 80,
  },
  brand: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.on_surface_variant,
    marginTop: 16,
    lineHeight: 24,
  },
  bottomSection: {
    padding: 32,
    paddingBottom: 24,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 4,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryBtn: {
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.surface_container,
  },
  secondaryBtnText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  }
});
