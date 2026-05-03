import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';

import Screen from '../components/Screen';
import Card from '../components/Card';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import api from '../services/api';
import { useAuth } from '../services/session';
import { spacing, typography } from '../theme';

const SettingsScreen = ({ navigation }) => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ fullName: '', password: '', confirmPassword: '' });
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigation.replace('Login');
      return;
    }
    setForm((p) => ({ ...p, fullName: user.fullName || '' }));
  }, [user, navigation]);

  const showAlert = (message, type = 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleSubmit = async () => {
    if (form.password && form.password !== form.confirmPassword) {
      showAlert('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const payload = { userId: user.id, fullName: form.fullName };
      if (form.password) payload.password = form.password;
      const data = await api.updateSettings(payload);
      await setUser(data.user);
      showAlert('Profile updated successfully!', 'success');
      setForm((p) => ({ ...p, password: '', confirmPassword: '' }));
    } catch (err) {
      showAlert(err.message || 'Update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <Screen keyboard>
      <Text style={typography.h1}>Account Settings</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        Update your profile information and password.
      </Text>

      {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

      <Card>
        <Field
          label="Full Name"
          value={form.fullName}
          onChangeText={(t) => setForm((p) => ({ ...p, fullName: t }))}
          placeholder="Your name"
        />

        <View style={styles.divider} />

        <Text style={typography.h3}>Change Password</Text>
        <Text style={[typography.small, { marginBottom: spacing.md }]}>
          Leave blank to keep your current password.
        </Text>
        <Field
          label="New Password"
          value={form.password}
          onChangeText={(t) => setForm((p) => ({ ...p, password: t }))}
          secureTextEntry
        />
        <Field
          label="Confirm New Password"
          value={form.confirmPassword}
          onChangeText={(t) => setForm((p) => ({ ...p, confirmPassword: t }))}
          secureTextEntry
        />

        <PrimaryButton title={submitting ? 'Saving…' : 'Save Changes'} loading={submitting} onPress={handleSubmit} />
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  divider: { height: 1, backgroundColor: 'rgba(15,31,26,0.06)', marginVertical: spacing.md },
});

export default SettingsScreen;
