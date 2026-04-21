import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../theme';

export default function TransactionHistory({ onBack }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('All');
  const tabs = [
    { key: 'All', label: t('transactions.tabs.all') },
    { key: 'Pending', label: t('transactions.tabs.pending') },
    { key: 'Paid', label: t('transactions.tabs.paid') }
  ];

  const transactions = [
    { id: 't1', puja: 'Satyanarayan Puja', amount: '₹1500', status: 'Paid', date: '04 Apr 2026', time: '10:30 AM', orderStatus: 'Completed' },
    { id: 't2', puja: 'Satyanarayan Puja', amount: '₹1500', status: 'Pending', date: '04 Apr 2026', time: '10:00 AM', orderStatus: 'In Progress' },
    { id: 't3', puja: 'Griha Pravesh', amount: '₹5100', status: 'Pending', date: '04 Apr 2026', time: '02:00 PM', orderStatus: 'Priority' },
    { id: 't4', puja: 'Maha Mrityunjaya Jaap', amount: '₹11000', status: 'Paid', date: '04 Apr 2026', time: '04:00 PM', orderStatus: 'Scheduled' },
    { id: 't5', puja: 'Rudrabhishek', amount: '₹2100', status: 'Pending', date: '04 Apr 2026', time: '06:30 PM', orderStatus: 'Priority' },
    { id: 't6', puja: 'Vastu Shanti', amount: '₹3100', status: 'Pending', date: '04 Apr 2026', time: '08:00 PM', orderStatus: 'Delayed' },
  ];

  const filtered = transactions.filter(tr => activeTab === 'All' || tr.status === activeTab);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.on_surface} />
        </TouchableOpacity>
        <Text style={[typography.title, { marginLeft: 16 }]}>{t('transactions.title')}</Text>
      </View>

      <View style={styles.tabsWrapper}>
        {tabs.map(tab => (
          <TouchableOpacity 
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        {filtered.map(tr => (
          <View key={tr.id} style={styles.card}>
            <View style={styles.row}>
              <View>
                <Text style={styles.pujaName}>{tr.puja}</Text>
                <Text style={styles.date}>{tr.date} • {tr.time}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.amount}>{tr.amount}</Text>
                <Text style={[styles.status, tr.status === 'Paid' ? styles.statusPaid : styles.statusPending]}>
                  {tr.status === 'Paid' ? t('transactions.tabs.paid') : t('transactions.tabs.pending')}
                </Text>
              </View>
            </View>
            <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.surface_container }}>
               <Text style={styles.date}>{t('transactions.order_status')}: {tr.orderStatus}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 24, paddingBottom: 12, backgroundColor: colors.surface },
  tabsWrapper: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 12, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.surface_container },
  tab: { marginRight: 16, paddingBottom: 8 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.primary },
  tabText: { color: colors.on_surface_variant, fontWeight: '600' },
  activeTabText: { color: colors.primary },
  card: { backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginBottom: 16, shadowColor: colors.on_surface, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pujaName: { fontSize: 16, fontWeight: '600', color: colors.on_surface, marginBottom: 4 },
  date: { fontSize: 13, color: colors.on_surface_variant },
  amount: { fontSize: 18, fontWeight: 'bold', color: colors.primary, marginBottom: 4 },
  status: { fontSize: 12, fontWeight: '700' },
  statusPaid: { color: '#2e7d32' },
  statusPending: { color: '#c62828' }
});
