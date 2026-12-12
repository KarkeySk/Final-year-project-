import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/context/AppContext';
import { colors, spacing, typography, radius, shadow } from '../../src/theme/tokens';
import { AppInput } from '../../src/components/ui/AppInput';
import { AppButton } from '../../src/components/ui/AppButton';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, setProfile, logout } = useApp();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [currency, setCurrency] = useState(profile.currency);
  const [saved, setSaved] = useState(false);

  const save = () => {
    setProfile({ ...profile, name: name.trim() || profile.name, email: email.trim() || profile.email, currency: currency.trim().toUpperCase() || profile.currency });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const toggle = (key: keyof typeof profile.notifications) => {
    setProfile({ ...profile, notifications: { ...profile.notifications, [key]: !profile.notifications[key] } });
  };

  const onLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/welcome'); } },
    ]);
  };

  const initials = profile.name.split(' ').map(n => n[0]).slice(0, 2).join('');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.title}>Profile & Settings</Text>
          <Text style={styles.sub}>Manage your account and preferences</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.profileCard}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{profile.name}</Text>
              <Text style={styles.email}>{profile.email}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal information</Text>
            <View style={{ gap: spacing.md }}>
              <AppInput label="Full name" value={name} onChangeText={setName} icon="person" />
              <AppInput label="Email" value={email} onChangeText={setEmail} icon="mail" keyboardType="email-address" />
              <AppInput label="Currency code" value={currency} onChangeText={setCurrency} icon="payments" placeholder="NPR" />
              <AppButton label={saved ? 'Saved!' : 'Save changes'} onPress={save} />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            {[
              { key: 'budgetAlerts' as const, label: 'Budget alerts', desc: 'When you approach a budget limit' },
              { key: 'unusualSpending' as const, label: 'Unusual spending', desc: 'Alerts for unusual transactions' },
              { key: 'weeklySummary' as const, label: 'Weekly summary', desc: 'A weekly recap of your spending' },
            ].map((item) => (
              <View key={item.key} style={styles.toggleRow}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={styles.toggleLabel}>{item.label}</Text>
                  <Text style={styles.toggleDesc}>{item.desc}</Text>
                </View>
                <Switch value={profile.notifications[item.key]} onValueChange={() => toggle(item.key)} trackColor={{ false: colors.outlineVariant, true: colors.primaryContainer }} thumbColor={profile.notifications[item.key] ? colors.primary : '#f4f3f4'} />
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Quick links</Text>
            {[
              { label: 'Budgets & limits', icon: 'account-balance-wallet' as const, route: '/budgets' },
              { label: 'Savings goals', icon: 'savings' as const, route: '/goals' },
              { label: 'Categories', icon: 'category' as const, route: '/categories' },
            ].map((l) => (
              <TouchableOpacity key={l.label} style={styles.linkRow} onPress={() => router.push(l.route as any)}>
                <View style={styles.linkIcon}><MaterialIcons name={l.icon} size={20} color={colors.primary} /></View>
                <Text style={styles.linkLabel}>{l.label}</Text>
                <MaterialIcons name="chevron-right" size={20} color={colors.onSurfaceVariant} />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.logout} onPress={onLogout}>
            <MaterialIcons name="logout" size={20} color={colors.error} />
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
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
  profileCard: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', flexDirection: 'row', alignItems: 'center', gap: 14, ...shadow.card },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...typography.titleLg, color: colors.onPrimary },
  name: { ...typography.titleLg, color: colors.onSurface },
  email: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 2 },
  card: { backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.outlineVariant + '66', ...shadow.card },
  sectionTitle: { ...typography.titleLg, color: colors.onSurface, marginBottom: spacing.md },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant + '44' },
  toggleLabel: { ...typography.titleMd, color: colors.onSurface },
  toggleDesc: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 2 },
  linkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant + '44', gap: 12 },
  linkIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.secondaryContainer + '80', alignItems: 'center', justifyContent: 'center' },
  linkLabel: { ...typography.titleMd, color: colors.onSurface, flex: 1 },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: '#D9383A44', backgroundColor: '#FFF8F7' },
  logoutText: { ...typography.labelLg, color: colors.error },
});
