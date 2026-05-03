import React from 'react';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme';

export const Loader = ({ label }) => (
  <View style={styles.wrap}>
    <ActivityIndicator color={colors.primary} size="large" />
    {label ? <Text style={styles.label}>{label}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  label: {
    marginTop: spacing.md,
    color: colors.textLight,
    fontSize: 14,
  },
});

export default Loader;
