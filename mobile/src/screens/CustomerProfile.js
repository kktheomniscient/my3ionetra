import { API_URL } from '../config';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function CustomerProfile({ userId, onBack }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    gotra: '',
    nakshatra: '',
    birthday: '',
    sankalp: ''
  });

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/profiles/${userId}`);
      const data = await response.json();
      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const response = await fetch(`${API_URL}/profiles/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (response.ok) {
        Alert.alert(t('common.success'), t('profile.update_success'), [
          { text: t('common.ok'), onPress: () => onBack() }
        ]);
      } else {
        Alert.alert(t('common.error'), t('profile.update_error'));
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert(t('common.error'), t('auth.error_network'));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.on_surface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('common.profile')}</Text>
        <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={updating}>
          {updating ? <ActivityIndicator size="small" color={colors.primary} /> : <Text style={styles.saveBtnText}>{t('common.save')}</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person-circle" size={80} color={colors.primary} />
          <Text style={typography.headline}>{profile.name || "User"}</Text>
          <Text style={styles.emailText}>{profile.email}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.basic_info')}</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('profile.full_name')}</Text>
            <TextInput 
              style={styles.input}
              value={profile.name}
              onChangeText={(t_text) => setProfile({...profile, name: t_text})}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('profile.phone_number')}</Text>
            <TextInput 
              style={styles.input}
              value={profile.phone}
              onChangeText={(t_text) => setProfile({...profile, phone: t_text})}
              placeholder="+91 XXXXXXXXXX"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.astrological_section')}</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('profile.gotra')}</Text>
            <TextInput 
              style={styles.input}
              value={profile.gotra}
              onChangeText={(t_text) => setProfile({...profile, gotra: t_text})}
              placeholder="e.g. Kashyap"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('profile.nakshatra')}</Text>
            <TextInput 
              style={styles.input}
              value={profile.nakshatra}
              onChangeText={(t_text) => setProfile({...profile, nakshatra: t_text})}
              placeholder="e.g. Rohini"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('profile.birthday')}</Text>
            <TextInput 
              style={styles.input}
              value={profile.birthday}
              onChangeText={(t_text) => setProfile({...profile, birthday: t_text})}
              placeholder="DD/MM/YYYY"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('profile.generic_sankalp')}</Text>
            <TextInput 
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={profile.sankalp}
              onChangeText={(t_text) => setProfile({...profile, sankalp: t_text})}
              multiline
              placeholder={t('profile.sankalp_placeholder')}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.surface_container },
  backBtn: { width: 48, height: 48, justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: colors.on_surface },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  saveBtnText: { color: colors.primary, fontWeight: 'bold', fontSize: 14 },
  content: { padding: 24 },
  avatarContainer: { alignItems: 'center', marginBottom: 32 },
  emailText: { color: colors.on_surface_variant, fontSize: 14, marginTop: 4 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.primary, marginBottom: 16 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, color: colors.on_surface_variant, marginBottom: 8, fontWeight: '500' },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.surface_container, borderRadius: 12, padding: 12, fontSize: 16, color: colors.on_surface }
});

