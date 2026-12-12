import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';

export default function Welcome() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.hero}>
          <View style={styles.iconWrap}>
            <MaterialIcons name="account-balance-wallet" size={40} color={colors.onPrimary} />
          </View>
          <Text style={styles.brand}>FinSight AI</Text>
          <Text style={styles.tagline}>Smart personal finance, receipt scanning, and spending insights in one place.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Take control of your money</Text>
          <Text style={styles.body}>Track expenses, scan receipts, set budgets, and reach your savings goals with a clear view of your finances.</Text>

          <View style={styles.featureRow}>
            {[
              { icon: 'document-scanner' as const, label: 'Scan receipts' },
              { icon: 'insights' as const, label: 'See insights' },
              { icon: 'savings' as const, label: 'Hit goals' },
            ].map((f) => (
              <View key={f.label} style={styles.feature}>
                <View style={styles.featureIcon}>
                  <MaterialIcons name={f.icon} size={22} color={colors.primary} />
                </View>
                <Text style={styles.featureLabel}>{f.label}</Text>
              </View>
            ))}
          </View>

          <AppButton label="Get Started" onPress={() => router.push('/(auth)/register')} style={{ marginTop: spacing.lg }} />
          <AppButton label="I already have an account" variant="secondary" onPress={() => router.push('/(auth)/login')} style={{ marginTop: spacing.md }} />
        </View>

        <View style={styles.footer}>
          <MaterialIcons name="verified-user" size={16} color={colors.primary} />
          <Text style={styles.footerText}>Your data stays on your device in this demo build</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1 },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingTop: 48, paddingBottom: 56, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl, alignItems: 'center' },
  iconWrap: { width: 72, height: 72, borderRadius: 20, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(137,211,180,0.3)', marginBottom: spacing.lg },
  brand: { ...typography.headlineLg, color: colors.onPrimary, fontSize: 28, lineHeight: 34 },
  tagline: { ...typography.bodyMd, color: colors.onPrimaryContainer, textAlign: 'center', marginTop: spacing.sm, maxWidth: 280 },
  card: { marginHorizontal: spacing.page, marginTop: -28, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.outlineVariant + '66', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  title: { ...typography.headlineMd, color: colors.onSurface },
  body: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: spacing.sm },
  featureRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xl, gap: spacing.sm },
  feature: { flex: 1, alignItems: 'center' },
  featureIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.secondaryContainer + '80', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  featureLabel: { ...typography.labelSm, color: colors.onSurfaceVariant, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: spacing.xl, paddingHorizontal: spacing.xl },
  footerText: { ...typography.labelSm, color: colors.onSurfaceVariant, textAlign: 'center', flexShrink: 1 },
});
