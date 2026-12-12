import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { useApp } from '../../src/context/AppContext';

export default function BudgetSetup() {
  const router = useRouter();
  const { profile, setProfile } = useApp();
  const [budget, setBudget] = useState(String(profile.monthlyBudget || ''));
  const [err, setErr] = useState('');
  const next = () => {
    const v = Number(budget.replace(/,/g, ''));
    if (!v || v <= 0) { setErr('Enter a valid monthly budget'); return; }
    setProfile({ ...profile, monthlyBudget: v });
    router.push('/(onboarding)/goal');
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.step}>Step 3 of 4</Text>
          <Text style={styles.title}>Set a monthly budget</Text>
          <Text style={styles.sub}>A clear limit helps you stay on track and get useful alerts.</Text>
        </View>
        <View style={styles.card}>
          <AppInput label={`Monthly budget (${profile.currency})`} value={budget} onChangeText={setBudget} placeholder="20000" icon="account-balance" keyboardType="numeric" error={err} />
          <View style={styles.tip}>
            <Text style={styles.tipText}>Tip: A common starting point is 50-70% of your monthly income.</Text>
          </View>
          <AppButton label="Continue" onPress={next} style={{ marginTop: spacing.xl }} />
          <AppButton label="Back" variant="ghost" onPress={() => router.back()} style={{ marginTop: spacing.sm }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingTop: 28, paddingBottom: 44, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  step: { ...typography.labelMd, color: colors.onPrimaryContainer, marginBottom: 6 },
  title: { ...typography.headlineLg, color: colors.onPrimary },
  sub: { ...typography.bodyMd, color: colors.onPrimaryContainer, marginTop: 6 },
  card: { marginHorizontal: spacing.page, marginTop: -24, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  tip: { marginTop: spacing.md, backgroundColor: colors.secondaryContainer + '70', padding: spacing.md, borderRadius: radius.md },
  tipText: { ...typography.bodyMd, color: colors.onSecondaryContainer },
});
