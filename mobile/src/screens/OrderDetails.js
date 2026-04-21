import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';
import { API_URL } from '../config';

const VIDEO_STEPS = [
  { id: 'avahan',  titleKey: 'order_details.steps.avahan'  },
  { id: 'sankalp', titleKey: 'order_details.steps.sankalp' },
  { id: 'havan',   titleKey: 'order_details.steps.havan'   },
  { id: 'aarti',   titleKey: 'order_details.steps.aarti'   },
  { id: 'prasad',  titleKey: 'order_details.steps.prasad'  },
];

function AnalysisResult({ data }) {
  const ev = data.event || {};
  const qualityColor = ev.quality_level === 'High' ? '#2e7d32' : ev.quality_level === 'Medium' ? '#e65100' : colors.primary;

  return (
    <View>
      {/* Pre-puja info */}
      {data.pre_puja && (
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerTitle}>{data.pre_puja.title}</Text>
          <Text style={styles.infoBannerDesc}>{data.pre_puja.description}</Text>
        </View>
      )}

      {/* Quality summary */}
      {ev.overall_quality_summary && (
        <View style={styles.qualityRow}>
          <View style={[styles.qualityBadge, { backgroundColor: qualityColor + '20' }]}>
            <Text style={[styles.qualityBadgeText, { color: qualityColor }]}>{ev.quality_level || 'Good'}</Text>
          </View>
          <Text style={styles.qualityScore}>{ev.completeness_score || '--'} complete</Text>
          <Text style={styles.qualityRitual}>{ev.ritual_quality || ''}</Text>
        </View>
      )}
      {ev.overall_quality_summary && (
        <Text style={styles.summaryText}>{ev.overall_quality_summary}</Text>
      )}

      {/* Ritual indicators */}
      {data.ritual_indicators?.length > 0 && (
        <View style={styles.indicatorsRow}>
          {data.ritual_indicators.map((r, i) => (
            <View key={i} style={[styles.indicatorChip, r.indicator_type === 'warning' ? styles.indicatorWarn : styles.indicatorOk]}>
              <Ionicons name={r.indicator_type === 'warning' ? 'warning-outline' : 'checkmark-circle-outline'} size={12} color={r.indicator_type === 'warning' ? '#e65100' : '#2e7d32'} />
              <Text style={[styles.indicatorText, { color: r.indicator_type === 'warning' ? '#e65100' : '#2e7d32' }]}>{r.indicator_text}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Detected items */}
      {data.detected_items?.length > 0 && (
        <View style={styles.tagSection}>
          <Text style={styles.tagLabel}>Detected Items</Text>
          <View style={styles.tagRow}>
            {data.detected_items.map((item, i) => (
              <View key={i} style={styles.tag}><Text style={styles.tagText}>{item}</Text></View>
            ))}
          </View>
        </View>
      )}

      {/* Missing items */}
      {data.missing_items?.length > 0 && (
        <View style={styles.tagSection}>
          <Text style={[styles.tagLabel, { color: '#c62828' }]}>Missing Items</Text>
          <View style={styles.tagRow}>
            {data.missing_items.map((item, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: '#ffebee' }]}><Text style={[styles.tagText, { color: '#c62828' }]}>{item}</Text></View>
            ))}
          </View>
        </View>
      )}

      {/* Deities */}
      {data.deities_invoked?.length > 0 && (
        <View style={styles.tagSection}>
          <Text style={styles.tagLabel}>Deities Invoked</Text>
          <View style={styles.tagRow}>
            {data.deities_invoked.map((d, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: colors.primary + '15' }]}><Text style={[styles.tagText, { color: colors.primary }]}>{d}</Text></View>
            ))}
          </View>
        </View>
      )}

      {/* Mantras */}
      {data.mantras?.length > 0 && (
        <View style={styles.tagSection}>
          <Text style={styles.tagLabel}>Mantras Detected</Text>
          {data.mantras.map((m, i) => (
            <Text key={i} style={styles.mantraText}>{m}</Text>
          ))}
        </View>
      )}

      {/* Lamp details */}
      {data.lamp_details && (
        <View style={styles.detailRow}>
          <Text style={styles.tagLabel}>Lamp Details</Text>
          <Text style={styles.detailLine}>Type: {data.lamp_details.lamp_type} • Wicks: {data.lamp_details.number_of_wicks} • Motion: {data.lamp_details.motion_quality}</Text>
          {data.lamp_details.camphor_used && <Text style={styles.detailLine}>✓ Camphor used</Text>}
        </View>
      )}

      {/* Fire safety */}
      {data.fire_safety && (
        <View style={styles.detailRow}>
          <Text style={styles.tagLabel}>Fire Safety</Text>
          <Text style={styles.detailLine}>
            {data.fire_safety.fire_contained ? '✓ Fire contained' : '⚠ Fire not contained'} •
            {data.fire_safety.proper_ventilation_visible ? ' ✓ Ventilation OK' : ' ⚠ Check ventilation'}
          </Text>
          {data.fire_safety.safety_notes && <Text style={styles.detailLine}>{data.fire_safety.safety_notes}</Text>}
        </View>
      )}

      {/* Hygiene */}
      {data.hygiene && (
        <View style={styles.detailRow}>
          <Text style={styles.tagLabel}>Hygiene: {data.hygiene.overall_hygiene}</Text>
          <Text style={styles.detailLine}>
            {data.hygiene.clean_vessels ? '✓ Clean vessels' : '⚠ Check vessels'} •
            {data.hygiene.hand_hygiene_visible ? ' ✓ Hand hygiene' : ' ⚠ Hand hygiene'}
          </Text>
        </View>
      )}

      {/* Prasad items */}
      {data.prasad_items?.length > 0 && (
        <View style={styles.tagSection}>
          <Text style={styles.tagLabel}>Prasad Items</Text>
          {data.prasad_items.map((p, i) => (
            <Text key={i} style={styles.detailLine}>{p.item_name} — Grade {p.quality_grade} • {p.presentation}</Text>
          ))}
        </View>
      )}
    </View>
  );
}

export default function OrderDetails({ order, onBack, isCustomer }) {
  const { t } = useTranslation();

  const VIDEO_STEPS = [
    { id: 'avahan',  title: t('order_details.steps.avahan')  },
    { id: 'sankalp', title: t('order_details.steps.sankalp') },
    { id: 'havan',   title: t('order_details.steps.havan')   },
    { id: 'aarti',   title: t('order_details.steps.aarti')   },
    { id: 'prasad',  title: t('order_details.steps.prasad')  },
  ];

  const [videoUrls, setVideoUrls] = useState({
    avahan:  order.video_avahan  || null,
    sankalp: order.video_sankalp || null,
    havan:   order.video_havan   || null,
    aarti:   order.video_aarti   || null,
    prasad:  order.video_prasad  || null,
  });
  const [uploading, setUploading]   = useState({});
  const [analyzing, setAnalyzing]   = useState({});  // step -> true while fetching analysis
  const [analysis,  setAnalysis]    = useState({});   // step -> analysis object
  const [pujaId, setPujaId]         = useState(order.id || null);

  const ensurePujaId = async () => {
    try {
      if (pujaId) {
        const check = await fetch(`${API_URL}/pujas?customer_id=${order.customer_id || ''}`);
        const list = await check.json();
        const exists = Array.isArray(list) && list.some(p => p.id === pujaId);
        if (exists) return pujaId;
      }

      const res = await fetch(`${API_URL}/pujas/ensure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: order.customer_id,
          name: order.name,
          puja_type: order.puja_type || order.name,
          scheduled_at: order.scheduled_at || null,
          gotra: order.gotra || null,
          sankalp: order.sankalp || null,
          nakshatra: order.nakshatra || null,
          birthday: order.birthday || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to create puja');
      setPujaId(data.id);
      return data.id;
    } catch (e) {
      throw new Error(`Could not ensure puja record: ${e.message}`);
    }
  };

  const fetchAnalysis = async (stepId, id) => {
    setAnalyzing(prev => ({ ...prev, [stepId]: true }));
    try {
      const res = await fetch(`${API_URL}/pujas/${id}/analysis/${stepId}`);
      const data = await res.json();
      setAnalysis(prev => ({ ...prev, [stepId]: data }));
    } catch (e) {
      console.error('Analysis fetch error:', e);
    } finally {
      setAnalyzing(prev => ({ ...prev, [stepId]: false }));
    }
  };

  const handleUpload = async (stepId) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.error'), t('order_details.permission_denied'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.5,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    setUploading(prev => ({ ...prev, [stepId]: true }));

    try {
      const id = await ensurePujaId();

      const url = await new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append('file', {
          uri: asset.uri,
          name: asset.fileName || `${stepId}.mp4`,
          type: asset.mimeType || 'video/mp4',
        });

        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_URL}/pujas/${id}/video/${stepId}`);
        xhr.timeout = 120000;

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            resolve(data.url);
          } else {
            let detail = xhr.responseText;
            try { detail = JSON.parse(xhr.responseText).detail; } catch (_) {}
            reject(new Error(detail || `Server error ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error('Network error - check WiFi connection'));
        xhr.ontimeout = () => reject(new Error('Upload timed out - video may be too large'));
        xhr.send(formData);
      });

      setVideoUrls(prev => ({ ...prev, [stepId]: url }));
      Alert.alert(t('order_details.uploaded_title'), t('order_details.uploaded_success', { step: t(`order_details.steps.${stepId}`) }));
      // Fetch analysis after 5 seconds
      setTimeout(() => fetchAnalysis(stepId, id), 5000);
    } catch (err) {
      console.error('Upload error:', err);
      Alert.alert(t('order_details.upload_failed'), err.message || t('common.error'));
    } finally {
      setUploading(prev => ({ ...prev, [stepId]: false }));
    }
  };

  const detailObj = isCustomer ? [
    { label: t('order_details.labels.assigned_pandit'), value: order.pandit_name || order.pandit, icon: 'person' },
    { label: t('order_details.labels.puja_selected'),   value: order.name,                        icon: 'flower-outline' },
    { label: t('order_details.labels.expected_duration'), value: '2 Hours (approx)',              icon: 'time-outline' },
    { label: t('order_details.labels.location_mode'),   value: 'Live Online Stream',              icon: 'videocam-outline' },
    { label: t('order_details.labels.your_sankalp'),    value: order.sankalp,                     icon: 'heart', fullWidth: true },
  ] : [
    { label: t('order_details.labels.customer_name'),      value: order.profiles?.name || order.customerName, icon: 'person' },
    { label: t('order_details.labels.gotra'),              value: order.gotra,                                icon: 'git-network' },
    { label: t('order_details.labels.nakshatra'),          value: order.nakshatra,                            icon: 'star' },
    { label: t('order_details.labels.birthday'),           value: order.birthday,                             icon: 'calendar' },
    { label: t('order_details.labels.sankalp_label'),      value: order.sankalp,                              icon: 'heart', fullWidth: true },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.on_surface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {t('order_details.order_num')} {order.displayId || `#${order.id?.toString().slice(-4)}` || '#----'}
        </Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>

        <View style={styles.summaryCard}>
          <Text style={typography.headline}>{order.name}</Text>
          <Text style={styles.timeText}>
            {order.scheduled_at ? new Date(order.scheduled_at).toLocaleString() : order.time} • {order.pandit_name || order.pandit || t('order_details.unassigned')}
          </Text>
          <View style={[styles.badge, order.status === 'Completed' ? styles.badgeTertiary : styles.badgePrimary]}>
            <Text style={[styles.badgeText, order.status === 'Completed' ? styles.badgeTextTertiary : styles.badgeTextPrimary]}>
              {order.status}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{isCustomer ? t('order_details.puja_details') : t('order_details.devotee_details')}</Text>

        <View style={styles.detailsGrid}>
          {detailObj.map((item, i) => (
            <View key={i} style={[styles.detailBox, item.fullWidth && styles.detailBoxFull]}>
              <View style={styles.detailHeader}>
                <Ionicons name={item.icon} size={16} color={colors.primary} style={{ marginRight: 6 }} />
                <Text style={styles.detailLabel}>{item.label}</Text>
              </View>
              <Text style={styles.detailValue}>{item.value || 'Not provided'}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />

        {/* ── CUSTOMER VIEW ── */}
        {isCustomer ? (
          <>
            <Text style={styles.sectionTitle}>{t('order_details.recordings_title')}</Text>
            <View style={styles.videoGrid}>
              {VIDEO_STEPS.map(step => {
                const url = videoUrls[step.id];
                return (
                  <View key={step.id} style={styles.videoCard}>
                    <View style={styles.videoLeft}>
                      <View style={styles.iconContainer}>
                        <Ionicons name="videocam" size={20} color={colors.primary} />
                      </View>
                      <Text style={styles.videoTitle}>{t(step.titleKey)}</Text>
                    </View>
                    {url ? (
                      <TouchableOpacity
                        style={styles.watchBtn}
                        onPress={() => Linking.openURL(url)}
                      >
                        <Ionicons name="play-circle" size={18} color="#fff" />
                        <Text style={styles.watchText}>{t('order_details.watch_btn')}</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.pendingBadge}>
                        <Text style={styles.pendingText}>{t('order_details.pending')}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          /* ── PARTNER / PANDIT VIEW ── */
          <>
            <Text style={styles.sectionTitle}>{t('order_details.documentation_title')}</Text>
            <Text style={styles.sectionSubtitle}>{t('order_details.documentation_subtitle')}</Text>
            <View style={styles.videoGrid}>
              {VIDEO_STEPS.map(step => {
                const url        = videoUrls[step.id];
                const isUploading = uploading[step.id];
                const isAnalyzing = analyzing[step.id];
                const stepAnalysis = analysis[step.id];

                return (
                  <View key={step.id}>
                    {/* Pre-puja info shown before upload */}
                    {!url && stepAnalysis === undefined && (
                      <View style={styles.prePujaCard}>
                        <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
                        <Text style={styles.prePujaText}>
                          {step.id === 'avahan'  && 'Invite the deity — ensure kalash, flowers and incense are ready.'}
                          {step.id === 'sankalp' && 'State gotra, nakshatra and intention clearly before recording.'}
                          {step.id === 'havan'   && 'Ensure fire is contained, ghee and samagri are prepared.'}
                          {step.id === 'aarti'   && 'Use 5-wick diya, move clockwise, ring bell in sync.'}
                          {step.id === 'prasad'  && 'Offer fresh prasad in clean vessels before distribution.'}
                        </Text>
                      </View>
                    )}

                    {/* Video card */}
                    <View style={styles.videoCard}>
                      <View style={styles.videoLeft}>
                        <View style={[styles.iconContainer, url && { backgroundColor: colors.primary + '20' }]}>
                          <Ionicons
                            name={url ? 'checkmark-circle' : 'videocam'}
                            size={20}
                            color={url ? colors.primary : colors.on_surface_variant}
                          />
                        </View>
                        <View>
                          <Text style={styles.videoTitle}>{t(step.titleKey)}</Text>
                          {url && <Text style={styles.uploadedLabel}>{t('order_details.status_uploaded')} ✓</Text>}
                        </View>
                      </View>

                      {isUploading ? (
                        <View style={styles.uploadingRow}>
                          <ActivityIndicator size="small" color={colors.primary} />
                          <Text style={styles.uploadingText}>{t('order_details.upload_btn')}...</Text>
                        </View>
                      ) : url ? (
                        <TouchableOpacity style={styles.reuploadBtn} onPress={() => handleUpload(step.id)}>
                          <Ionicons name="refresh" size={16} color={colors.secondary} />
                          <Text style={styles.reuploadText}>{t('order_details.reupload_btn')}</Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity style={styles.uploadBtn} onPress={() => handleUpload(step.id)}>
                          <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
                          <Text style={styles.uploadBtnText}>Upload</Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {/* Analysis card - shown after upload */}
                    {url && (
                      <View style={styles.analysisCard}>
                        {isAnalyzing ? (
                          <View style={styles.analyzingRow}>
                            <ActivityIndicator size="small" color={colors.primary} />
                            <Text style={styles.analyzingText}>Analysing ritual quality...</Text>
                          </View>
                        ) : stepAnalysis ? (
                          <AnalysisResult data={stepAnalysis} />
                        ) : (
                          <TouchableOpacity style={styles.analyseBtn} onPress={() => fetchAnalysis(step.id, pujaId)}>
                            <Ionicons name="analytics-outline" size={16} color={colors.primary} />
                            <Text style={styles.analyseBtnText}>View Analysis</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.surface_container },
  backBtn: { width: 48, height: 48, justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: colors.on_surface },
  scrollContent: { padding: 24, paddingBottom: 60 },

  summaryCard: { backgroundColor: colors.surface, padding: 24, borderRadius: 20, marginBottom: 32, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
  timeText: { fontSize: 14, color: colors.on_surface_variant, marginTop: 6, marginBottom: 14 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  badgePrimary: { backgroundColor: colors.primary_container + '30' },
  badgeTertiary: { backgroundColor: colors.tertiary_container + '30' },
  badgeText: { fontSize: 13, fontWeight: '700' },
  badgeTextPrimary: { color: colors.primary },
  badgeTextTertiary: { color: colors.tertiary },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.on_surface, marginBottom: 12 },
  sectionSubtitle: { fontSize: 13, color: colors.on_surface_variant, marginTop: -8, marginBottom: 16 },

  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  detailBox: { width: '47%', backgroundColor: colors.surface, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.surface_container },
  detailBoxFull: { width: '100%' },
  detailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  detailLabel: { fontSize: 11, fontWeight: '600', color: colors.on_surface_variant, textTransform: 'uppercase', letterSpacing: 0.5 },
  detailValue: { fontSize: 15, fontWeight: 'bold', color: colors.on_surface, lineHeight: 20 },

  videoGrid: { gap: 12 },
  videoCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.surface_container },
  videoLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconContainer: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.surface_container, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  videoTitle: { fontSize: 15, fontWeight: '600', color: colors.on_surface },
  uploadedLabel: { fontSize: 11, color: colors.primary, marginTop: 2 },

  uploadBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, gap: 6 },
  uploadBtnText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },

  reuploadBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface_container, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, gap: 6 },
  reuploadText: { color: colors.secondary, fontSize: 12, fontWeight: '600' },

  watchBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.tertiary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, gap: 6 },
  watchText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },

  pendingBadge: { backgroundColor: colors.surface_container, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pendingText: { fontSize: 12, color: colors.on_surface_variant, fontWeight: '600' },

  // Pre-puja hint
  prePujaCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.primary + '10', borderRadius: 12, padding: 12, marginBottom: 6, gap: 8 },
  prePujaText: { flex: 1, fontSize: 12, color: colors.primary, lineHeight: 18 },

  // Uploading state
  uploadingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  uploadingText: { fontSize: 12, color: colors.primary },

  // Analysis card
  analysisCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginTop: 4, marginBottom: 12, borderWidth: 1, borderColor: colors.surface_container },
  analyzingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  analyzingText: { fontSize: 13, color: colors.primary, fontStyle: 'italic' },
  analyseBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  analyseBtnText: { fontSize: 13, color: colors.primary, fontWeight: '600' },

  // Analysis result
  infoBanner: { backgroundColor: colors.primary + '08', borderRadius: 10, padding: 12, marginBottom: 12 },
  infoBannerTitle: { fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 4 },
  infoBannerDesc: { fontSize: 12, color: colors.on_surface_variant, lineHeight: 18 },
  qualityRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  qualityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  qualityBadgeText: { fontSize: 12, fontWeight: '700' },
  qualityScore: { fontSize: 12, color: colors.on_surface_variant },
  qualityRitual: { fontSize: 12, color: colors.on_surface_variant },
  summaryText: { fontSize: 13, color: colors.on_surface, lineHeight: 20, marginBottom: 12 },
  indicatorsRow: { gap: 6, marginBottom: 12 },
  indicatorChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  indicatorOk: { backgroundColor: '#e8f5e9' },
  indicatorWarn: { backgroundColor: '#fff3e0' },
  indicatorText: { fontSize: 12, fontWeight: '500' },
  tagSection: { marginBottom: 12 },
  tagLabel: { fontSize: 12, fontWeight: '700', color: colors.on_surface_variant, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: colors.surface_container, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 12, color: colors.on_surface, fontWeight: '500' },
  mantraText: { fontSize: 14, color: colors.on_surface, fontFamily: 'serif', marginBottom: 4, lineHeight: 22 },
  detailRow: { marginBottom: 12 },
  detailLine: { fontSize: 12, color: colors.on_surface_variant, lineHeight: 20 },
});
