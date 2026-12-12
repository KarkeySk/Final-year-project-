import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../src/theme/tokens';
import { formatCurrency } from '../src/utils/format';
import { AppInput } from '../src/components/ui/AppInput';
import { AppButton } from '../src/components/ui/AppButton';

export default function GoalsScreen() {
  const router = useRouter();
  const { goals, addGoal, updateGoal, deleteGoal, profile } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');

  const onAdd = () => {
    const t = Number(target.replace(/,/g, ''));
    const c = Number((current || '0').replace(/,/g, ''));
    if (!name.trim() || !t || t <= 0) { Alert.alert('Missing info', 'Enter a goal name and target amount.'); return; }
    addGoal({ name: name.trim(), target: t, current: Math.max(0, c), icon: 'savings' });
    setName(''); setTarget(''); setCurrent(''); setShowAdd(false);
  };

  const addMoney = (id: string, currentVal: number) => {
    Alert.prompt?.(
      'Add savings',
      'Enter amount to add',
      [{ text: 'Cancel', style: 'cancel' }, { text: 'Add', onPress: (v?: string) => { const n = Number((v || '').replace(/,/g, '')); if (n > 0) updateGoal(id, { current: currentVal + n }); } }],
      'plain-text'
    );
    // Fallback for Android (Alert.prompt iOS only)
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Savings Goals</Text>
          <Text style={styles.sub}>Track progress toward what matters</Text>
        </View>
        <TouchableOpacity onPress={() => setShowAdd(true)} style={styles.backBtn}><MaterialIcons name="add" size={22} color={colors.onPrimary} /></TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {goals.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="savings" size={48} color={colors.outlineVariant} />
            <Text style={styles.emptyTitle}>No goals yet</Text>
            <Text style={styles.emptySub}>Create a savings goal to start tracking your progress.</Text>
            <AppButton label="Create goal" onPress={() => setShowAdd(true)} style={{ marginTop: spacing.lg }} />
          </View>
        ) : goals.map((g) => {
          const pct = Math.min(100, (g.current / Math.max(1, g.target)) * 100);
          return (
            <View key={g.id} style={styles.card}>
              <View style={styles.rowTop}>
                <View style={styles.icon}><MaterialIcons name={(g.icon as any) || 'savings'} size={22} color={colors.primary} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.goalName}>{g.name}</Text>
                  <Text style={styles.goalMeta}>{formatCurrency(g.current, profile.currency)} of {formatCurrency(g.target, profile.currency)}</Text>
                </View>
                <TouchableOpacity onPress={() => Alert.alert('Delete goal', `Delete "${g.name}"?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(g.id) }])}>
                  <MaterialIcons name="delete-outline" size={20} color={colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>
              <View style={styles.track}><View style={[styles.fill, { width: `${pct}%` }]} /></View>
              <View style={styles.bottomRow}>
                <Text style={styles.pctText}>{Math.round(pct)}% complete</Text>
                <TouchableOpacity onPress={() => {
                  // simple inline increment for cross-platform
                  Alert.alert('Add savings', 'Add NPR 1,000 to this goal?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: '+1,000', onPress: () => updateGoal(g.id, { current: g.current + 1000 }) },
                    { text: '+5,000', onPress: () => updateGoal(g.id, { current: g.current + 5000 }) },
                  ]);
                }}>
                  <Text style={styles.addLink}>+ Add money</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New savings goal</Text>
            <AppInput label="Goal name" value={name} onChangeText={setName} placeholder="e.g. New Laptop" icon="flag" />
            <AppInput label={`Target amount (${profile.currency})`} value={target} onChangeText={setTarget} placeholder="50000" icon="track-changes" keyboardType="numeric" style={{ marginTop: spacing.md }} />
            <AppInput label={`Starting amount (${profile.currency})`} value={current} onChangeText={setCurrent} placeholder="0" icon="savings" keyboardType="numeric" style={{ marginTop: spacing.md }} />
            <AppButton label="Create goal" onPress={onAdd} style={{ marginTop: spacing.lg }} />
            <AppButton label="Cancel" variant="ghost" onPress={() => setShowAdd(false)} style={{ marginTop: spacing.sm }} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { backgroundColor: colors.primary, paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.headlineLg, color: colors.onPrimary },
  sub: { ...typography.labelMd, color: colors.onPrimaryContainer, marginTop: 2 },
  content: { padding: spacing.page, gap: spacing.lg, paddingBottom: 40 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.md },
  icon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
  goalName: { ...typography.titleMd, color: colors.onSurface },
  goalMeta: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 2 },
  track: { height: 10, backgroundColor: colors.surfaceContainerHigh, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.primary },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  pctText: { ...typography.labelSm, color: colors.onSurfaceVariant },
  addLink: { ...typography.labelMd, color: colors.primary },
  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: spacing.xl, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  emptyTitle: { ...typography.titleLg, color: colors.onSurface, marginTop: spacing.md },
  emptySub: { ...typography.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: colors.surfaceContainerLowest, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: 40 },
  modalTitle: { ...typography.headlineMd, color: colors.onSurface, marginBottom: spacing.lg },
});
