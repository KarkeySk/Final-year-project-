import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../src/theme/tokens';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppInput } from '../../src/components/ui/AppInput';

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const onSend = () => {
    if (!email.includes('@')) { setError('Enter a valid email address'); return; }
    setError('');
    setSent(true);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={22} color={colors.onPrimary} /></TouchableOpacity>
          <Text style={styles.brand}>Reset password</Text>
          <Text style={styles.tagline}>We'll send a reset link to your email</Text>
        </View>
        <View style={styles.card}>
          {sent ? (
            <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
              <View style={styles.okIcon}><MaterialIcons name="mark-email-read" size={32} color={colors.primary} /></View>
              <Text style={styles.title}>Check your inbox</Text>
              <Text style={[styles.muted, { textAlign: 'center', marginTop: spacing.sm }]}>If an account exists for {email}, a password reset link has been sent.</Text>
              <AppButton label="Back to Login" onPress={() => router.replace('/(auth)/login')} style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} />
            </View>
          ) : (
            <View style={{ gap: spacing.lg }}>
              <Text style={styles.title}>Forgot your password?</Text>
              <Text style={styles.muted}>Enter the email you used to create your account.</Text>
              <AppInput label="Email address" value={email} onChangeText={setEmail} placeholder="alex@university.edu" icon="mail" keyboardType="email-address" error={error} />
              <AppButton label="Send reset link" onPress={onSend} />
              <AppButton label="Back to Login" variant="ghost" onPress={() => router.back()} />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  hero: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingTop: 16, paddingBottom: 44, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  brand: { ...typography.headlineLg, color: colors.onPrimary },
  tagline: { ...typography.bodyMd, color: colors.onPrimaryContainer, marginTop: 4 },
  card: { marginHorizontal: spacing.page, marginTop: -24, backgroundColor: colors.surfaceContainerLowest, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.outlineVariant + '66' },
  title: { ...typography.headlineMd, color: colors.onSurface },
  muted: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  okIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
});
