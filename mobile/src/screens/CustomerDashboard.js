import { API_URL } from '../config';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';
import OrderDetails from './OrderDetails';
import CustomerProfile from './CustomerProfile';
import CreatePuja from './CreatePuja';

export default function CustomerDashboard({ userId, onLogout, onNavigateToGuide }) {
  const { t, i18n } = useTranslation();
  const [showMenu, setShowMenu] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewProfile, setViewProfile] = useState(false);
  const [creatingPuja, setCreatingPuja] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pujas, setPujas] = useState([]);
  const [userName, setUserName] = useState(t('role.user_title'));

  const tabs = ['All', 'Current', 'Completed'];

  useEffect(() => {
    if (userId) {
      fetchPujas();
      fetchProfile();
    }
  }, [userId]);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setShowLanguageModal(false);
  };

  const fetchPujas = async () => {
    try {
      const response = await fetch(`${API_URL}/pujas?customer_id=${userId}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setPujas(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('fetchPujas error:', e);
      setPujas([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/profiles/${userId}`);
      const data = await response.json();
      if (data.name) setUserName(data.name);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredPujas = pujas.filter(p => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Current') return p.status !== 'Completed';
    return p.status === 'Completed';
  });

  if (viewProfile) {
    return <CustomerProfile userId={userId} onBack={() => setViewProfile(false)} />;
  }

  if (creatingPuja) {
    return (
      <CreatePuja 
        userId={userId}
        onBack={() => setCreatingPuja(false)} 
        onCreate={(newPuja) => {
          setPujas([newPuja, ...pujas]);
          setCreatingPuja(false);
          setActiveTab('Current');
        }} 
      />
    );
  }

  if (selectedOrder) {
    return <OrderDetails order={selectedOrder} onBack={() => setSelectedOrder(null)} isCustomer={true} />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.appHeader}>
        <Text style={styles.appBrand}>{t('role.user_title')} Portal</Text>
        <View style={{ position: 'relative' }}>
          <TouchableOpacity onPress={() => setShowMenu(true)}>
            <Ionicons name="person-circle-outline" size={32} color={colors.primary} />
          </TouchableOpacity>
          <Modal visible={showMenu} transparent animationType="fade">
            <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowMenu(false)}>
              <View style={styles.modalDropdown}>
                <TouchableOpacity style={styles.modalDropdownItem} onPress={() => { setShowMenu(false); setViewProfile(true); }}>
                  <Ionicons name="person-outline" size={20} color={colors.on_surface} />
                  <Text style={styles.modalDropdownText}>{t('common.profile')}</Text>
                </TouchableOpacity>
                <View style={styles.divider} />
                <TouchableOpacity style={styles.modalDropdownItem} onPress={() => { setShowMenu(false); onNavigateToGuide(); }}>
                  <Ionicons name="help-circle-outline" size={20} color={colors.on_surface} />
                  <Text style={styles.modalDropdownText}>{t('common.guide')}</Text>
                </TouchableOpacity>
                <View style={styles.divider} />
                <TouchableOpacity style={styles.modalDropdownItem} onPress={() => { setShowMenu(false); setShowLanguageModal(true); }}>
                  <Ionicons name="language-outline" size={20} color={colors.on_surface} />
                  <Text style={styles.modalDropdownText}>{t('common.language')}</Text>
                </TouchableOpacity>
                <View style={styles.divider} />
                <TouchableOpacity style={styles.modalDropdownItem} onPress={() => { setShowMenu(false); onLogout(); }}>
                  <Ionicons name="log-out-outline" size={20} color="#d32f2f" />
                  <Text style={[styles.modalDropdownText, { color: '#d32f2f' }]}>{t('common.logout')}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </Modal>

          <Modal visible={showLanguageModal} transparent animationType="slide">
             <View style={styles.modalOverlay}>
               <View style={styles.languagePanel}>
                 <Text style={styles.panelTitle}>{t('language_modal.title')}</Text>
                 <TouchableOpacity style={styles.langBtn} onPress={() => changeLanguage('en')}>
                   <Text style={[styles.langText, i18n.language === 'en' && styles.langTextActive]}>{t('language_modal.english')}</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={styles.langBtn} onPress={() => changeLanguage('hi')}>
                   <Text style={[styles.langText, i18n.language === 'hi' && styles.langTextActive]}>{t('language_modal.hindi')}</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={styles.langBtn} onPress={() => changeLanguage('mr')}>
                   <Text style={[styles.langText, i18n.language === 'mr' && styles.langTextActive]}>{t('language_modal.marathi')}</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={[styles.langBtn, {marginTop: 10}]} onPress={() => setShowLanguageModal(false)}>
                   <Text style={{color: colors.primary, fontWeight: 'bold'}}>{t('common.ok')}</Text>
                 </TouchableOpacity>
               </View>
             </View>
          </Modal>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ padding: 24 }}>
        <Text style={styles.welcome}>{t('customer_dashboard.pranam')}</Text>
        <Text style={typography.headline}>{userName}</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pujas.length}</Text>
            <Text style={styles.statLabel}>{t('customer_dashboard.total_bookings')}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface_container }]}>
            <Text style={styles.statNumber}>
              {pujas.filter(p => p.status !== 'Completed').length}
            </Text>
            <Text style={styles.statLabel}>{t('customer_dashboard.current_pujas')}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={typography.title}>{t('customer_dashboard.list_of_pujas')}</Text>
          <TouchableOpacity 
            style={styles.addPujaBtn} 
            activeOpacity={0.8}
            onPress={() => setCreatingPuja(true)}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
          {tabs.map(t_tab => (
            <TouchableOpacity 
              key={t_tab} 
              style={[styles.filterChip, activeTab === t_tab && styles.filterChipActive]}
              onPress={() => setActiveTab(t_tab)}
            >
              <Text style={[styles.filterText, activeTab === t_tab && styles.filterTextActive]}>
                {t(`customer_dashboard.tabs.${t_tab}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filteredPujas.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Ionicons name="calendar-clear-outline" size={64} color={colors.surface_container_highest} />
            <Text style={styles.emptyTitle}>{t('customer_dashboard.no_pujas_title', { tab: t(`customer_dashboard.tabs.${activeTab}`) })}</Text>
            <Text style={styles.emptyDesc}>
              {t('customer_dashboard.no_pujas_desc', { tab: t(`customer_dashboard.tabs.${activeTab}`).toLowerCase() })}
            </Text>
          </View>
        ) : (
          filteredPujas.map(p => (
            <TouchableOpacity 
              key={p.id} 
              activeOpacity={0.8}
              onPress={() => setSelectedOrder(p)}
            >
              <View style={styles.orderCard}>
                <View style={styles.orderRow}>
                  <View>
                    <Text style={styles.orderName}>{p.name}</Text>
                    <Text style={styles.orderTime}>{p.date} • {p.time}</Text>
                  </View>
                  <View style={[styles.badge, p.status === 'Completed' ? styles.badgeTertiary : styles.badgePrimary]}>
                    <Text style={[styles.badgeText, p.status === 'Completed' ? styles.badgeTextTertiary : styles.badgeTextPrimary]}>{p.status}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  appHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 12, backgroundColor: colors.surface, zIndex: 10 },
  appBrand: { fontSize: 16, fontWeight: 'bold', color: colors.primary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.05)' },
  modalDropdown: { position: 'absolute', top: 60, right: 24, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8, minWidth: 160 },
  modalDropdownItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  modalDropdownText: { fontSize: 16, color: colors.on_surface, fontWeight: '500', marginLeft: 12 },
  divider: { height: 1, backgroundColor: colors.surface_container, marginHorizontal: 16 },
  content: { flex: 1 },
  welcome: { fontSize: 16, color: colors.on_surface_variant, marginTop: 4 },
  statsContainer: { flexDirection: 'row', marginTop: 24, gap: 16, justifyContent: 'space-between' },
  statCard: { flex: 1, backgroundColor: colors.surface, padding: 20, borderRadius: 16, shadowColor: colors.on_surface, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, alignItems: 'center' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: colors.primary },
  statLabel: { fontSize: 14, color: colors.on_surface_variant, marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginTop: 32, marginBottom: 16 },
  addPujaBtn: {
    backgroundColor: colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  emptyContainer: { flexDirection: 'row', marginBottom: 16 },
  filterContainer: { flexDirection: 'row', marginBottom: 16 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 8, borderWidth: 1, borderColor: colors.surface_container },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontSize: 14, fontWeight: '600', color: colors.on_surface_variant },
  filterTextActive: { color: '#fff' },
  orderCard: { backgroundColor: colors.surface, padding: 20, borderRadius: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: colors.primary_container, shadowColor: colors.on_surface, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderName: { fontSize: 18, fontWeight: '600', color: colors.on_surface, marginBottom: 4 },
  orderTime: { fontSize: 14, color: colors.on_surface_variant },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgePrimary: { backgroundColor: colors.primary_container + '20' },
  badgeTertiary: { backgroundColor: colors.tertiary_container + '20' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextPrimary: { color: colors.primary },
  badgeTextTertiary: { color: colors.tertiary },
  emptyStateContainer: { alignItems: 'center', backgroundColor: colors.surface, padding: 40, borderRadius: 24, marginTop: 32, shadowColor: colors.on_surface, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 4 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: colors.on_surface, marginTop: 20, marginBottom: 8 },
  emptyDesc: { fontSize: 16, color: colors.on_surface_variant, textAlign: 'center', lineHeight: 24 }
});
