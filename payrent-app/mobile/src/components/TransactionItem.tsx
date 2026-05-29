// mobile/src/components/TransactionItem.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Transaction {
  _id:         string;
  type:        'fund' | 'withdraw' | 'rent_received' | 'investment' | 'earnings';
  amount:      number;   // kobo
  description: string;
  status:      'pending' | 'success' | 'failed';
  createdAt:   string;
}

const TYPE_CONFIG = {
  fund:          { icon: '↓', color: '#10b981', label: 'Funded'   },
  withdraw:      { icon: '↑', color: '#ef4444', label: 'Withdrawn' },
  rent_received: { icon: '🏠', color: '#3b82f6', label: 'Rent'    },
  investment:    { icon: '📈', color: '#8b5cf6', label: 'Invested' },
  earnings:      { icon: '💰', color: '#f59e0b', label: 'Earnings' },
};

export default function TransactionItem({ transaction: tx }: { transaction: Transaction }) {
  const cfg    = TYPE_CONFIG[tx.type] || { icon: '•', color: '#888', label: tx.type };
  const amount = (tx.amount / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
  const isDebit = tx.type === 'withdraw' || tx.type === 'investment';

  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, { backgroundColor: cfg.color + '18' }]}>
        <Text style={{ fontSize: 18 }}>{cfg.icon}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.desc} numberOfLines={1}>{tx.description}</Text>
        <Text style={styles.date}>
          {new Date(tx.createdAt).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric'
          })}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.amount, { color: isDebit ? '#ef4444' : '#10b981' }]}>
          {isDebit ? '−' : '+'}₦{amount}
        </Text>
        <Text style={[styles.status, { color: tx.status === 'pending' ? '#f59e0b' : '#aaa' }]}>
          {tx.status}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  iconWrap:{ width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  info:    { flex: 1 },
  desc:    { fontSize: 13, fontWeight: '600', color: '#111', marginBottom: 2 },
  date:    { fontSize: 11, color: '#999' },
  right:   { alignItems: 'flex-end' },
  amount:  { fontSize: 14, fontWeight: '700' },
  status:  { fontSize: 11, marginTop: 2 },
});
