import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function RoleSelect({ onSelect, onBack }) {
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Ionicons name="arrow-back" size={24} color={colors.on_surface} />
      </TouchableOpacity>

      <Text style={styles.step}>{t('role.step')}</Text>
      <Text style={typography.headline}>{t('role.title')}</Text>
      <Text style={styles.subtitle}>{t('role.subtitle')}</Text>

      <View style={styles.optionsContainer}>
        
        {/* Partner Button */}
        <TouchableOpacity 
          style={styles.roleCard}
          onPress={() => onSelect('partner')}
          activeOpacity={0.8}
        >
          <View style={[styles.iconContainer, { backgroundColor: colors.primary_container + '20' }]}>
            <Ionicons name="home" size={32} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{t('role.partner_title')}</Text>
            <Text style={styles.cardDesc}>{t('role.partner_desc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.outline_variant} />
        </TouchableOpacity>

        {/* User Button */}
        <TouchableOpacity 
          style={styles.roleCard}
          onPress={() => onSelect('user')}
          activeOpacity={0.8}
        >
          <View style={[styles.iconContainer, { backgroundColor: colors.secondary_container + '20' }]}>
            <Ionicons name="person" size={32} color={colors.secondary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{t('role.user_title')}</Text>
            <Text style={styles.cardDesc}>{t('role.user_desc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.outline_variant} />
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 24,
  },
  backBtn: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    marginBottom: 20,
  },
  step: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.outline,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: colors.on_surface_variant,
    marginTop: 12,
    marginBottom: 40,
    lineHeight: 24,
  },
  optionsContainer: {
    gap: 16,
  },
  roleCard: {
    backgroundColor: colors.surface,
    padding: 24,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: colors.on_surface,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.on_surface,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 14,
    color: colors.on_surface_variant,
    lineHeight: 20,
  }
});
