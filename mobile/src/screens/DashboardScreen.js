import React from 'react';
import { Text } from 'react-native';
import Screen from '../components/Screen';
import { spacing, typography } from '../theme';

const DashboardScreen = () => (
  <Screen>
    <Text style={typography.h1}>Dashboard</Text>
    <Text style={[typography.body, { marginTop: spacing.sm }]}>
      View your garbage management metrics here.
    </Text>
  </Screen>
);

export default DashboardScreen;
