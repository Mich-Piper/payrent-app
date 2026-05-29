// mobile/src/screens/HomeScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, SafeAreaView,
} from 'react-native';
import { useWalletStore } from '../store/walletStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import PropertyCard from '../components/PropertyCard';
import TransactionItem from '../components/TransactionItem';

export default function HomeScreen() {
  const [balanceVisible, setBalanceVisible] = useState(false);
  const { balance, earnings } = useWalletStore();

  const { data: properties, isLoading: propLoading } = useQuery({
    queryKey: ['my-properties'],
    queryFn:  () => api.get('/properties/mine').then(r => r.data),
  });

  const { data: transactions, isLoading: txLoading, refetch } = useQuery({
    queryKey: ['recent-transactions'],
    queryFn:  () => api.get('/wallet/transactions?limit=5').then(r => r.data),
  });

  const [refreshing, setRefreshing] = useState(false);
  async function onRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello 👋</Text>
            <Text style={styles.subtitle}>Welcome Back</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <Text style={styles.notifIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Wallet Card */}
        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <Text style={styles.walletLabel}>Wallet Balance</Text>
            <TouchableOpacity
              style={styles.viewBtn}
              onPress={() => setBalanceVisible(v => !v)}
            >
              <Text style={styles.viewBtnText}>
                {balanceVisible ? 'Hide' : 'View Balance'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.balanceText}>
            {balanceVisible
              ? `₦${(balance / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
              : '★  ★  ★  ★  ★  ★'}
          </Text>

          <View style={styles.walletActions}>
            <TouchableOpacity style={styles.walletBtn}>
              <Text style={styles.walletBtnText}>+ Fund Wallet</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.walletBtn}>
              <Text style={styles.walletBtnText}>← Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Services Grid */}
        <View style={styles.servicesGrid}>
          {[
            { icon: '💹', label: 'Invest' },
            { icon: '🤝', label: 'Joint Ventures' },
            { icon: '🏢', label: 'Properties' },
            { icon: '🛎️', label: 'Assistance' },
          ].map(s => (
            <TouchableOpacity key={s.label} style={styles.serviceItem}>
              <View style={styles.serviceIcon}><Text style={{ fontSize: 22 }}>{s.icon}</Text></View>
              <Text style={styles.serviceLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* My Properties */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Properties</Text>
            <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
          </View>
          {properties?.map((p: any) => <PropertyCard key={p._id} property={p} />)}
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
          </View>
          {transactions?.map((t: any) => <TransactionItem key={t._id} transaction={t} />)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#fff' },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 16 },
  greeting:      { fontSize: 14, color: '#888' },
  subtitle:      { fontSize: 20, fontWeight: '700', color: '#111' },
  notifBtn:      { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'center' },
  notifIcon:     { fontSize: 18 },
  walletCard:    { margin: 16, borderRadius: 20, padding: 20, background: undefined, backgroundColor: '#e8940a' },
  walletHeader:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  walletLabel:   { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  viewBtn:       { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  viewBtnText:   { color: '#fff', fontSize: 11, fontWeight: '600' },
  balanceText:   { color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: 2, marginBottom: 18 },
  walletActions: { flexDirection: 'row', gap: 12 },
  walletBtn:     { flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 12, padding: 10, alignItems: 'center' },
  walletBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  servicesGrid:  { flexDirection: 'row', paddingHorizontal: 16, marginVertical: 8 },
  serviceItem:   { flex: 1, alignItems: 'center' },
  serviceIcon:   { width: 52, height: 52, borderRadius: 14, backgroundColor: '#fff8ee', borderWidth: 1.5, borderColor: '#f5a623', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  serviceLabel:  { fontSize: 10, color: '#555', textAlign: 'center' },
  section:       { padding: 16, paddingBottom: 0 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle:  { fontSize: 16, fontWeight: '700', color: '#111' },
  seeAll:        { fontSize: 13, color: '#e8940a' },
});
