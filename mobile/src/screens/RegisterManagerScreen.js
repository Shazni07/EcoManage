import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';

import Screen from '../components/Screen';
import Card from '../components/Card';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import api from '../services/api';
import { useAuth } from '../services/session';
import { colors, radii, spacing, typography } from '../theme';

const RegisterManagerScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [view, setView] = useState('roster');
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    contactNumber: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: '', email: '', contactNumber: '', address: '' });

  useEffect(() => {
    if (!user) {
      navigation.replace('Login');
      return;
    }
    if (user.role !== 'Admin') {
      Alert.alert('Access denied', 'Only Admins can manage managers.');
      navigation.goBack();
    }
  }, [user, navigation]);

  const fetchManagers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listManagers();
      setManagers(data?.managers || []);
    } catch (err) {
      setManagers([]);
      setAlert({ type: 'error', message: err.message || 'Could not load managers.' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'Admin') fetchManagers();
  }, [user, fetchManagers]);

  const showAlert = (message, type = 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3500);
  };

  const set = (k) => (v) => setFormData((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (formData.password !== formData.confirmPassword) {
      showAlert('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await api.registerManager({ ...formData, registeredBy: user.id });
      showAlert(`"${formData.fullName}" registered successfully!`, 'success');
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        contactNumber: '',
        address: '',
      });
      fetchManagers();
      setView('roster');
    } catch (err) {
      showAlert(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (manager) => {
    Alert.alert('Remove Manager', `Remove ${manager.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteManager(manager.id);
            showAlert('Manager removed.', 'success');
            fetchManagers();
          } catch (err) {
            showAlert(err.message || 'Failed to remove manager.');
          }
        },
      },
    ]);
  };

  const openEdit = (manager) => {
    setEditing(manager);
    setEditForm({
      fullName: manager.fullName || '',
      email: manager.email || '',
      contactNumber: manager.contactNumber || '',
      address: manager.address || '',
    });
  };

  const handleEditSubmit = async () => {
    if (!editing) return;
    if (!editForm.fullName.trim() || !editForm.email.trim()) {
      showAlert('Full name and email are required.');
      return;
    }
    try {
      await api.updateManager(editing.id, {
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim(),
        contactNumber: editForm.contactNumber.trim(),
        address: editForm.address.trim(),
      });
      showAlert('Manager updated successfully.', 'success');
      setEditing(null);
      fetchManagers();
    } catch (err) {
      showAlert(err.message || 'Server error while updating manager.');
    }
  };

  const filtered = useMemo(
    () =>
      managers.filter(
        (m) =>
          (m.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
          (m.email || '').toLowerCase().includes(search.toLowerCase())
      ),
    [managers, search]
  );

  if (!user || user.role !== 'Admin') return null;

  return (
    <Screen
      onRefresh={() => {
        setRefreshing(true);
        fetchManagers();
      }}
      refreshing={refreshing}
    >
      <Text style={typography.h1}>Manager Roster</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        Register and oversee Garbage Managers.
      </Text>

      <View style={styles.modes}>
        {[
          { k: 'roster', l: 'Roster' },
          { k: 'add', l: 'Register' },
        ].map((m) => (
          <Pressable
            key={m.k}
            onPress={() => setView(m.k)}
            style={[styles.modeBtn, view === m.k && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, view === m.k && styles.modeTextActive]}>{m.l}</Text>
          </Pressable>
        ))}
      </View>

      {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

      {view === 'roster' && (
        <>
          <Field placeholder="Search by name or email" value={search} onChangeText={setSearch} />
          {loading ? (
            <Text style={typography.small}>Loading…</Text>
          ) : filtered.length === 0 ? (
            <EmptyState icon="🗂️" title="No managers" message="Register your first manager." />
          ) : (
            filtered.map((m) => (
              <Card key={m.id} style={{ marginBottom: spacing.sm }}>
                <Text style={typography.h3}>{m.fullName}</Text>
                <Text style={typography.small}>{m.email}</Text>
                {m.contactNumber ? <Text style={typography.small}>📞 {m.contactNumber}</Text> : null}
                {m.address ? <Text style={typography.small}>📍 {m.address}</Text> : null}
                <View style={[styles.actionRow, { marginTop: spacing.sm }]}>
                  <PrimaryButton title="Edit" variant="ghost" onPress={() => openEdit(m)} style={{ flex: 1 }} />
                  <PrimaryButton title="Remove" variant="danger" onPress={() => handleDelete(m)} style={{ flex: 1 }} />
                </View>
              </Card>
            ))
          )}
        </>
      )}

      {view === 'add' && (
        <Card>
          <Text style={typography.h3}>Register Manager</Text>
          <View style={{ height: spacing.md }} />
          <Field label="Full Name" value={formData.fullName} onChangeText={set('fullName')} />
          <Field
            label="Email"
            value={formData.email}
            onChangeText={set('email')}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field label="Contact Number" value={formData.contactNumber} onChangeText={set('contactNumber')} keyboardType="phone-pad" />
          <Field label="Address" value={formData.address} onChangeText={set('address')} multiline numberOfLines={3} style={{ minHeight: 80 }} />
          <Field label="Password" value={formData.password} onChangeText={set('password')} secureTextEntry />
          <Field
            label="Confirm Password"
            value={formData.confirmPassword}
            onChangeText={set('confirmPassword')}
            secureTextEntry
          />
          <PrimaryButton
            title={submitting ? 'Registering…' : 'Register Manager'}
            loading={submitting}
            onPress={handleSubmit}
          />
        </Card>
      )}

      {editing ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={typography.h3}>Edit Manager</Text>
          <View style={{ height: spacing.md }} />
          <Field label="Full Name" value={editForm.fullName} onChangeText={(t) => setEditForm((p) => ({ ...p, fullName: t }))} />
          <Field
            label="Email"
            value={editForm.email}
            onChangeText={(t) => setEditForm((p) => ({ ...p, email: t }))}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="Contact Number"
            value={editForm.contactNumber}
            onChangeText={(t) => setEditForm((p) => ({ ...p, contactNumber: t }))}
            keyboardType="phone-pad"
          />
          <Field
            label="Address"
            value={editForm.address}
            onChangeText={(t) => setEditForm((p) => ({ ...p, address: t }))}
            multiline
            numberOfLines={3}
            style={{ minHeight: 80 }}
          />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <PrimaryButton title="Cancel" variant="ghost" onPress={() => setEditing(null)} style={{ flex: 1 }} />
            <PrimaryButton title="Save" onPress={handleEditSubmit} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  modes: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.md },
  modeBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    backgroundColor: '#fff',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  modeText: { color: colors.textLight, fontWeight: '600', fontSize: 12 },
  modeTextActive: { color: colors.primary },

  actionRow: { flexDirection: 'row', gap: spacing.sm },
});

export default RegisterManagerScreen;
