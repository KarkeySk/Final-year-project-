import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius, shadow } from '../src/theme/tokens';
import { AppInput } from '../src/components/ui/AppInput';
import { AppButton } from '../src/components/ui/AppButton';
import { useApp } from '../src/context/AppContext';
import { categories } from '../src/data/mock';
import { CategoryId } from '../src/types';
import { suggestCategory } from '../src/services/insights';

type Extracted = { merchant: string; date: string; amount: number; category: CategoryId; confidence: number; items: { name: string; price: number }[]; uncertainFields: string[] };

export default function ReceiptReview() {
  const router = useRouter();
  const { addTransaction, profile } = useApp();
  const params = useLocalSearchParams<{ imageUri?: string; data?: string }>();
  const extracted: Extracted | null = useMemo(() => {
    try { return params.data ? JSON.parse(params.data) : null; } catch { return null; }
  }, [params.data]);

  const [merchant, setMerchant] = useState(extracted?.merchant || '');
  const [amount, setAmount] = useState(extracted ? String(extracted.amount) : '');
  const [date, setDate] = useState(extracted?.date || '');
  const [category, setCategory] = useState<CategoryId>(extracted?.category || suggestCategory(extracted?.merchant || ''));
  const [note, setNote] = useState('Scanned from receipt');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const confidence = extracted?.confidence ?? 0;
  const uncertain = new Set(extracted?.uncertainFields || []);

  const save = () => {
    const e: Record<string, string> = {};
    const amt = Number(amount.replace(/,/g, ''));
    if (!merchant.trim()) e.merchant = 'Merchant is required';
    if (!amt || amt <= 0) e.amount = 'Enter a valid amount';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) e.date = 'Use format YYYY-MM-DD';
    setErrors(e);
    if (Object.keys(e).length) return;
    addTransaction({
      type: 'expense',
      amount: amt,
      category,
      merchant: merchant.trim(),
      date,
      note: note.trim() || undefined,
      receiptUri: params.imageUri,
    });
    Alert.alert('Transaction saved', 'Receipt transaction was saved after your review.', [
      { text: 'OK', onPress: () => router.replace('/(tabs)/transactions') },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Receipt Details</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="refresh" size={20} color={colors.onPrimary} /></TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.confidence}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <MaterialIcons name="check-circle" size={20} color={colors.primary} />
            <Text style={styles.confText}>PaddleOCR Extraction Complete</Text>
          </View>
          <Text style={styles.confPct}>{Math.round(confidence * 100)}%</Text>
        </View>

        <View style={styles.summaryCard}>
          {params.imageUri ? <Image source={{ uri: params.imageUri }} style={styles.thumb} /> : <View style={[styles.thumb, styles.thumbPlaceholder]}><MaterialIcons name="receipt" size={28} color={colors.primary} /></View>}
          <Text style={styles.merchantName}>{merchant || 'Merchant'}</Text>
          <Text style={styles.amountText}>{profile.currency} {Number(amount || 0).toLocaleString()}</Text>
          <View style={styles.pill}><MaterialIcons name="label" size={14} color={colors.primary} /><Text style={styles.pillText}>{category}</Text></View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Review & edit extracted fields</Text>
          <Text style={styles.sectionSub}>Confirm the details below before saving. Nothing is saved automatically.</Text>

          {uncertain.size > 0 && (
            <View style={styles.warnBanner}>
              <MaterialIcons name="warning-amber" size={18} color={colors.warning} />
              <Text style={styles.warnText}>Some fields may need review: {[...uncertain].join(', ')}.</Text>
            </View>
          )}

          <AppInput label="Merchant" value={merchant} onChangeText={setMerchant} icon="storefront" error={errors.merchant} />
          <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
            <View style={{ flex: 1 }}>
              <AppInput label={`Amount (${profile.currency})`} value={amount} onChangeText={setAmount} icon="payments" keyboardType="numeric" error={errors.amount} />
            </View>
            <View style={{ flex: 1 }}>
              <AppInput label="Date" value={date} onChangeText={setDate} icon="calendar-today" placeholder="YYYY-MM-DD" error={errors.date} />
            </View>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <Text style={styles.label}>Suggested category (editable)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {categories.filter(c => c.id !== 'Income').map(c => (
                <TouchableOpacity key={c.id} onPress={() => setCategory(c.id)} style={[styles.catChip, category === c.id && { backgroundColor: c.color + '1A', borderColor: c.color }]}>
                  <Text style={[styles.catChipText, category === c.id && { color: c.color }]}>{c.id}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <AppInput label="Note" value={note} onChangeText={setNote} icon="notes" style={{ marginTop: spacing.lg }} />

          {extracted?.items?.length ? (
            <View style={styles.itemsBox}>
              <Text style={styles.label}>Extracted line items</Text>
              {extracted.items.map((it, i) => (
                <View key={i} style={styles.itemRow}>
                  <Text style={styles.itemName}>{it.name}</Text>
                  <Text style={styles.itemPrice}>{profile.currency} {it.price.toLocaleString()}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <AppButton label="Confirm & save transaction" onPress={save} />
        <AppButton label="Retake / choose another" variant="ghost" onPress={() => router.back()} style={{ marginTop: spacing.sm }} />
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
  confidence: { backgroundColor: colors.secondaryContainer + '80', borderRadius: radius.lg, padding: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: colors.secondaryContainer },
  confText: { ...typography.labelMd, color: colors.onSurface },
  confPct: { ...typography.mono, color: colors.primary },
  summaryCard: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  thumb: { width: 72, height: 72, borderRadius: 16, marginBottom: spacing.md, backgroundColor: colors.surfaceContainer },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  merchantName: { ...typography.titleLg, color: colors.onSurface, textAlign: 'center' },
  amountText: { ...typography.display, color: colors.onSurface, marginTop: 4, fontSize: 28, lineHeight: 34 },
  pill: { marginTop: spacing.md, backgroundColor: colors.secondaryContainer + '80', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillText: { ...typography.labelMd, color: colors.primary },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  sectionTitle: { ...typography.titleLg, color: colors.onSurface },
  sectionSub: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 4, marginBottom: spacing.lg },
  warnBanner: { flexDirection: 'row', gap: 8, backgroundColor: '#FFF8E6', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.lg, alignItems: 'flex-start' },
  warnText: { ...typography.labelSm, color: '#7A4B00', flex: 1 },
  label: { ...typography.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.sm },
  catChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  catChipText: { ...typography.labelSm, color: colors.onSurfaceVariant },
  itemsBox: { marginTop: spacing.lg, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.outlineVariant + '55' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  itemName: { ...typography.bodyMd, color: colors.onSurface },
  itemPrice: { ...typography.mono, color: colors.onSurfaceVariant },
});
