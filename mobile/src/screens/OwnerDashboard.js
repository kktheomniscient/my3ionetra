import { API_URL } from '../config';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';
import OrderDetails from './OrderDetails';
import OwnerProfile from './OwnerProfile';

export default function OwnerDashboard({ userId, onNavigateToTransactions, onNavigateToGuide, onLogout }) {
  const { t, i18n } = useTranslation();
  const [orders, setOrders] = useState([]);  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [userName, setUserName] = useState(t('common.partner'));
  const [showMenu, setShowMenu] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [viewProfile, setViewProfile] = useState(false);
  
  const filters = ['All', 'Upcoming', 'Urgent', 'Delayed'];

  useEffect(() => {
    if (userId) {
      fetchOrders();
      fetchProfile();
    }
  }, [userId]);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setShowLanguageModal(false);
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/pujas`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('fetchOrders error:', e);
      setOrders([]);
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

  const filteredOrders = orders.filter(order => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Upcoming') return order.status === 'Scheduled' || order.status === 'In Progress';
    if (activeFilter === 'Urgent') return order.status === 'Priority';
    if (activeFilter === 'Delayed') return order.status === 'Delayed';
    return true;
  });

  if (viewProfile) {
    return <OwnerProfile userId={userId} onBack={() => setViewProfile(false)} />;
  }

  if (selectedOrder) {
    return <OrderDetails order={selectedOrder} onBack={() => setSelectedOrder(null)} />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.appHeader}>
        <Text style={styles.appBrand}>{t('common.partner')} Portal</Text>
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

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={styles.welcome}>{t('owner_dashboard.welcome_back')}</Text>
            <Text style={typography.headline}>{userName}</Text>
          </View>
          <TouchableOpacity style={{ alignItems: 'center' }} onPress={onNavigateToTransactions}>
            <View style={{ backgroundColor: colors.primary_container, padding: 12, borderRadius: 50, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.primary }}>₹</Text>
            </View>
            <Text style={{ fontSize: 10, color: colors.primary, marginTop: 4, fontWeight: 'bold' }}>{t('common.transactions')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{orders.length === 0 ? '--' : orders.length}</Text>
            <Text style={styles.statLabel}>{t('owner_dashboard.today_pujas')}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface_container }]}>
            <Text style={styles.statNumber}>
              {orders.length === 0 ? '--' : orders.filter(o => o.pandit === 'Unassigned' || o.status === 'Priority').length}
            </Text>
            <Text style={styles.statLabel}>{t('owner_dashboard.pending_actions')}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={typography.title}>{t('owner_dashboard.active_queue')}</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
          {filters.map(f => (
            <TouchableOpacity 
              key={f} 
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
                {t(`customer_dashboard.tabs.${f}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : (
          filteredOrders.map(order => (
            <TouchableOpacity 
              key={order.id} 
              activeOpacity={0.8}
              onPress={() => setSelectedOrder(order)}
            >
              <View style={styles.orderCard}>
                <View style={styles.orderRow}>
                  <View>
                    <Text style={styles.orderName}>{order.name}</Text>
                    <Text style={styles.orderTime}>{order.time} • {order.pandit}</Text>
                  </View>
                  <View style={[
                      styles.badge, 
                      order.type === 'primary' ? styles.badgePrimary : 
                      order.type === 'tertiary' ? styles.badgeTertiary : styles.badgeError
                    ]}>
                    <Text style={[
                      styles.badgeText, 
                      order.type === 'primary' ? styles.badgeTextPrimary : 
                      order.type === 'tertiary' ? styles.badgeTextTertiary : styles.badgeTextError
                    ]}>{order.status}</Text>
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
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalDropdown: { position: 'absolute', top: 60, right: 24, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8, minWidth: 160 },
  modalDropdownItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  modalDropdownText: { fontSize: 16, color: colors.on_surface, fontWeight: '500', marginLeft: 12 },
  divider: { height: 1, backgroundColor: colors.surface_container, marginHorizontal: 16 },
  languagePanel: { backgroundColor: colors.surface, borderRadius: 24, padding: 24, width: '80%', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  panelTitle: { fontSize: 20, fontWeight: 'bold', color: colors.on_surface, marginBottom: 20, textAlign: 'center' },
  langBtn: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.surface_container, alignItems: 'center' },
  langText: { fontSize: 18, color: colors.on_surface_variant },
  langTextActive: { color: colors.primary, fontWeight: 'bold' },
  welcome: { fontSize: 16, color: colors.on_surface_variant, marginTop: 4 },
  statsContainer: { flexDirection: 'row', marginTop: 24, gap: 16, justifyContent: 'space-between' },
  statCard: { flex: 1, backgroundColor: colors.surface, padding: 20, borderRadius: 16, shadowColor: colors.on_surface, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, alignItems: 'center' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: colors.primary },
  statLabel: { fontSize: 14, color: colors.on_surface_variant, marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, marginBottom: 16 },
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
  badgeError: { backgroundColor: '#ffebee' },
  badgeTextError: { color: '#c62828' },
  filterContainer: { flexDirection: 'row', marginBottom: 16 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 8, borderWidth: 1, borderColor: colors.surface_container },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontSize: 14, fontWeight: '600', color: colors.on_surface_variant },
  filterTextActive: { color: '#fff' }
});
