import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { useApp } from '../../src/context/AppContext';

const currencies = [
  { code: 'NPR', label: 'Nepalese Rupee', symbol: 'Rs.' },
  { code: 'USD', label: 'US Dollar', symbol: '$' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'GBP', label: 'British Pound', symbol: '£' },
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
  { code: 'AUD', label: 'Australian Dollar', symbol: 'A$' },
];

export default function CurrencyScreen() {
  const router = useRouter();
  const { profile, setProfile } = useApp();
  const [selected, setSelected] = useState(profile.currency || 'NPR');
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.hero}>
          <Text style={styles.step}>Step 1 of 4</Text>
          <Text style={styles.title}>Choose your currency</Text>
          <Text style={styles.sub}>This will be used across your dashboard and reports.</Text>
        </View>
        <View style={styles.card}>
          {currencies.map((c) => {
            const active = selected === c.code;
            return (
              <TouchableOpacity key={c.code} style={[styles.row, active && styles.rowActive]} onPress={() => setSelected(c.code)}>
                <View style={[styles.symbol, active && { backgroundColor: colors.primary }]}>
                  <Text style={[styles.symbolText, active && { color: colors.onPrimary }]}>{c.symbol}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.code}>{c.code}</Text>
                  <Text style={styles.label}>{c.label}</Text>
                </View>
                {active ? <MaterialIcons name="check-circle" size={22} color={colors.primary} /> : <View style={styles.radio} />}
              </TouchableOpacity>
            );
          })}
          <AppButton label="Continue" onPress={() => { setProfile({ ...profile, currency: selected }); router.push('/(onboarding)/income'); }} style={{ marginTop: spacing.lg }} />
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
  card: { marginHorizontal: spacing.page, marginTop: -24, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', marginBottom: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8, borderRadius: radius.md, marginBottom: 6 },
  rowActive: { backgroundColor: colors.secondaryContainer + '55' },
  symbol: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.surfaceContainer, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  symbolText: { ...typography.labelLg, color: colors.onSurface },
  code: { ...typography.titleMd, color: colors.onSurface },
  label: { ...typography.labelSm, color: colors.onSurfaceVariant },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.outlineVariant },
});
