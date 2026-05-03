import React from 'react';
import { Text } from 'react-native';
import Screen from '../components/Screen';
import { spacing, typography } from '../theme';

const ScheduleScreen = () => (
  <Screen>
    <Text style={typography.h1}>Garbage Pickup Schedule</Text>
    <Text style={[typography.body, { marginTop: spacing.sm }]}>
      View your upcoming garbage pickup dates.
    </Text>
  </Screen>
);

export default ScheduleScreen;
