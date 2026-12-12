import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius, shadow } from '../src/theme/tokens';
import { useApp } from '../src/context/AppContext';
import { formatCurrency } from '../src/utils/format';

export default function NotificationsScreen() {
  const router = useRouter();
  const { transactions, profile, budgets } = useApp();
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalSpent = expenses.reduce((s, t) => s + t.amount, 0);
  const unusual = expenses.filter(t => t.unusual);

  const items = [
    { icon: 'warning-amber' as const, color: colors.warning, title: 'Budget check', body: totalSpent > profile.monthlyBudget ? `You've exceeded your monthly budget of ${formatCurrency(profile.monthlyBudget, profile.currency)}.` : `You're within your monthly budget. ${formatCurrency(profile.monthlyBudget - totalSpent, profile.currency)} remaining.` , time: 'Today' },
    ...unusual.map(t => ({ icon: 'notification-important' as const, color: colors.expense, title: 'Unusual spending detected', body: `${t.merchant} — ${formatCurrency(t.amount, profile.currency)} was flagged as unusual.`, time: t.date })),
    { icon: 'auto-awesome' as const, color: colors.primary, title: 'Insight ready', body: 'Your monthly spending summary is ready to view in AI Insights.', time: 'Today' },
    { icon: 'savings' as const, color: colors.income, title: 'Savings reminder', body: 'Small consistent deposits help you reach your goals faster.', time: 'This week' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.sub}>Alerts and reminders</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {items.map((n, i) => (
          <View key={i} style={styles.card}>
            <View style={[styles.iconWrap, { backgroundColor: n.color + '18' }]}><MaterialIcons name={n.icon} size={20} color={n.color} /></View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={styles.cardTitle}>{n.title}</Text>
                <Text style={styles.time}>{n.time}</Text>
              </View>
              <Text style={styles.body}>{n.body}</Text>
            </View>
          </View>
        ))}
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
  content: { padding: spacing.page, gap: spacing.md, paddingBottom: 40 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', flexDirection: 'row', gap: 12, ...shadow.card },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { ...typography.titleMd, color: colors.onSurface, flex: 1 },
  time: { ...typography.labelSm, color: colors.onSurfaceVariant },
  body: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 4 },
});
