import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../../src/theme/tokens';
import { formatCurrency, shortDate } from '../../src/utils/format';
import { categories } from '../../src/data/mock';
import Svg, { Circle } from 'react-native-svg';

export default function Dashboard() {
  const router = useRouter();
  const { profile, transactions } = useApp();
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

  const byCat: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
  const totalExp = Object.values(byCat).reduce((a, b) => a + b, 0) || 1;
  const catData = categories.filter(c => c.id !== 'Income' && byCat[c.id]).map(c => ({ ...c, value: byCat[c.id], pct: Math.round((byCat[c.id] / totalExp) * 100) }));
  // donut
  const r = 44; const circ = 2 * Math.PI * r;
  let offset = 0;
  const segments = catData.map(c => { const len = (c.value / totalExp) * circ; const seg = { ...c, len, offset }; offset += len; return seg; });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{profile.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</Text></View>
              <View>
                <Text style={styles.greeting}>Good Morning,</Text>
                <Text style={styles.name}>{profile.name.split(' ')[0]}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notifBtn} onPress={() => router.push('/notifications')}>
              <MaterialIcons name="notifications-none" size={22} color={colors.onPrimary} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balance}>{formatCurrency(balance, profile.currency)}</Text>
          <View style={styles.splitRow}>
            <View style={styles.splitCard}>
              <View style={[styles.splitIcon, { backgroundColor: '#0F8B5F22' }]}><MaterialIcons name="south" size={18} color={colors.income} /></View>
              <View>
                <Text style={styles.splitLabel}>Income</Text>
                <Text style={styles.splitValue}>{formatCurrency(income, profile.currency)}</Text>
              </View>
            </View>
            <View style={styles.splitCard}>
              <View style={[styles.splitIcon, { backgroundColor: '#D9383A22' }]}><MaterialIcons name="north" size={18} color={colors.expense} /></View>
              <View>
                <Text style={styles.splitLabel}>Expenses</Text>
                <Text style={styles.splitValue}>{formatCurrency(expense, profile.currency)}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.tabRow}>
            {[{label:'Overview', route:'/(tabs)'},{label:'Budget', route:'/budgets'},{label:'Goals', route:'/goals'},{label:'Categories', route:'/categories'}].map((t, i) => (
              <TouchableOpacity key={t.label} style={[styles.tab, i===0 && styles.tabActive]} onPress={() => i!==0 && router.push(t.route as any)}>
                <Text style={[styles.tabText, i===0 && styles.tabTextActive]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Spending Overview</Text>
              <View style={styles.pill}><Text style={styles.pillText}>Dec 2026</Text></View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
                <Svg width={120} height={120} viewBox="0 0 120 120">
                  <Circle cx={60} cy={60} r={r} stroke="#ECEFEB" strokeWidth={18} fill="none" />
                  {segments.map((s) => (
                    <Circle key={s.id} cx={60} cy={60} r={r} stroke={s.color} strokeWidth={18} fill="none"
                      strokeDasharray={`${s.len} ${circ}`} strokeDashoffset={-s.offset} rotation={-90} originX={60} originY={60} />
                  ))}
                </Svg>
                <View style={{ position: 'absolute', alignItems: 'center' }}>
                  <Text style={{ ...typography.labelSm, color: colors.onSurfaceVariant }}>NPR</Text>
                  <Text style={{ ...typography.labelLg, color: colors.onSurface }}>{Math.round(totalExp/100)/10}k</Text>
                </View>
              </View>
              <View style={{ flex: 1, gap: 8 }}>
                {catData.slice(0,4).map(c => (
                  <View key={c.id} style={styles.legendRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.color }} />
                      <Text style={styles.legendLabel}>{c.id}</Text>
                    </View>
                    <Text style={styles.legendPct}>{c.pct}%</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.quickRow}>
            <TouchableOpacity style={styles.quickPrimary} onPress={() => router.push('/scan')}>
              <MaterialIcons name="document-scanner" size={22} color={colors.onPrimary} />
              <Text style={styles.quickPrimaryText}>Scan Receipt</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickSecondary} onPress={() => router.push('/add-transaction')}>
              <MaterialIcons name="add" size={22} color={colors.primary} />
              <Text style={styles.quickSecondaryText}>Add Transaction</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Recent Transactions</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}><Text style={styles.link}>See all</Text></TouchableOpacity>
            </View>
            {recent.map((t, idx) => {
              const cat = categories.find(c => c.id === t.category);
              return (
                <TouchableOpacity key={t.id} style={[styles.txRow, idx < recent.length - 1 && styles.txBorder]} onPress={() => router.push(`/transaction/${t.id}`)}>
                  <View style={[styles.txIcon, { backgroundColor: (cat?.color || colors.primary) + '1A' }]}>
                    <MaterialIcons name={(cat?.icon as any) || 'receipt'} size={20} color={cat?.color || colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{t.merchant}</Text>
                    <Text style={styles.txSub}>{t.category} • {shortDate(t.date)}</Text>
                  </View>
                  <Text style={[styles.txAmt, { color: t.type === 'income' ? colors.income : colors.expense }]}>
                    {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount, profile.currency)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 24, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryContainer, borderWidth: 1, borderColor: 'rgba(137,211,180,0.4)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...typography.labelLg, color: colors.onPrimary },
  greeting: { ...typography.labelSm, color: colors.onPrimaryContainer },
  name: { ...typography.titleLg, color: colors.onPrimary },
  notifBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFB4AB', borderWidth: 1, borderColor: colors.primaryContainer },
  balanceLabel: { ...typography.labelMd, color: colors.onPrimaryContainer },
  balance: { ...typography.display, color: colors.onPrimary, marginTop: 4, marginBottom: spacing.lg },
  splitRow: { flexDirection: 'row', gap: spacing.md },
  splitCard: { flex: 1, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 10 },
  splitIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  splitLabel: { ...typography.labelSm, color: colors.onSurfaceVariant },
  splitValue: { ...typography.labelLg, color: colors.onSurface, marginTop: 2 },
  body: { paddingHorizontal: spacing.page, paddingTop: spacing.lg, gap: spacing.lg },
  tabRow: { flexDirection: 'row', backgroundColor: colors.surfaceContainerLow, borderRadius: radius.full, padding: 4, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: radius.full },
  tabActive: { backgroundColor: colors.primary },
  tabText: { ...typography.labelSm, color: colors.onSurfaceVariant },
  tabTextActive: { color: colors.onPrimary },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.titleLg, color: colors.onSurface },
  pill: { backgroundColor: colors.secondaryContainer + '80', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  pillText: { ...typography.labelMd, color: colors.primary },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  legendLabel: { ...typography.bodyMd, color: colors.onSurface },
  legendPct: { ...typography.labelMd, color: colors.onSurface },
  quickRow: { flexDirection: 'row', gap: spacing.md },
  quickPrimary: { flex: 1, backgroundColor: colors.primary, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  quickPrimaryText: { ...typography.labelLg, color: colors.onPrimary },
  quickSecondary: { flex: 1, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, borderWidth: 1, borderColor: colors.outlineVariant },
  quickSecondaryText: { ...typography.labelLg, color: colors.primary },
  link: { ...typography.labelMd, color: colors.primary },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  txBorder: { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant + '55' },
  txIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  txTitle: { ...typography.titleMd, color: colors.onSurface },
  txSub: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 2 },
  txAmt: { ...typography.labelLg },
});
