import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, ActivityIndicator, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: keyof typeof MaterialIcons.glyphMap;
  style?: ViewStyle;
  loading?: boolean;
  disabled?: boolean;
};

export function AppButton({ label, onPress, variant = 'primary', icon, style, loading, disabled }: Props) {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        styles.base,
        isPrimary && styles.primary,
        isSecondary && styles.secondary,
        variant === 'ghost' && styles.ghost,
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.onPrimary : colors.primary} />
      ) : (
        <View style={styles.inner}>
          {icon ? <MaterialIcons name={icon} size={18} color={isPrimary ? colors.onPrimary : colors.primary} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.label, { color: isPrimary ? colors.onPrimary : colors.primary }]}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, borderRadius: radius.full, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surfaceContainerLowest, borderWidth: 1, borderColor: colors.outlineVariant },
  ghost: { backgroundColor: 'transparent' },
  inner: { flexDirection: 'row', alignItems: 'center' },
  label: { ...typography.labelLg },
});
