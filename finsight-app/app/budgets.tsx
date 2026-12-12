import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../src/theme/tokens';
import { categories } from '../src/data/mock';
import { formatCurrency } from '../src/utils/format';
import { AppInput } from '../src/components/ui/AppInput';
import { AppButton } from '../src/components/ui/AppButton';

export default function BudgetsScreen() {
  const router = useRouter();
  const { budgets, setBudgets, transactions, profile } = useApp();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>(() => Object.fromEntries(budgets.map(b => [b.category, String(b.limit)])));

  const spentByCat = useMemo(() => {
    const m: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { m[t.category] = (m[t.category] || 0) + t.amount; });
    return m;
  }, [transactions]);

  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + (spentByCat[b.category] || 0), 0);

  const save = () => {
    const next = budgets.map(b => {
      const v = Number((draft[b.category] || '').replace(/,/g, ''));
      return { ...b, limit: v > 0 ? v : b.limit };
    });
    setBudgets(next);
    setEditing(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Budgets</Text>
          <Text style={styles.sub}>Monthly limits by category</Text>
        </View>
        <TouchableOpacity onPress={() => { setDraft(Object.fromEntries(budgets.map(b => [b.category, String(b.limit)]))); setEditing(e => !e); }} style={styles.backBtn}>
          <MaterialIcons name={editing ? 'close' : 'edit'} size={20} color={colors.onPrimary} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.summaryLabel}>Overall budget</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalSpent, profile.currency)} / {formatCurrency(totalLimit, profile.currency)}</Text>
          </View>
          <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, (totalSpent / Math.max(1, totalLimit)) * 100)}%`, backgroundColor: totalSpent > totalLimit ? colors.expense : colors.primary }]} /></View>
          <Text style={styles.summaryHint}>{totalSpent > totalLimit ? 'You are over your total budget.' : `${formatCurrency(Math.max(0, totalLimit - totalSpent), profile.currency)} remaining this month.`}</Text>
        </View>

        <View style={styles.card}>
          {budgets.map((b, idx) => {
            const cat = categories.find(c => c.id === b.category);
            const spent = spentByCat[b.category] || 0;
            const pct = Math.min(100, (spent / Math.max(1, b.limit)) * 100);
            const over = spent > b.limit;
            return (
              <View key={b.category} style={[styles.row, idx > 0 && styles.rowBorder]}>
                <View style={styles.rowTop}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                    <View style={[styles.icon, { backgroundColor: (cat?.color || colors.primary) + '1A' }]}>
                      <MaterialIcons name={(cat?.icon as any) || 'category'} size={18} color={cat?.color || colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.catName}>{b.category}</Text>
                      <Text style={styles.catMeta}>{formatCurrency(spent, profile.currency)} of {formatCurrency(b.limit, profile.currency)}</Text>
                    </View>
                  </View>
                  {over ? <Text style={styles.over}>Over</Text> : <Text style={styles.pct}>{Math.round(pct)}%</Text>}
                </View>
                <View style={styles.track}><View style={[styles.fill, { width: `${pct}%`, backgroundColor: over ? colors.expense : (cat?.color || colors.primary) }]} /></View>
                {editing && (
                  <View style={{ marginTop: 10 }}>
                    <AppInput label={`Limit (${profile.currency})`} value={draft[b.category] || ''} onChangeText={(v) => setDraft(d => ({ ...d, [b.category]: v }))} keyboardType="numeric" />
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {editing && <AppButton label="Save budgets" onPress={save} />}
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
  content: { padding: spacing.page, gap: spacing.lg, paddingBottom: 40 },
  summary: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  summaryLabel: { ...typography.titleMd, color: colors.onSurface },
  summaryValue: { ...typography.labelMd, color: colors.onSurfaceVariant },
  summaryHint: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 8 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  row: { paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.outlineVariant + '44' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  catName: { ...typography.titleMd, color: colors.onSurface },
  catMeta: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 2 },
  pct: { ...typography.labelMd, color: colors.onSurfaceVariant },
  over: { ...typography.labelMd, color: colors.error },
  track: { height: 8, backgroundColor: colors.surfaceContainerHigh, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
