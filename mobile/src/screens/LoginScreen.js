import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ImageBackground } from 'react-native';
import Screen from '../components/Screen';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import api from '../services/api';
import { useAuth } from '../services/session';
import { colors, radii, spacing, typography } from '../theme';

const BG = 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2000&auto=format&fit=crop';

const LoginScreen = ({ navigation }) => {
  const { signIn } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const showAlert = (message, type = 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      showAlert('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const data = await api.login(form.email.trim(), form.password);
      await signIn(data.user);
      showAlert('Login successful! Redirecting…', 'success');
      setTimeout(() => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }), 600);
    } catch (err) {
      showAlert(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={{ uri: BG }} style={styles.bg} imageStyle={{ opacity: 0.6 }}>
      <Screen background="transparent" keyboard>
        <View style={styles.panel}>
          <Text style={typography.h1}>Welcome Back</Text>
          <Text style={[typography.body, { marginTop: spacing.xs, marginBottom: spacing.lg }]}>
            Sign in to continue nurturing our environment.
          </Text>

          {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

          <Field
            label="Email Address"
            value={form.email}
            onChangeText={(t) => setForm((p) => ({ ...p, email: t }))}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Field
            label="Password"
            value={form.password}
            onChangeText={(t) => setForm((p) => ({ ...p, password: t }))}
            placeholder="••••••••"
            secureTextEntry
          />

          <PrimaryButton title="Sign In" onPress={handleSubmit} loading={loading} />

          <View style={styles.footerRow}>
            <Text style={typography.small}>Don't have an account?</Text>
            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={styles.link}> Register here</Text>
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

export default LoginScreen;
