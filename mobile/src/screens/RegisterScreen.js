import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ImageBackground } from 'react-native';
import Screen from '../components/Screen';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import api from '../services/api';
import { colors, radii, spacing, typography } from '../theme';

const BG = 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=2000&auto=format&fit=crop';

const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;
const FULL_NAME_RULE = /^[\p{L} ]+$/u;

const validate = (data) => {
  const errors = {};
  const name = (data.fullName || '').trim();
  const email = (data.email || '').trim().toLowerCase();
  if (!name) errors.fullName = 'Full name is required.';
  else if (!FULL_NAME_RULE.test(name)) errors.fullName = 'Full name can contain only letters and spaces.';
  if (email && !email.endsWith('@gmail.com')) errors.email = 'Email must be a @gmail.com address.';
  if (data.password && !PASSWORD_RULE.test(data.password))
    errors.password = 'Password must be at least 8 characters and include 1 uppercase letter and 1 symbol.';
  if (data.confirmPassword && data.password !== data.confirmPassword)
    errors.confirmPassword = 'Passwords do not match.';
  return errors;
};

const RegisterScreen = ({ navigation }) => {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const fieldErrors = useMemo(() => validate(form), [form]);

  const showAlert = (message, type = 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const set = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      showAlert('Please fix the highlighted fields.');
      return;
    }
    setLoading(true);
    try {
      await api.register({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      showAlert('Registration successful! Redirecting to sign in…', 'success');
      setTimeout(() => navigation.navigate('Login'), 1200);
    } catch (err) {
      showAlert(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={{ uri: BG }} style={styles.bg} imageStyle={{ opacity: 0.6 }}>
      <Screen background="transparent" keyboard>
        <View style={styles.panel}>
          <Text style={typography.h1}>Join EcoManage</Text>
          <Text style={[typography.body, { marginTop: spacing.xs, marginBottom: spacing.lg }]}>
            Create an account to participate in community care.
          </Text>

          {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

          <Field
            label="Full Name"
            value={form.fullName}
            onChangeText={set('fullName')}
            placeholder="Your Name"
            error={fieldErrors.fullName}
          />
          <Field
            label="Email Address"
            value={form.email}
            onChangeText={set('email')}
            placeholder="you@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={fieldErrors.email}
          />
          <Field
            label="Password"
            value={form.password}
            onChangeText={set('password')}
            placeholder="••••••••"
            secureTextEntry
            error={fieldErrors.password}
          />
          <Field
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={set('confirmPassword')}
            placeholder="••••••••"
            secureTextEntry
            error={fieldErrors.confirmPassword}
          />

          <PrimaryButton title="Create Account" onPress={handleSubmit} loading={loading} />

          <View style={styles.footerRow}>
            <Text style={typography.small}>Already have an account?</Text>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}> Sign in here</Text>
            </Pressable>
          </View>
        </View>
      </Screen>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#0f1f1a' },
  panel: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md },
  link: { fontWeight: '700', color: colors.primary, fontSize: 13 },
});

export default RegisterScreen;
