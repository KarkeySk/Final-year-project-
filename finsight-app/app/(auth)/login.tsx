import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { useApp } from '../../src/context/AppContext';

export default function Login() {
  const router = useRouter();
  const { profile } = useApp();
  const [email, setEmail] = useState(profile.email || '');
  const [password, setPassword] = useState('password123');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const onLogin = () => {
    const e: { email?: string; password?: string } = {};
    if (!email.includes('@')) e.email = 'Enter a valid email address';
    if (password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    if (Object.keys(e).length === 0) router.replace('/(onboarding)/currency');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <View style={styles.iconWrap}>
              <MaterialIcons name="account-balance-wallet" size={28} color={colors.onPrimary} />
            </View>
            <Text style={styles.brand}>FinSight AI</Text>
            <Text style={styles.tagline}>Smart Receipt Scanning & Expense Analytics</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.sub}>Sign in to manage your budgets and receipts</Text>

            <View style={{ marginTop: spacing.lg, gap: spacing.lg }}>
              <AppInput label="Email address" value={email} onChangeText={setEmail} placeholder="alex@university.edu" icon="mail" keyboardType="email-address" error={errors.email} />
              <View>
                <View style={styles.pwRow}>
                  <Text style={styles.label}>Password</Text>
                  <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                    <Text style={styles.forgot}>Forgot password?</Text>
                  </TouchableOpacity>
                </View>
                <AppInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  icon="lock"
                  secureTextEntry={!show}
                  error={errors.password}
                  right={
                    <TouchableOpacity onPress={() => setShow((s) => !s)}>
                      <MaterialIcons name={show ? 'visibility' : 'visibility-off'} size={20} color={colors.onSurfaceVariant} />
                    </TouchableOpacity>
                  }
                />
              </View>
              <AppButton label="Login" onPress={onLogin} />
              <AppButton label="Create Account" variant="secondary" onPress={() => router.push('/(auth)/register')} />
            </View>
          </View>

          <View style={styles.footer}>
            <MaterialIcons name="verified-user" size={16} color={colors.primary} />
            <Text style={styles.footerText}>Protected by 256-bit bank-grade encryption</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingTop: 36, paddingBottom: 52, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl, alignItems: 'center' },
  iconWrap: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(137,211,180,0.3)', marginBottom: spacing.md },
  brand: { ...typography.headlineLg, color: colors.onPrimary },
  tagline: { ...typography.bodyMd, color: colors.onPrimaryContainer, marginTop: 4, textAlign: 'center' },
  card: { marginHorizontal: spacing.page, marginTop: -24, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.outlineVariant + '66', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  title: { ...typography.headlineMd, color: colors.onSurface },
  sub: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 4 },
  pwRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  label: { ...typography.labelMd, color: colors.onSurfaceVariant },
  forgot: { ...typography.labelSm, color: colors.primary },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: spacing.xl, paddingHorizontal: spacing.xl, marginTop: 'auto' },
  footerText: { ...typography.labelSm, color: colors.onSurfaceVariant },
});
