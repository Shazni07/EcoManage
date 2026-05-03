import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import { colors, spacing, typography } from '../theme';

const PILLARS = [
  { icon: '🌱', title: 'Community Care', body: 'Citizens lead the conversation. Every report shapes how we serve municipalities.' },
  { icon: '🌿', title: 'Operational Excellence', body: 'Our managers, workers, and fleets are coordinated through a single source of truth.' },
  { icon: '🌍', title: 'Sustainable Cities', body: 'Cleaner streets and healthier ecosystems for the next generation.' },
];

const AboutScreen = () => (
  <Screen>
    <Text style={typography.h1}>About EcoManage</Text>
    <Text style={[typography.body, { marginTop: spacing.sm }]}>
      EcoManage is a community-first urban environment platform born in Sri Lanka. We connect residents,
      municipal managers, and field crews so that no eco-issue goes unheard.
    </Text>

    <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
      {PILLARS.map((p) => (
        <Card key={p.title}>
          <Text style={styles.icon}>{p.icon}</Text>
          <Text style={[typography.h3, { marginTop: spacing.xs }]}>{p.title}</Text>
          <Text style={[typography.body, { marginTop: spacing.xs }]}>{p.body}</Text>
        </Card>
      ))}
    </View>

    <Card style={{ marginTop: spacing.xl, backgroundColor: colors.primarySoft, borderColor: colors.primary }}>
      <Text style={[typography.h3, { color: colors.primaryDark }]}>Mission</Text>
      <Text style={[typography.body, { marginTop: spacing.xs, color: colors.textDark }]}>
        Engineering a pristine Sri Lanka through intelligent, connected waste management infrastructure.
      </Text>
    </Card>
  </Screen>
);

const styles = StyleSheet.create({
  icon: { fontSize: 26 },
});

export default AboutScreen;
