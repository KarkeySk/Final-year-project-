import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../src/theme/tokens';
import { categories } from '../src/data/mock';
import { formatCurrency } from '../src/utils/format';

export default function CategoriesScreen() {
  const router = useRouter();
  const { transactions, profile } = useApp();
  const stats = useMemo(() => {
    const m: Record<string, { total: number; count: number }> = {};
    transactions.forEach(t => {
      if (t.type !== 'expense') return;
      if (!m[t.category]) m[t.category] = { total: 0, count: 0 };
      m[t.category].total += t.amount;
      m[t.category].count += 1;
    });
    return m;
  }, [transactions]);
  const total = Object.values(stats).reduce((s, v) => s + v.total, 0) || 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.sub}>Where your money goes</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {categories.filter(c => c.id !== 'Income').map((c, idx, arr) => {
            const s = stats[c.id] || { total: 0, count: 0 };
            const pct = Math.round((s.total / total) * 100);
            return (
              <View key={c.id} style={[styles.row, idx < arr.length - 1 && styles.rowBorder]}>
                <View style={[styles.icon, { backgroundColor: c.color + '1A' }]}><MaterialIcons name={c.icon as any} size={22} color={c.color} /></View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={styles.name}>{c.id}</Text>
                    <Text style={styles.amount}>{formatCurrency(s.total, profile.currency)}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                    <Text style={styles.meta}>{s.count} transaction{s.count === 1 ? '' : 's'}</Text>
                    <Text style={styles.meta}>{pct}%</Text>
                  </View>
                  <View style={styles.track}><View style={[styles.fill, { width: `${Math.max(2, pct)}%`, backgroundColor: c.color }]} /></View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { backgroundColor: colors.primary, paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.headlineLg, color: colors.onPrimary },
  sub: { ...typography.labelMd, color: colors.onPrimaryContainer, marginTop: 2 },
  content: { padding: spacing.page, paddingBottom: 40 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 14, alignItems: 'flex-start' },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant + '44' },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  name: { ...typography.titleMd, color: colors.onSurface },
  amount: { ...typography.labelLg, color: colors.onSurface },
  meta: { ...typography.labelSm, color: colors.onSurfaceVariant },
  track: { height: 6, backgroundColor: colors.surfaceContainerHigh, borderRadius: 3, overflow: 'hidden', marginTop: 8 },
  fill: { height: 6, borderRadius: 3 },
});
