import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii, spacing } from '../theme';

const palette = {
  green: { bg: colors.successSoft, fg: colors.success },
  blue: { bg: colors.infoSoft, fg: colors.info },
  amber: { bg: colors.warningSoft, fg: colors.warning },
  red: { bg: colors.dangerSoft, fg: colors.danger },
  gray: { bg: 'rgba(15,31,26,0.06)', fg: colors.textMid },
  primary: { bg: colors.primarySoft, fg: colors.primary },
};

export const Pill = ({ tone = 'gray', label }) => {
  const c = palette[tone] || palette.gray;
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  text: { fontSize: 12, fontWeight: '700' },
});

export default Pill;
