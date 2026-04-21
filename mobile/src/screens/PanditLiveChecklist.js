import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function PanditLiveChecklist({ orderName = "Satyanarayan Puja", customerName = "Rahul Ji" }) {
  const { t } = useTranslation();
  const [steps, setSteps] = useState([
    { id: 'kalash', completed: true },
    { id: 'gauri',  completed: false },
    { id: 'navgraha', completed: false },
    { id: 'aarti',    completed: false },
  ]);

  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  const toggleStep = (id) => {
    setSteps(steps.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  const progress = Math.round((steps.filter(s => s.completed).length / steps.length) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.headerSubtitle}>{orderName} • {customerName}</Text>
            <Text style={styles.headerTitle}>{t('checklist.title')}</Text>
          </View>
          <View style={styles.gpsIndicator}>
             <Ionicons 
               name={location ? "location" : "location-outline"} 
               size={18} 
               color={location ? colors.success : colors.tertiary} 
             />
             <Text style={[styles.gpsText, { color: location ? colors.success : colors.tertiary }]}>
               {location ? t('checklist.gps_verified') : t('checklist.gps_checking')}
             </Text>
          </View>
        </View>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{progress}% {t('checklist.completed')}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {steps.map((step, index) => (
          <TouchableOpacity 
            key={step.id} 
            style={[styles.stepCard, step.completed && styles.stepCardCompleted]}
            onPress={() => toggleStep(step.id)}
            activeOpacity={0.8}
          >
            <View style={styles.stepCheckbox}>
               {step.completed ? (
                 <Ionicons name="checkmark-circle" size={32} color={colors.primary} />
               ) : (
                 <Ionicons name="ellipse-outline" size={32} color={colors.outline_variant} />
               )}
            </View>
            <View style={styles.stepContent}>
              <Text style={[styles.stepTitle, step.completed && styles.stepTitleCompleted]}>
                {index + 1}. {t(`checklist.steps.${step.id}.title`)}
              </Text>
              <Text style={styles.stepDesc}>{t(`checklist.steps.${step.id}.desc`)}</Text>
            </View>
            <TouchableOpacity style={styles.voiceBtn}>
              <Ionicons name="volume-medium" size={24} color={colors.secondary} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {location && (
          <View style={styles.locationFooter}>
             <Ionicons name="map-outline" size={16} color={colors.secondary} />
             <Text style={styles.locationFooterText}>
               Coord: {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
             </Text>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.completeBtn, progress === 100 ? styles.completeBtnActive : {}]}
          disabled={progress !== 100}
        >
          <Text style={styles.completeBtnText}>{t('checklist.record_btn')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 24,
    paddingTop: 32,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface_container,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  gpsIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface_container_low,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  gpsText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary_container,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.on_surface,
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surface_container_low,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
  },
  scrollContent: {
    padding: 24,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    minHeight: 100,
    shadowColor: colors.on_surface,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  stepCardCompleted: {
    backgroundColor: colors.surface_container_low,
  },
  stepCheckbox: {
    marginRight: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.on_surface,
    marginBottom: 6,
  },
  stepTitleCompleted: {
    color: colors.primary,
    textDecorationLine: 'line-through',
  },
  stepDesc: {
    fontSize: 14,
    color: colors.on_surface_variant,
    lineHeight: 20,
  },
  voiceBtn: {
    padding: 12,
    backgroundColor: colors.surface_container,
    borderRadius: 30,
    marginLeft: 12,
  },
  locationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 8,
    opacity: 0.6,
  },
  locationFooterText: {
    fontSize: 12,
    color: colors.secondary,
    fontWeight: '500',
  },
  completeBtn: {
    backgroundColor: colors.surface_container_highest,
    padding: 20,
    borderRadius: 100,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  completeBtnActive: {
    backgroundColor: colors.primary,
  },
  completeBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});

