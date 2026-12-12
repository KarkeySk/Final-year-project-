import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { useApp } from '../../src/context/AppContext';

export default function IncomeScreen() {
  const router = useRouter();
  const { profile, setProfile } = useApp();
  const [income, setIncome] = useState(String(profile.monthlyIncome || ''));
  const [err, setErr] = useState('');
  const next = () => {
    const v = Number(income.replace(/,/g, ''));
    if (!v || v <= 0) { setErr('Enter a valid monthly income'); return; }
    setProfile({ ...profile, monthlyIncome: v });
    router.push('/(onboarding)/budget');
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.step}>Step 2 of 4</Text>
          <Text style={styles.title}>Monthly income</Text>
          <Text style={styles.sub}>Tell us your typical monthly income so we can personalize insights.</Text>
        </View>
        <View style={styles.card}>
          <AppInput label={`Monthly income (${profile.currency})`} value={income} onChangeText={setIncome} placeholder="60000" icon="payments" keyboardType="numeric" error={err} />
          <Text style={styles.hint}>You can change this later in Profile settings.</Text>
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
  hint: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: spacing.sm },
});
