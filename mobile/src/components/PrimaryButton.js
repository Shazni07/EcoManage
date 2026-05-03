import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';

export const PrimaryButton = ({ title, onPress, loading, disabled, variant = 'primary', style, textStyle, icon }) => {
  const palette = {
    primary: { bg: colors.primary, fg: '#fff', border: colors.primary },
    ghost: { bg: 'transparent', fg: colors.textDark, border: colors.border },
    danger: { bg: colors.danger, fg: '#fff', border: colors.danger },
  }[variant] || { bg: colors.primary, fg: '#fff', border: colors.primary };

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Text style={[styles.icon, { color: palette.fg }]}>{icon}</Text> : null}
          <Text style={[styles.text, { color: palette.fg }, textStyle]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btn: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { fontSize: 16, marginRight: 6 },
  text: { fontSize: 15, fontWeight: '600' },
});

export default PrimaryButton;
