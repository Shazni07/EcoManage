import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, radii, shadow, spacing } from '../theme';

export const Card = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
});

export default Card;
