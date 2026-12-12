import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../../src/theme/tokens';
import { formatCurrency, shortDate, monthLabel } from '../../src/utils/format';
import { categories } from '../../src/data/mock';
import { CategoryId } from '../../src/types';

const filters: { label: string; value: 'all' | CategoryId }[] = [
  { label: 'All', value: 'all' },
  { label: 'Food', value: 'Food' },
  { label: 'Travel', value: 'Transport' },
  { label: 'Shop', value: 'Shopping' },
  { label: 'Bills', value: 'Bills' },
];

export default function TransactionsScreen() {
  const router = useRouter();
  const { transactions, profile } = useApp();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | CategoryId>('all');

  const filtered = useMemo(() => {
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter(t => filter === 'all' ? true : t.category === filter)
      .filter(t => {
        const hay = `${t.merchant} ${t.category} ${t.note || ''}`.toLowerCase();
        return hay.includes(q.toLowerCase());
      });
  }, [transactions, q, filter]);

  const grouped = useMemo(() => {
    const map: Record<string, typeof filtered> = {};
    filtered.forEach(t => {
      const k = monthLabel(t.date);
      if (!map[k]) map[k] = [];
      map[k].push(t);
    });
    return Object.entries(map);
  }, [filtered]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <Text style={styles.title}>Transactions</Text>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/add-transaction')}>
            <MaterialIcons name="add" size={22} color={colors.onPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.searchWrap}>
          <MaterialIcons name="search" size={20} color={colors.onSurfaceVariant} style={{ marginRight: 8 }} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search merchant or category" placeholderTextColor={colors.outline} style={styles.search} />
          {q ? <TouchableOpacity onPress={() => setQ('')}><MaterialIcons name="close" size={18} color={colors.onSurfaceVariant} /></TouchableOpacity> : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.page, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {filters.map(f => {
              const active = filter === f.value;
              return (
                <TouchableOpacity key={f.value} onPress={() => setFilter(f.value)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {grouped.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="receipt-long" size={48} color={colors.outlineVariant} />
            <Text style={styles.emptyTitle}>No transactions found</Text>
            <Text style={styles.emptySub}>Try a different filter or add a new transaction.</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/add-transaction')}><Text style={styles.emptyBtnText}>Add transaction</Text></TouchableOpacity>
          </View>
        ) : grouped.map(([month, items]) => (
          <View key={month} style={{ marginBottom: spacing.lg }}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>{month}</Text>
              <Text style={styles.sectionCount}>{items.length} {items.length === 1 ? 'entry' : 'entries'}</Text>
            </View>
            <View style={styles.card}>
              {items.map((t, idx) => {
                const cat = categories.find(c => c.id === t.category);
                return (
                  <TouchableOpacity key={t.id} style={[styles.txRow, idx < items.length - 1 && styles.txBorder]} onPress={() => router.push(`/transaction/${t.id}`)}>
                    <View style={[styles.txIcon, { backgroundColor: (cat?.color || colors.primary) + '1A' }]}>
                      <MaterialIcons name={(cat?.icon as any) || 'receipt'} size={20} color={cat?.color || colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.txTitle}>{t.category === 'Income' ? t.merchant : t.category}</Text>
                        {t.unusual ? <View style={styles.unusual}><Text style={styles.unusualText}>Unusual</Text></View> : null}
                      </View>
                      <Text style={styles.txSub}>{t.merchant} • {shortDate(t.date)}</Text>
                    </View>
                    <Text style={[styles.txAmt, { color: t.type === 'income' ? colors.income : colors.expense }]}>
                      {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount, profile.currency)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 20, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  title: { ...typography.headlineLg, color: colors.onPrimary },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.full, paddingHorizontal: spacing.md, minHeight: 44 },
  search: { flex: 1, ...typography.bodyMd, color: colors.onSurface, paddingVertical: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.labelMd, color: colors.onSurfaceVariant },
  chipTextActive: { color: colors.onPrimary },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  sectionLabel: { ...typography.labelMd, color: colors.onSurfaceVariant },
  sectionCount: { ...typography.labelSm, color: colors.onSurfaceVariant },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', overflow: 'hidden', ...shadow.card },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: 14, gap: 12 },
  txBorder: { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant + '55' },
  txIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  txTitle: { ...typography.titleMd, color: colors.onSurface },
  txSub: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 2 },
  txAmt: { ...typography.labelLg },
  unusual: { backgroundColor: colors.errorContainer, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  unusualText: { ...typography.labelSm, color: colors.onErrorContainer, fontSize: 10 },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: spacing.xl },
  emptyTitle: { ...typography.titleLg, color: colors.onSurface, marginTop: spacing.md },
  emptySub: { ...typography.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center', marginTop: 4 },
  emptyBtn: { marginTop: spacing.lg, backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.full },
  emptyBtnText: { ...typography.labelLg, color: colors.onPrimary },
});
