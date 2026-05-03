import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';

export const Field = ({ label, hint, error, style, ...rest }) => (
  <View style={[styles.wrap, style]}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <TextInput
      style={[styles.input, error && styles.inputError]}
      placeholderTextColor={colors.textLight}
      {...rest}
    />
    {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { ...typography.label, marginBottom: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textDark,
    backgroundColor: '#fff',
  },
  inputError: { borderColor: colors.danger },
  hint: { ...typography.small, marginTop: spacing.xs },
  error: { ...typography.small, marginTop: spacing.xs, color: colors.danger },
});

export default Field;
