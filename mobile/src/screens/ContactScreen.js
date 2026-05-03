import React, { useState } from 'react';
import { View, Text, StyleSheet, Linking, Pressable } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import { colors, spacing, typography, radii } from '../theme';

const CHANNELS = [
  { icon: '✉️', label: 'Email', value: 'info@ecomanage.lk', href: 'mailto:info@ecomanage.lk' },
  { icon: '📞', label: 'Phone', value: '+94 11 234 5678', href: 'tel:+94112345678' },
  { icon: '📍', label: 'Office', value: 'Colombo 03, Sri Lanka' },
];

const ContactScreen = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [alert, setAlert] = useState(null);

  const handleSubmit = () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setAlert({ type: 'error', message: 'Please fill in all fields.' });
      return;
    }
    setAlert({ type: 'success', message: 'Thanks! We will reach out shortly.' });
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <Screen keyboard>
      <Text style={typography.h1}>Get in Touch</Text>
      <Text style={[typography.body, { marginTop: spacing.sm }]}>
        Tell us about your municipality, your reporting volumes, or just say hello.
      </Text>

      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        {CHANNELS.map((c) => (
          <Pressable
            key={c.label}
            onPress={() => c.href && Linking.openURL(c.href)}
            style={({ pressed }) => [styles.channel, pressed && c.href && { opacity: 0.7 }]}
          >
            <Text style={styles.channelIcon}>{c.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={typography.label}>{c.label}</Text>
              <Text style={[typography.body, { marginTop: 2 }]}>{c.value}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={typography.h3}>Send a Message</Text>
        <View style={{ height: spacing.md }} />
        {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}
        <Field
          label="Your Name"
          value={form.name}
          onChangeText={(t) => setForm((p) => ({ ...p, name: t }))}
          placeholder="Jane Perera"
        />
        <Field
          label="Email"
          value={form.email}
          onChangeText={(t) => setForm((p) => ({ ...p, email: t }))}
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Field
          label="Message"
          value={form.message}
          onChangeText={(t) => setForm((p) => ({ ...p, message: t }))}
          placeholder="How can we help?"
          multiline
          numberOfLines={4}
          style={{ minHeight: 100 }}
        />
        <PrimaryButton title="Send Message" onPress={handleSubmit} />
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  channel: {
    backgroundColor: '#fff',
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  channelIcon: { fontSize: 22 },
});

export default ContactScreen;
