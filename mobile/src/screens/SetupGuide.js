import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Speech from 'expo-speech';
import { colors, typography } from '../theme';

const { width } = Dimensions.get('window');

const SLIDE_KEYS = ['welcome', 'devotee', 'partner'];

export default function SetupGuide({ onFinish }) {
  const { t, i18n } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(20))[0];

  useEffect(() => {
    startAnimation();
    return () => Speech.stop();
  }, [currentSlide]);

  const startAnimation = () => {
    fadeAnim.setValue(0);
    slideAnim.setValue(20);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNext = () => {
    if (currentSlide < SLIDE_KEYS.length - 1) {
      Speech.stop();
      setIsSpeaking(false);
      setCurrentSlide(currentSlide + 1);
    } else {
      Speech.stop();
      onFinish();
    }
  };

  const handleBack = () => {
    if (currentSlide > 0) {
      Speech.stop();
      setIsSpeaking(false);
      setCurrentSlide(currentSlide - 1);
    }
  };

  const speak = async () => {
    const slideKey = SLIDE_KEYS[currentSlide];
    const textToSpeak = t(`setup_guide.slides.${slideKey}.speech`);
    
    // Detect language code for Speech
    let langCode = 'en-US';
    if (i18n.language === 'hi') langCode = 'hi-IN';
    if (i18n.language === 'mr') langCode = 'mr-IN';

    setIsSpeaking(true);
    Speech.speak(textToSpeak, {
      language: langCode,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const stopSpeak = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  const currentSlideKey = SLIDE_KEYS[currentSlide];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('setup_guide.title')}</Text>
        <Text style={styles.headerSubtitle}>{t('setup_guide.description')}</Text>
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.illustrationCard}>
          <View style={styles.iconCircle}>
            <Ionicons 
              name={currentSlide === 0 ? "sparkles" : currentSlide === 1 ? "people" : "briefcase"} 
              size={60} 
              color={colors.primary} 
            />
          </View>
          
          <TouchableOpacity 
            style={[styles.voiceBtn, isSpeaking && styles.voiceBtnActive]} 
            onPress={isSpeaking ? stopSpeak : speak}
          >
            <Ionicons name={isSpeaking ? "volume-high" : "volume-medium-outline"} size={24} color="#fff" />
            <Text style={styles.voiceBtnText}>
              {isSpeaking ? t('setup_guide.voice_playing') : t('setup_guide.controls.play_voice')}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.slideTitle}>{t(`setup_guide.slides.${currentSlideKey}.title`)}</Text>
          <Text style={styles.slideText}>{t(`setup_guide.slides.${currentSlideKey}.text`)}</Text>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDE_KEYS.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentSlide && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.buttonRow}>
          {currentSlide > 0 ? (
            <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
              <Text style={styles.backBtnText}>{t('setup_guide.controls.back')}</Text>
            </TouchableOpacity>
          ) : <View style={{ flex: 1 }} />}

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>
              {currentSlide === SLIDE_KEYS.length - 1 ? t('setup_guide.controls.finish') : t('setup_guide.controls.next')}
            </Text>
            <Ionicons 
              name={currentSlide === SLIDE_KEYS.length - 1 ? "checkmark" : "arrow-forward"} 
              size={20} 
              color="#fff" 
              style={{ marginLeft: 8 }} 
            />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 32,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.on_surface_variant,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
  },
  illustrationCard: {
    backgroundColor: colors.surface,
    height: 280,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: colors.on_surface,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary_container + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  textContainer: {
    alignItems: 'center',
  },
  slideTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.on_surface,
    textAlign: 'center',
    marginBottom: 16,
  },
  slideText: {
    fontSize: 16,
    color: colors.on_surface_variant,
    textAlign: 'center',
    lineHeight: 24,
  },
  voiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 100,
    gap: 8,
  },
  voiceBtnActive: {
    backgroundColor: colors.secondary,
  },
  voiceBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  footer: {
    padding: 32,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surface_container_highest,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: {
    flex: 1,
    paddingVertical: 16,
  },
  backBtnText: {
    fontSize: 16,
    color: colors.on_surface_variant,
    fontWeight: '600',
  },
  nextBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
  },
  nextBtnText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  }
});
