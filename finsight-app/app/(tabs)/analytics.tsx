import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Svg, { Rect, Line, Text as SvgText, Circle, Polyline } from 'react-native-svg';
import { useApp } from '../../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../../src/theme/tokens';
import { formatCurrency } from '../../src/utils/format';
import { categories } from '../../src/data/mock';

export default function Analytics() {
  const router = useRouter();
  const { transactions, profile } = useApp();
  const expenses = transactions.filter(t => t.type === 'expense');
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenseTotal = expenses.reduce((s, t) => s + t.amount, 0);

  const byCat = useMemo(() => {
    const m: Record<string, number> = {};
    expenses.forEach(t => { m[t.category] = (m[t.category] || 0) + t.amount; });
    return categories.filter(c => c.id !== 'Income').map(c => ({ ...c, amount: m[c.id] || 0 })).filter(c => c.amount > 0).sort((a,b)=>b.amount-a.amount);
  }, [expenses]);
  const maxCat = Math.max(1, ...byCat.map(c => c.amount));

  // monthly trend mock (last 6 months)
  const months = ['Jul','Aug','Sep','Oct','Nov','Dec'];
  const trend = [9200, 11500, 10800, 13200, 12100, Math.max(14770, expenseTotal)];
  const maxTrend = Math.max(...trend, 1);
  const chartW = Dimensions.get('window').width - spacing.page * 2 - spacing.lg * 2;
  const chartH = 140;
  const points = trend.map((v, i) => {
    const x = (i / (trend.length - 1)) * (chartW - 20) + 10;
    const y = chartH - 20 - (v / maxTrend) * (chartH - 40);
    return `${x},${y}`;
  }).join(' ');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={styles.title}>Analytics</Text>
              <Text style={styles.sub}>Spending insights & trends</Text>
            </View>
            <View style={styles.pill}><Text style={styles.pillText}>Dec 2026</Text></View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.tabRow}>
            {[{label:'Overview', route:'/(tabs)'},{label:'Budget', route:'/budgets'},{label:'Goals', route:'/goals'},{label:'Categories', route:'/categories'}].map((t) => (
              <TouchableOpacity key={t.label} style={styles.tab} onPress={() => router.push(t.route as any)}>
                <Text style={styles.tabText}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, { flex: 1 }]}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={[styles.summaryValue, { color: colors.income }]}>{formatCurrency(income, profile.currency)}</Text>
            </View>
            <View style={[styles.summaryCard, { flex: 1 }]}>
              <Text style={styles.summaryLabel}>Expenses</Text>
              <Text style={[styles.summaryValue, { color: colors.expense }]}>{formatCurrency(expenseTotal, profile.currency)}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Spending Trend</Text>
              <Text style={styles.muted}>Last 6 months</Text>
            </View>
            <Svg width={chartW} height={chartH}>
              <Line x1="10" y1={chartH-20} x2={chartW-10} y2={chartH-20} stroke={colors.outlineVariant} strokeWidth="1" />
              <Polyline points={points} fill="none" stroke={colors.primary} strokeWidth="2.5" />
              {trend.map((v, i) => {
                const x = (i / (trend.length - 1)) * (chartW - 20) + 10;
                const y = chartH - 20 - (v / maxTrend) * (chartH - 40);
                return <Circle key={i} cx={x} cy={y} r={i === trend.length - 1 ? 4 : 3} fill={i === trend.length - 1 ? colors.primary : colors.primaryContainer} />;
              })}
              {months.map((m, i) => {
                const x = (i / (trend.length - 1)) * (chartW - 20) + 10;
                return <SvgText key={m} x={x} y={chartH - 4} fontSize="10" fill={colors.onSurfaceVariant} textAnchor="middle">{m}</SvgText>;
              })}
            </Svg>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Category Breakdown</Text>
            </View>
            {byCat.map((c) => (
              <View key={c.id} style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <MaterialIcons name={c.icon as any} size={16} color={c.color} />
                    <Text style={styles.catName}>{c.id}</Text>
                  </View>
                  <Text style={styles.catAmt}>{formatCurrency(c.amount, profile.currency)}</Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${Math.max(6, (c.amount / maxCat) * 100)}%`, backgroundColor: c.color }]} />
                </View>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Income vs Expenses</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-end', height: 160, paddingTop: 10 }}>
              {[{ label: 'Income', value: income, color: colors.income }, { label: 'Expenses', value: expenseTotal, color: colors.expense }].map((b) => {
                const max = Math.max(income, expenseTotal, 1);
                const h = Math.max(8, (b.value / max) * 120);
                return (
                  <View key={b.label} style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={{ ...typography.labelSm, color: colors.onSurfaceVariant, marginBottom: 6 }}>{formatCurrency(b.value, profile.currency)}</Text>
                    <View style={{ width: '60%', height: h, backgroundColor: b.color, borderRadius: 8 }} />
                    <Text style={{ ...typography.labelMd, color: colors.onSurface, marginTop: 8 }}>{b.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 24, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  title: { ...typography.headlineLg, color: colors.onPrimary },
  sub: { ...typography.labelMd, color: colors.onPrimaryContainer, marginTop: 4 },
  pill: { backgroundColor: colors.primaryContainer, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full, borderWidth: 1, borderColor: 'rgba(137,211,180,0.3)' },
  pillText: { ...typography.labelMd, color: colors.onPrimary },
  body: { padding: spacing.page, gap: spacing.lg },
  tabRow: { flexDirection: 'row', backgroundColor: colors.surfaceContainerLow, borderRadius: radius.full, padding: 4, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: radius.full },
  tabText: { ...typography.labelSm, color: colors.onSurfaceVariant },
  summaryRow: { flexDirection: 'row', gap: spacing.md },
  summaryCard: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  summaryLabel: { ...typography.labelMd, color: colors.onSurfaceVariant },
  summaryValue: { ...typography.titleLg, marginTop: 4 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.titleLg, color: colors.onSurface },
  muted: { ...typography.labelSm, color: colors.onSurfaceVariant },
  catName: { ...typography.bodyMd, color: colors.onSurface },
  catAmt: { ...typography.labelMd, color: colors.onSurface },
  barTrack: { height: 8, backgroundColor: colors.surfaceContainerHigh, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
});
