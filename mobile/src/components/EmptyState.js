import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export const EmptyState = ({ icon = '🍃', title = 'Nothing here', message }) => (
  <View style={styles.wrap}>
    <Text style={styles.icon}>{icon}</Text>
    <Text style={styles.title}>{title}</Text>
    {message ? <Text style={styles.body}>{message}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  icon: { fontSize: 36, marginBottom: spacing.sm },
  title: { ...typography.h3, marginBottom: spacing.xs, textAlign: 'center' },
  body: { ...typography.small, textAlign: 'center', color: colors.textLight },
});

export default EmptyState;
