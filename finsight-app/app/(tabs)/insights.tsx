import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../../src/theme/tokens';
import { buildInsights } from '../../src/services/insights';
import { formatCurrency } from '../../src/utils/format';

export default function InsightsScreen() {
  const { transactions, profile } = useApp();
  const insights = useMemo(() => buildInsights(transactions, profile.monthlyBudget), [transactions, profile.monthlyBudget]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.title}>AI Insights</Text>
          <Text style={styles.sub}>Personalized tips based on your activity</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.notice}>
            <MaterialIcons name="info-outline" size={18} color={colors.onSecondaryContainer} />
            <Text style={styles.noticeText}>These insights use sample on-device logic for the frontend demo. Real ML predictions will connect through the FastAPI backend later.</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.iconBadge}><MaterialIcons name="auto-awesome" size={20} color={colors.primary} /></View>
              <Text style={styles.cardTitle}>Spending summary</Text>
            </View>
            <Text style={styles.bodyText}>You spent {formatCurrency(insights.totalSpent, profile.currency)} this period. {insights.topCategory ? `Your highest category is ${insights.topCategory.name} at ${formatCurrency(insights.topCategory.amount, profile.currency)}.` : 'Add transactions to see category insights.'}</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.iconBadge, { backgroundColor: '#F59E0B1A' }]}><MaterialIcons name="trending-up" size={20} color={colors.warning} /></View>
              <Text style={styles.cardTitle}>Spending forecast</Text>
            </View>
            <Text style={styles.forecast}>{formatCurrency(insights.forecast, profile.currency)}</Text>
            <Text style={styles.bodyText}>Projected next-month spending based on your recent pattern.</Text>
          </View>

          {insights.unusual.length > 0 ? (
            <View style={[styles.card, { borderColor: '#D9383A33' }]}>
              <View style={styles.cardHeaderRow}>
                <View style={[styles.iconBadge, { backgroundColor: colors.errorContainer }]}><MaterialIcons name="warning-amber" size={20} color={colors.error} /></View>
                <Text style={styles.cardTitle}>Unusual spending alerts</Text>
              </View>
              {insights.unusual.map((t) => (
                <View key={t.id} style={styles.alertRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertTitle}>{t.merchant}</Text>
                    <Text style={styles.alertSub}>{t.category} • {t.date}</Text>
                  </View>
                  <Text style={styles.alertAmt}>{formatCurrency(t.amount, profile.currency)}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={[styles.iconBadge, { backgroundColor: '#0F8B5F1A' }]}><MaterialIcons name="check-circle" size={20} color={colors.income} /></View>
                <Text style={styles.cardTitle}>No unusual spending</Text>
              </View>
              <Text style={styles.bodyText}>No unusual transactions detected in your recent activity.</Text>
            </View>
          )}

          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.iconBadge, { backgroundColor: '#2563EB1A' }]}><MaterialIcons name="lightbulb" size={20} color="#2563EB" /></View>
              <Text style={styles.cardTitle}>Personalized suggestions</Text>
            </View>
            {insights.suggestions.map((s, i) => (
              <View key={i} style={styles.suggestionRow}>
                <View style={styles.bullet} />
                <Text style={[styles.bodyText, { flex: 1 }]}>{s}</Text>
              </View>
            ))}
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
  body: { padding: spacing.page, gap: spacing.lg },
  notice: { flexDirection: 'row', gap: 10, backgroundColor: colors.secondaryContainer, padding: spacing.md, borderRadius: radius.md, alignItems: 'flex-start' },
  noticeText: { ...typography.labelSm, color: colors.onSecondaryContainer, flex: 1, lineHeight: 18 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.sm },
  iconBadge: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { ...typography.titleLg, color: colors.onSurface, flex: 1 },
  bodyText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  forecast: { ...typography.headlineMd, color: colors.onSurface, marginBottom: 4 },
  alertRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.outlineVariant + '44' },
  alertTitle: { ...typography.titleMd, color: colors.onSurface },
  alertSub: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 2 },
  alertAmt: { ...typography.labelLg, color: colors.expense },
  suggestionRow: { flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 7 },
});
