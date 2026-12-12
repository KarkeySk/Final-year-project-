import React from 'react';
import { View, TextInput, Text, StyleSheet, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'decimal-pad';
  style?: ViewStyle;
  right?: React.ReactNode;
  error?: string;
  multiline?: boolean;
};

export function AppInput({ label, value, onChangeText, placeholder, icon, secureTextEntry, keyboardType, style, right, error, multiline }: Props) {
  return (
    <View style={[{ width: '100%' }, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.wrap, error ? { borderColor: colors.error } : null, multiline && { minHeight: 90, alignItems: 'flex-start' }]}>
        {icon ? <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} style={{ marginRight: 10, marginTop: multiline ? 12 : 0 }} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.outline}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          multiline={multiline}
          style={[styles.input, multiline && { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
          autoCapitalize="none"
        />
        {right}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.xs },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  input: { flex: 1, ...typography.bodyMd, color: colors.onSurface, paddingVertical: 10 },
  error: { ...typography.labelSm, color: colors.error, marginTop: 4 },
});
