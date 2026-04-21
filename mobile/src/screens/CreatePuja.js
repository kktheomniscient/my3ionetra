import { API_URL } from '../config';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function CreatePuja({ userId, onBack, onCreate }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [sankalpName, setSankalpName] = useState('');   // whose puja
  const [sankalpReason, setSankalpReason] = useState(''); // reason/intention
  const [date, setDate] = useState('10 Apr 2026');
  const [time, setTime] = useState('09:00 AM');
  const [gotra, setGotra] = useState('');
  const [nakshatra, setNakshatra] = useState('');
  const [birthday, setBirthday] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    if (!sankalpName.trim()) { alert('Please enter the name for Sankalp.'); return; }
    setLoading(true);

    // Combine into a single sankalp string stored in DB
    const sankalpText = `${sankalpName.trim()} — ${sankalpReason.trim() || 'For well-being and prosperity'}`;

    const newPuja = {
      customer_id: userId,
      name: name,
      puja_type: name,
      scheduled_at: `${date} ${time}`,
      gotra: gotra,
      sankalp: sankalpText,
      nakshatra: nakshatra,
      birthday: birthday,
    };

    try {
      const response = await fetch(`${API_URL}/pujas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPuja)
      });
      const data = await response.json();
      if (response.ok) {
        onCreate(data);
      } else {
        alert(t('common.error') + ": " + (data.detail || "Unknown error"));
      }
    } catch (error) {
      console.error("Error creating puja:", error);
      alert(t('auth.error_network'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color={colors.on_surface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('create_puja.title')}</Text>
          <View style={{ width: 48 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={typography.headline}>{t('create_puja.headline')}</Text>
          <Text style={styles.subtitle}>{t('create_puja.subtitle')}</Text>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('create_puja.puja_type')}</Text>
              <TextInput 
                style={styles.input}
                placeholder={t('create_puja.puja_type_placeholder')}
                placeholderTextColor={colors.outline_variant}
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Sankalp — Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Ramesh Kumar (whose puja this is)"
                placeholderTextColor={colors.outline_variant}
                value={sankalpName}
                onChangeText={setSankalpName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Sankalp — Reason for Puja</Text>
              <TextInput
                style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
                placeholder="e.g. For health, prosperity and removal of obstacles"
                placeholderTextColor={colors.outline_variant}
                multiline
                value={sankalpReason}
                onChangeText={setSankalpReason}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>{t('create_puja.gotra')}</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="e.g. Kashyap"
                  placeholderTextColor={colors.outline_variant}
                  value={gotra}
                  onChangeText={setGotra}
                />
              </View>
              <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>{t('create_puja.nakshatra')}</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="e.g. Rohini"
                  placeholderTextColor={colors.outline_variant}
                  value={nakshatra}
                  onChangeText={setNakshatra}
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('create_puja.birthday')}</Text>
              <TextInput 
                style={styles.input}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.outline_variant}
                value={birthday}
                onChangeText={setBirthday}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>{t('common.date')}</Text>
                <TextInput 
                  style={styles.input}
                  value={date}
                  onChangeText={setDate}
                />
              </View>
              <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>{t('common.time')}</Text>
                <TextInput 
                  style={styles.input}
                  value={time}
                  onChangeText={setTime}
                />
              </View>
            </View>

          </View>
        </ScrollView>

        <View style={styles.bottomNav}>
          <TouchableOpacity 
            style={[styles.primaryBtn, (!name.trim() || !sankalpName.trim()) && { opacity: 0.6 }]} 
            activeOpacity={0.8}
            onPress={handleSubmit}
            disabled={!name.trim() || !sankalpName.trim()}
          >
            <Text style={styles.primaryBtnText}>{t('create_puja.book_btn')}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.surface_container },
  backBtn: { width: 48, height: 48, justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: colors.on_surface },
  content: { padding: 24, flexGrow: 1 },
  subtitle: { fontSize: 14, color: colors.on_surface_variant, marginTop: 8, marginBottom: 32 },
  form: { gap: 20 },
  inputContainer: { gap: 8 },
  row: { flexDirection: 'row' },
  label: { fontSize: 14, fontWeight: '600', color: colors.on_surface, marginLeft: 4 },
  input: { backgroundColor: colors.surface, borderWidth: 2, borderColor: 'transparent', borderRadius: 16, padding: 16, fontSize: 16, color: colors.on_surface },
  bottomNav: { paddingHorizontal: 24, paddingVertical: 24, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.surface_container_low },
  primaryBtn: { backgroundColor: colors.primary, paddingVertical: 18, borderRadius: 100, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
