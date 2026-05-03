import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

import Screen from '../components/Screen';
import { useAuth } from '../services/session';
import { colors, spacing, typography, radii, shadow } from '../theme';

const MoreScreen = () => {
  const navigation = useNavigation();
  const { signOut, user } = useAuth();

  const handleLogout = async () => {
    await signOut();
  };

  const sections = [
    {
      title: 'General',
      items: [
        { label: 'About', icon: 'info', onPress: () => navigation.navigate('About') },
        { label: 'Contact', icon: 'mail', onPress: () => navigation.navigate('Contact') },
      ],
    },
    {
      title: 'Account',
      items: [
        { label: 'Settings', icon: 'settings', onPress: () => navigation.navigate('Settings') },
      ],
    },
  ];

  const adminSections = [
    {
      title: 'Management',
      items: [
        { label: 'Managers', icon: 'shield', onPress: () => navigation.navigate('RegisterManager') },
        { label: 'Residents', icon: 'users', onPress: () => navigation.navigate('UserManagement') },
      ],
    },
  ];

  const displaySections = user?.role === 'Admin' ? [...sections, ...adminSections] : sections;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>More</Text>

        {displaySections.map((section, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.card}>
              {section.items.map((item, i) => (
                <Pressable
                  key={i}
                  style={[styles.row, i < section.items.length - 1 && styles.borderBottom]}
                  onPress={item.onPress}
                >
                  <View style={styles.rowLeft}>
                    <Feather name={item.icon} size={20} color={colors.text} style={styles.icon} />
                    <Text style={styles.rowText}>{item.label}</Text>
                  </View>
                  <Feather name="chevron-right" size={20} color={colors.textLight} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Feather name="log-out" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
  },
  header: {
    ...typography.h1,
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.small,
    fontWeight: '600',
    color: colors.textLight,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.md,
  },
  rowText: {
    ...typography.body,
    color: colors.textDark,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffeeee',
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    marginTop: spacing.xl,
  },
  logoutText: {
    marginLeft: spacing.sm,
    ...typography.body,
    fontWeight: '600',
    color: colors.danger,
  },
});

export default MoreScreen;