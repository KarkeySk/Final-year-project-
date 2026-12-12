import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';
import { useApp } from '../../src/context/AppContext';

export default function Register() {
  const router = useRouter();
  const { setProfile, profile } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onCreate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Enter your full name';
    if (!email.includes('@')) e.email = 'Enter a valid email';
    if (password.length < 6) e.password = 'Password must be at least 6 characters';
    if (confirm !== password) e.confirm = 'Passwords do not match';
    setErrors(e);
    if (Object.keys(e).length) return;
    setProfile({ ...profile, name: name.trim(), email: email.trim() });
    router.replace('/(onboarding)/currency');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <View style={styles.iconWrap}><MaterialIcons name="person-add" size={26} color={colors.onPrimary} /></View>
              <Text style={styles.brand}>Create Account</Text>
              <Text style={styles.tagline}>Start your smarter finance journey</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={{ gap: spacing.lg }}>
              <AppInput label="Full name" value={name} onChangeText={setName} placeholder="Alex Shrestha" icon="person" error={errors.name} />
              <AppInput label="Email address" value={email} onChangeText={setEmail} placeholder="alex@university.edu" icon="mail" keyboardType="email-address" error={errors.email} />
              <AppInput label="Password" value={password} onChangeText={setPassword} placeholder="Create a password" icon="lock" secureTextEntry={!show}
                error={errors.password}
                right={<TouchableOpacity onPress={() => setShow(s => !s)}><MaterialIcons name={show ? 'visibility' : 'visibility-off'} size={20} color={colors.onSurfaceVariant} /></TouchableOpacity>} />
              <AppInput label="Confirm password" value={confirm} onChangeText={setConfirm} placeholder="Re-enter password" icon="lock" secureTextEntry={!show} error={errors.confirm} />
              <AppButton label="Create Account" onPress={onCreate} />
              <View style={styles.rowCenter}>
                <Text style={styles.muted}>Already have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/login')}><Text style={styles.link}>Login</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingTop: 16, paddingBottom: 44, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  iconWrap: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(137,211,180,0.3)', marginBottom: spacing.md },
  brand: { ...typography.headlineLg, color: colors.onPrimary },
  tagline: { ...typography.bodyMd, color: colors.onPrimaryContainer, marginTop: 4 },
  card: { marginHorizontal: spacing.page, marginTop: -24, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.outlineVariant + '66', marginBottom: spacing.xl, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  rowCenter: { flexDirection: 'row', justifyContent: 'center' },
  muted: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  link: { ...typography.labelLg, color: colors.primary },
});
