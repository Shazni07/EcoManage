import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Alert, Pressable } from 'react-native';

import Screen from '../components/Screen';
import Card from '../components/Card';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import api from '../services/api';
import { useAuth } from '../services/session';
import { colors, radii, spacing, typography } from '../theme';

const UserManagementScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ fullName: '', email: '', password: '' });
  const [adding, setAdding] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: '', email: '', password: '' });

  useEffect(() => {
    if (!user) {
      navigation.replace('Login');
      return;
    }
    if (user.role !== 'Admin') {
      Alert.alert('Access denied', 'Only Admins can manage users.');
      navigation.goBack();
    }
  }, [user, navigation]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listUsers(user.id, 'Resident');
      setUsers(data?.users || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Could not load users.' });
      setUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'Admin') fetchUsers();
  }, [user, fetchUsers]);

  const showAlert = (message, type = 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3500);
  };

  const filtered = useMemo(
    () =>
      users.filter(
        (u) =>
          (u.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
          (u.email || '').toLowerCase().includes(search.toLowerCase())
      ),
    [users, search]
  );

  const handleAdd = async () => {
    if (!newUser.fullName || !newUser.email || !newUser.password) {
      showAlert('All fields are required.');
      return;
    }
    setAdding(true);
    try {
      await api.createUser({
        fullName: newUser.fullName.trim(),
        email: newUser.email.trim().toLowerCase(),
        password: newUser.password,
        role: 'Resident',
        requestedBy: user.id,
      });
      showAlert('Resident added.', 'success');
      setNewUser({ fullName: '', email: '', password: '' });
      setShowAdd(false);
      fetchUsers();
    } catch (err) {
      showAlert(err.message || 'Failed to add user.');
    } finally {
      setAdding(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    if (!editForm.fullName || !editForm.email) {
      showAlert('Name and email are required.');
      return;
    }
    try {
      const payload = {
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim().toLowerCase(),
        requestedBy: user.id,
      };
      if (editForm.password) payload.password = editForm.password;
      await api.updateUser(editing.id, payload);
      showAlert('Resident updated.', 'success');
      setEditing(null);
      fetchUsers();
    } catch (err) {
      showAlert(err.message || 'Failed to update user.');
    }
  };

  const handleDelete = (u) => {
    Alert.alert('Remove Resident', `Delete ${u.fullName}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteUser(u.id, user.id);
            showAlert('Resident removed.', 'success');
            fetchUsers();
          } catch (err) {
            showAlert(err.message || 'Failed to remove user.');
          }
        },
      },
    ]);
  };

  if (!user || user.role !== 'Admin') return null;

  return (
    <Screen
      onRefresh={() => {
        setRefreshing(true);
        fetchUsers();
      }}
      refreshing={refreshing}
    >
      <Text style={typography.h1}>Resident Users</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        Manage citizen accounts that submit reports.
      </Text>

      {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

      <Field placeholder="Search by name or email" value={search} onChangeText={setSearch} />

      <PrimaryButton
        title={showAdd ? 'Cancel' : '➕ Add Resident'}
        variant={showAdd ? 'ghost' : 'primary'}
        onPress={() => setShowAdd((p) => !p)}
        style={{ marginVertical: spacing.md }}
      />

      {showAdd ? (
        <Card style={{ marginBottom: spacing.md }}>
          <Text style={typography.h3}>New Resident</Text>
          <View style={{ height: spacing.md }} />
          <Field
            label="Full Name"
            value={newUser.fullName}
            onChangeText={(t) => setNewUser((p) => ({ ...p, fullName: t }))}
          />
          <Field
            label="Email"
            value={newUser.email}
            onChangeText={(t) => setNewUser((p) => ({ ...p, email: t }))}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="Password"
            value={newUser.password}
            onChangeText={(t) => setNewUser((p) => ({ ...p, password: t }))}
            secureTextEntry
          />
          <PrimaryButton title={adding ? 'Adding…' : 'Add Resident'} loading={adding} onPress={handleAdd} />
        </Card>
      ) : null}

      {loading ? (
        <Text style={typography.small}>Loading…</Text>
      ) : filtered.length === 0 ? (
        <EmptyState icon="🧑‍🤝‍🧑" title="No residents" message="Add your first resident above." />
      ) : (
        filtered.map((u) => (
          <Card key={u.id} style={{ marginBottom: spacing.sm }}>
            <Text style={typography.h3}>{u.fullName}</Text>
            <Text style={typography.small}>{u.email}</Text>
            <View style={[styles.actionRow, { marginTop: spacing.sm }]}>
              <PrimaryButton
                title="Edit"
                variant="ghost"
                onPress={() => {
                  setEditing(u);
                  setEditForm({ fullName: u.fullName || '', email: u.email || '', password: '' });
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton title="Delete" variant="danger" onPress={() => handleDelete(u)} style={{ flex: 1 }} />
            </View>
          </Card>
        ))
      )}

      {editing ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={typography.h3}>Edit Resident</Text>
          <View style={{ height: spacing.md }} />
          <Field
            label="Full Name"
            value={editForm.fullName}
            onChangeText={(t) => setEditForm((p) => ({ ...p, fullName: t }))}
          />
          <Field
            label="Email"
            value={editForm.email}
            onChangeText={(t) => setEditForm((p) => ({ ...p, email: t }))}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="New Password (optional)"
            value={editForm.password}
            onChangeText={(t) => setEditForm((p) => ({ ...p, password: t }))}
            secureTextEntry
          />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <PrimaryButton title="Cancel" variant="ghost" onPress={() => setEditing(null)} style={{ flex: 1 }} />
            <PrimaryButton title="Save" onPress={handleSaveEdit} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  actionRow: { flexDirection: 'row', gap: spacing.sm },
});

export default UserManagementScreen;
