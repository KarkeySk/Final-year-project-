import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { useApp } from '../../src/context/AppContext';

export default function GoalSetup() {
  const router = useRouter();
  const { profile, completeOnboarding, addGoal } = useApp();
  const [name, setName] = useState('Emergency Fund');
  const [target, setTarget] = useState('50000');
  const [err, setErr] = useState('');
  const finish = (skip = false) => {
    if (!skip) {
      const v = Number(target.replace(/,/g, ''));
      if (!name.trim() || !v || v <= 0) { setErr('Enter a goal name and a valid target amount'); return; }
      addGoal({ name: name.trim(), target: v, current: 0, icon: 'savings' });
    }
    completeOnboarding({});
    router.replace('/(tabs)');
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.step}>Step 4 of 4</Text>
          <Text style={styles.title}>Set a savings goal</Text>
          <Text style={styles.sub}>Give your money a purpose. You can add more goals later.</Text>
        </View>
        <View style={styles.card}>
          <View style={styles.iconWrap}><MaterialIcons name="savings" size={28} color={colors.primary} /></View>
          <AppInput label="Goal name" value={name} onChangeText={setName} placeholder="Emergency Fund" icon="flag" />
          <AppInput label={`Target amount (${profile.currency})`} value={target} onChangeText={setTarget} placeholder="50000" icon="track-changes" keyboardType="numeric" style={{ marginTop: spacing.lg }} error={err} />
          <AppButton label="Finish setup" onPress={() => finish(false)} style={{ marginTop: spacing.xl }} />
          <AppButton label="Skip for now" variant="ghost" onPress={() => finish(true)} style={{ marginTop: spacing.sm }} />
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
  iconWrap: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
});
