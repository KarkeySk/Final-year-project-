import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../src/theme/tokens';
import { AppInput } from '../src/components/ui/AppInput';
import { AppButton } from '../src/components/ui/AppButton';
import { useApp } from '../src/context/AppContext';
import { categories } from '../src/data/mock';
import { CategoryId, TransactionType } from '../src/types';
import { todayISO } from '../src/utils/format';

export default function AddTransaction() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const { addTransaction, profile } = useApp();
  const [type, setType] = useState<TransactionType>((params.type as TransactionType) || 'expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryId>('Food');
  const [date, setDate] = useState(todayISO());
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    const e: Record<string, string> = {};
    const amt = Number(amount.replace(/,/g, ''));
    if (!amt || amt <= 0) e.amount = 'Enter a valid amount';
    if (!merchant.trim()) e.merchant = type === 'income' ? 'Enter a source name' : 'Enter a merchant name';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) e.date = 'Use format YYYY-MM-DD';
    setErrors(e);
    if (Object.keys(e).length) return;
    addTransaction({
      type,
      amount: amt,
      category: type === 'income' ? 'Income' : category,
      merchant: merchant.trim(),
      date,
      note: note.trim() || undefined,
    });
    Alert.alert('Saved', 'Transaction added successfully.', [{ text: 'OK', onPress: () => router.back() }]);
  };

  const catOptions = categories.filter(c => c.id !== 'Income');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="close" size={22} color={colors.onSurface} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Add Transaction</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.segment}>
          {(['expense', 'income'] as TransactionType[]).map((t) => (
            <TouchableOpacity key={t} style={[styles.segBtn, type === t && styles.segActive]} onPress={() => setType(t)}>
              <Text style={[styles.segText, type === t && styles.segTextActive]}>{t === 'expense' ? 'Expense' : 'Income'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <AppInput label={`Amount (${profile.currency})`} value={amount} onChangeText={setAmount} placeholder="0" icon="payments" keyboardType="numeric" error={errors.amount} />
        <AppInput label={type === 'income' ? 'Source' : 'Merchant / name'} value={merchant} onChangeText={setMerchant} placeholder={type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Himalayan Java'} icon="storefront" error={errors.merchant} style={{ marginTop: spacing.lg }} />
        <AppInput label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="2026-12-12" icon="calendar-today" error={errors.date} style={{ marginTop: spacing.lg }} />

        {type === 'expense' && (
          <View style={{ marginTop: spacing.lg }}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.catGrid}>
              {catOptions.map((c) => {
                const active = category === c.id;
                return (
                  <TouchableOpacity key={c.id} style={[styles.catItem, active && { borderColor: c.color, backgroundColor: c.color + '12' }]} onPress={() => setCategory(c.id)}>
                    <MaterialIcons name={c.icon as any} size={20} color={active ? c.color : colors.onSurfaceVariant} />
                    <Text style={[styles.catLabel, active && { color: c.color }]}>{c.id}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <AppInput label="Note (optional)" value={note} onChangeText={setNote} placeholder="Add a note" icon="notes" multiline style={{ marginTop: spacing.lg }} />

        <AppButton label="Save transaction" onPress={save} style={{ marginTop: spacing.xl }} />
        <AppButton label="Cancel" variant="ghost" onPress={() => router.back()} style={{ marginTop: spacing.sm }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.page, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant + '44' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceContainer, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...typography.titleLg, color: colors.onSurface },
  content: { padding: spacing.page, paddingBottom: 40 },
  segment: { flexDirection: 'row', backgroundColor: colors.surfaceContainerLow, borderRadius: radius.full, padding: 4, marginBottom: spacing.xl, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  segBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.full },
  segActive: { backgroundColor: colors.primary },
  segText: { ...typography.labelLg, color: colors.onSurfaceVariant },
  segTextActive: { color: colors.onPrimary },
  label: { ...typography.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.sm },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catItem: { width: '30%', minWidth: 90, flexGrow: 1, backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '66', borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', gap: 6 },
  catLabel: { ...typography.labelSm, color: colors.onSurfaceVariant },
});
