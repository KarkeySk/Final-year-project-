import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../../src/theme/tokens';
import { formatCurrency, formatDate } from '../../src/utils/format';
import { categories } from '../../src/data/mock';
import { AppInput } from '../../src/components/ui/AppInput';
import { AppButton } from '../../src/components/ui/AppButton';
import { CategoryId } from '../../src/types';

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { transactions, updateTransaction, deleteTransaction, profile } = useApp();
  const tx = transactions.find(t => t.id === id);
  const [editing, setEditing] = useState(false);
  const [merchant, setMerchant] = useState(tx?.merchant || '');
  const [amount, setAmount] = useState(tx ? String(tx.amount) : '');
  const [date, setDate] = useState(tx?.date || '');
  const [note, setNote] = useState(tx?.note || '');
  const [category, setCategory] = useState<CategoryId>(tx?.category || 'Food');

  if (!tx) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}><TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity><Text style={styles.headerTitle}>Transaction</Text><View style={{ width: 40 }} /></View>
        <View style={{ padding: 24 }}><Text style={{ ...typography.bodyMd, color: colors.onSurfaceVariant }}>Transaction not found.</Text></View>
      </SafeAreaView>
    );
  }

  const cat = categories.find(c => c.id === tx.category);
  const onSave = () => {
    const amt = Number(amount.replace(/,/g, ''));
    if (!merchant.trim() || !amt || amt <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert('Check fields', 'Please provide a valid merchant, amount, and date (YYYY-MM-DD).');
      return;
    }
    updateTransaction(tx.id, { merchant: merchant.trim(), amount: amt, date, note: note.trim() || undefined, category: tx.type === 'income' ? 'Income' : category });
    setEditing(false);
  };

  const onDelete = () => {
    Alert.alert('Delete transaction', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteTransaction(tx.id); router.back(); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction Details</Text>
        <TouchableOpacity onPress={() => setEditing(e => !e)} style={styles.backBtn}><MaterialIcons name={editing ? 'close' : 'edit'} size={20} color={colors.onPrimary} /></TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <View style={[styles.iconWrap, { backgroundColor: (cat?.color || colors.primary) + '1A' }]}>
            <MaterialIcons name={(cat?.icon as any) || 'receipt'} size={28} color={cat?.color || colors.primary} />
          </View>
          <Text style={styles.merchant}>{tx.merchant}</Text>
          <Text style={[styles.amount, { color: tx.type === 'income' ? colors.income : colors.expense }]}>
            {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount, profile.currency)}
          </Text>
          <View style={styles.pill}><Text style={styles.pillText}>{tx.category}</Text></View>
        </View>

        <View style={styles.card}>
          {editing ? (
            <View style={{ gap: spacing.lg }}>
              <AppInput label="Merchant / source" value={merchant} onChangeText={setMerchant} icon="storefront" />
              <AppInput label={`Amount (${profile.currency})`} value={amount} onChangeText={setAmount} icon="payments" keyboardType="numeric" />
              <AppInput label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} icon="calendar-today" />
              {tx.type === 'expense' && (
                <View>
                  <Text style={styles.label}>Category</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {categories.filter(c => c.id !== 'Income').map(c => (
                      <TouchableOpacity key={c.id} onPress={() => setCategory(c.id)} style={[styles.catChip, category === c.id && { backgroundColor: c.color + '1A', borderColor: c.color }]}>
                        <Text style={[styles.catChipText, category === c.id && { color: c.color }]}>{c.id}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
              <AppInput label="Note" value={note} onChangeText={setNote} icon="notes" multiline />
              <AppButton label="Save changes" onPress={onSave} />
            </View>
          ) : (
            <View>
              {[
                { label: 'Type', value: tx.type === 'income' ? 'Income' : 'Expense' },
                { label: 'Category', value: tx.category },
                { label: 'Date', value: formatDate(tx.date) },
                { label: 'Note', value: tx.note || '—' },
              ].map((row, i) => (
                <View key={row.label} style={[styles.row, i > 0 && styles.rowBorder]}>
                  <Text style={styles.rowLabel}>{row.label}</Text>
                  <Text style={styles.rowValue}>{row.value}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <MaterialIcons name="delete-outline" size={20} color={colors.error} />
          <Text style={styles.deleteText}>Delete transaction</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { backgroundColor: colors.primary, paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...typography.titleLg, color: colors.onPrimary },
  content: { padding: spacing.page, gap: spacing.lg, paddingBottom: 40 },
  summaryCard: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  iconWrap: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  merchant: { ...typography.titleLg, color: colors.onSurface },
  amount: { ...typography.headlineLg, marginTop: 6 },
  pill: { marginTop: spacing.md, backgroundColor: colors.secondaryContainer + '80', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full },
  pillText: { ...typography.labelMd, color: colors.primary },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.outlineVariant + '44' },
  rowLabel: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  rowValue: { ...typography.titleMd, color: colors.onSurface, flexShrink: 1, textAlign: 'right' },
  label: { ...typography.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.sm },
  catChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  catChipText: { ...typography.labelSm, color: colors.onSurfaceVariant },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: '#D9383A44', backgroundColor: '#FFF8F7' },
  deleteText: { ...typography.labelLg, color: colors.error },
});
