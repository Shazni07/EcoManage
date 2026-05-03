import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';

import Screen from '../components/Screen';
import Card from '../components/Card';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import EmptyState from '../components/EmptyState';
import Pill from '../components/Pill';
import api from '../services/api';
import { colors, radii, spacing, typography } from '../theme';

const STATUS_TONE = {
  Available: 'green',
  'On Duty': 'blue',
  Leave: 'amber',
};

const formatWorker = (w) => {
  const id = `W${(w.id || 0).toString().padStart(3, '0')}`;
  const initials = (w.name || 'W')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .join('')
    .substring(0, 2)
    .toUpperCase();
  return { ...w, dbId: w.id, id, avatar: initials };
};

const WorkersScreen = () => {
  const [view, setView] = useState('roster');
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newWorker, setNewWorker] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Collector',
    skill: 'General Waste',
  });
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const [workerData, taskData] = await Promise.all([api.listWorkers(), api.listTasks()]);
      const formattedTasks = (taskData || []).map((t) => {
        let status = t.status;
        if (status === 'Pending Worker' || status === 'Pending') {
          status = t.assignedTo ? 'Active' : 'Pending';
        }
        return {
          id: t.taskId,
          dbId: t.id,
          location: t.location || 'Unknown Location',
          type: t.description || 'General Task',
          priority: t.priority,
          status,
          assignedTo: t.assignedTo || null,
          assignedVehicle: t.assignedVehicle || null,
        };
      });
      setTasks(formattedTasks);

      const formattedWorkers = (workerData?.workers || []).map((w) => {
        const f = formatWorker(w);
        const activeTask = formattedTasks.find((t) => t.assignedTo === f.id && t.status === 'Active');
        return { ...f, taskId: activeTask ? activeTask.id : null };
      });
      setWorkers(formattedWorkers);
    } catch (err) {
      Alert.alert('Connection error', err.message || 'Could not reach the server.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredWorkers = useMemo(
    () =>
      workers.filter((w) => {
        const q = search.toLowerCase();
        const matchesSearch =
          (w.name || '').toLowerCase().includes(q) || (w.id || '').toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'All' || w.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [workers, search, statusFilter]
  );

  const pendingTasks = tasks.filter((t) => t.status === 'Pending');
  const activeTasks = tasks.filter((t) => t.status === 'Active');
  const availableWorkers = workers.filter((w) => w.status === 'Available');

  const totalWorkers = workers.length;
  const availCount = availableWorkers.length;
  const onDutyCount = workers.filter((w) => w.status === 'On Duty').length;
  const onLeaveCount = workers.filter((w) => w.status === 'Leave').length;

  const handleAddWorker = async () => {
    setAdding(true);
    setAddError(null);
    try {
      const data = await api.registerWorker({
        fullName: newWorker.name,
        email: newWorker.email,
        password: newWorker.password,
        workerRole: newWorker.role,
        skill: newWorker.skill,
      });
      const formatted = formatWorker({
        id: data.user.dbId,
        name: newWorker.name,
        email: newWorker.email,
        role: data.user.role,
        skill: data.user.skill,
        status: data.user.status,
      });
      setWorkers((prev) => [formatted, ...prev]);
      setNewWorker({ name: '', email: '', password: '', role: 'Collector', skill: 'General Waste' });
      setShowAddForm(false);
    } catch (err) {
      setAddError(err.message || 'Failed to register worker.');
    } finally {
      setAdding(false);
    }
  };

  const handleAssign = async (taskId, workerId) => {
    const task = tasks.find((t) => t.id === taskId);
    const worker = workers.find((w) => w.id === workerId);
    if (!task || !worker) return;
    try {
      await api.updateTask(task.dbId, { status: 'Active', assignedTo: workerId });
      await api.updateWorker(worker.dbId, { status: 'On Duty' });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: 'Active', assignedTo: workerId } : t))
      );
      setWorkers((prev) =>
        prev.map((w) => (w.id === workerId ? { ...w, status: 'On Duty', taskId } : w))
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to assign worker.');
    }
  };

  const handleComplete = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !task.assignedTo) return;
    const worker = workers.find((w) => w.id === task.assignedTo);
    try {
      await api.updateTask(task.dbId, { status: 'Completed' });
      if (worker) await api.updateWorker(worker.dbId, { status: 'Available' });
      if (task.assignedVehicle)
        await api.updateVehicle(task.assignedVehicle, { status: 'Available', location: '-' });
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === task.assignedTo ? { ...w, status: 'Available', taskId: null } : w
        )
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to complete task.');
    }
  };

  const handleDeleteWorker = (worker) => {
    Alert.alert('Remove Worker', `Remove ${worker.name} from the roster?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteWorker(worker.dbId);
            setWorkers((prev) => prev.filter((w) => w.dbId !== worker.dbId));
          } catch (err) {
            Alert.alert('Error', err.message || 'Failed to remove worker.');
          }
        },
      },
    ]);
  };

  return (
    <Screen
      onRefresh={() => {
        setRefreshing(true);
        fetchAll();
      }}
      refreshing={refreshing}
    >
      <Text style={typography.h1}>Workers</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        Operations dashboard, staff roster, and duty mapping.
      </Text>

      <View style={styles.modes}>
        {[
          { k: 'dashboard', l: 'Dashboard' },
          { k: 'roster', l: 'Roster' },
          { k: 'assignments', l: 'Assignments' },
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

      {view === 'dashboard' && (
        <>
          <View style={styles.statRow}>
            {[
              { l: 'Total', v: totalWorkers },
              { l: 'Available', v: availCount, tone: 'green' },
              { l: 'On Duty', v: onDutyCount, tone: 'blue' },
              { l: 'On Leave', v: onLeaveCount, tone: 'amber' },
            ].map((s) => (
              <Card key={s.l} style={{ flexBasis: '47%', flexGrow: 1 }}>
                <Text style={styles.statValue}>{s.v}</Text>
                <Text style={typography.small}>{s.l}</Text>
              </Card>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Pending Tasks ({pendingTasks.length})</Text>
          {pendingTasks.length === 0 ? (
            <EmptyState icon="✅" title="All clear" message="No pending tasks." />
          ) : (
            pendingTasks.map((t) => (
              <Card key={t.id} style={{ marginBottom: spacing.sm }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{t.id}</Text>
                  <Pill tone="amber" label={t.priority || 'Medium'} />
                </View>
                <Text style={typography.h3}>{t.location}</Text>
                <Text style={typography.small}>{t.type}</Text>
                <Text style={[typography.small, { marginTop: spacing.xs }]}>
                  Available workers: {availableWorkers.length}
                </Text>
                {availableWorkers.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {availableWorkers.map((w) => (
                        <Pressable
                          key={w.id}
                          onPress={() => handleAssign(t.id, w.id)}
                          style={styles.assignChip}
                        >
                          <Text style={styles.assignChipText}>
                            👤 {w.name} · {w.id}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>
                ) : null}
              </Card>
            ))
          )}

          <Text style={styles.sectionLabel}>Active Tasks ({activeTasks.length})</Text>
          {activeTasks.length === 0 ? (
            <EmptyState icon="🛠" title="No active tasks" />
          ) : (
            activeTasks.map((t) => (
              <Card key={t.id} style={{ marginBottom: spacing.sm }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{t.id}</Text>
                  <Pill tone="blue" label="Active" />
                </View>
                <Text style={typography.h3}>{t.location}</Text>
                <Text style={typography.small}>Assigned to {t.assignedTo}</Text>
                <PrimaryButton
                  title="Mark Completed"
                  onPress={() => handleComplete(t.id)}
                  style={{ marginTop: spacing.sm }}
                />
              </Card>
            ))
          )}
        </>
      )}

      {view === 'roster' && (
        <>
          <Field placeholder="Search by name or ID" value={search} onChangeText={setSearch} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: spacing.sm }}
          >
            {['All', 'Available', 'On Duty', 'Leave'].map((s) => (
              <Pressable
                key={s}
                onPress={() => setStatusFilter(s)}
                style={[styles.chip, statusFilter === s && styles.chipActive]}
              >
                <Text style={[styles.chipText, statusFilter === s && styles.chipTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <PrimaryButton
            title={showAddForm ? 'Cancel' : '➕ Register New Worker'}
            variant={showAddForm ? 'ghost' : 'primary'}
            onPress={() => setShowAddForm((p) => !p)}
            style={{ marginVertical: spacing.md }}
          />

          {showAddForm ? (
            <Card style={{ marginBottom: spacing.md }}>
              <Text style={typography.h3}>Register Worker</Text>
              <View style={{ height: spacing.md }} />
              {addError ? <Text style={{ color: colors.danger, marginBottom: spacing.sm }}>{addError}</Text> : null}
              <Field
                label="Full Name"
                value={newWorker.name}
                onChangeText={(t) => setNewWorker((p) => ({ ...p, name: t }))}
                placeholder="e.g. Saman Kumara"
              />
              <Field
                label="Email"
                value={newWorker.email}
                onChangeText={(t) => setNewWorker((p) => ({ ...p, email: t }))}
                placeholder="worker@ecomanage.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Field
                label="Password"
                value={newWorker.password}
                onChangeText={(t) => setNewWorker((p) => ({ ...p, password: t }))}
                placeholder="Strong password"
                secureTextEntry
              />
              <Text style={typography.label}>Role</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={newWorker.role}
                  onValueChange={(v) => setNewWorker((p) => ({ ...p, role: v }))}
                >
                  {['Collector', 'Driver', 'Supervisor', 'Maintenance'].map((r) => (
                    <Picker.Item key={r} label={r} value={r} />
                  ))}
                </Picker>
              </View>
              <Text style={typography.label}>Skill</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={newWorker.skill}
                  onValueChange={(v) => setNewWorker((p) => ({ ...p, skill: v }))}
                >
                  {['General Waste', 'Recycling', 'Hazardous', 'Heavy Vehicle', 'Light Vehicle', 'Field Ops'].map(
                    (r) => (
                      <Picker.Item key={r} label={r} value={r} />
                    )
                  )}
                </Picker>
              </View>
              <PrimaryButton title={adding ? 'Registering…' : 'Register'} loading={adding} onPress={handleAddWorker} />
            </Card>
          ) : null}

          {filteredWorkers.length === 0 ? (
            <EmptyState icon="👷" title="No workers" message="Register staff to get started." />
          ) : (
            filteredWorkers.map((w) => (
              <Card key={w.dbId} style={{ marginBottom: spacing.sm }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{w.id}</Text>
                  <Pill tone={STATUS_TONE[w.status] || 'gray'} label={w.status || 'Available'} />
                </View>
                <Text style={typography.h3}>{w.name}</Text>
                <Text style={typography.small}>
                  {w.role || 'Collector'} · {w.skill || 'General'} · {w.email}
                </Text>
                <PrimaryButton
                  title="Remove"
                  variant="danger"
                  onPress={() => handleDeleteWorker(w)}
                  style={{ marginTop: spacing.sm }}
                />
              </Card>
            ))
          )}
        </>
      )}

      {view === 'assignments' && (
        <>
          <Text style={styles.sectionLabel}>Active Assignments</Text>
          {activeTasks.length === 0 ? (
            <EmptyState icon="🗺" title="Nothing dispatched" message="Assign workers from the dashboard tab." />
          ) : (
            activeTasks.map((t) => (
              <Card key={t.id} style={{ marginBottom: spacing.sm }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{t.id}</Text>
                  <Pill tone="blue" label={t.assignedTo || 'Unassigned'} />
                </View>
                <Text style={typography.h3}>{t.location}</Text>
                <Text style={typography.small}>{t.type}</Text>
              </Card>
            ))
          )}
        </>
      )}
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

  statRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  statValue: { fontWeight: '800', fontSize: 22, color: colors.primary },

  sectionLabel: { ...typography.label, marginTop: spacing.md, marginBottom: spacing.xs },

  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textMid, fontWeight: '600', fontSize: 12 },
  chipTextActive: { color: '#fff' },

  complaintHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  complaintId: { fontWeight: '700', color: colors.primary, fontSize: 12 },

  assignChip: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  assignChipText: { color: colors.primary, fontWeight: '600', fontSize: 12 },

  pickerWrap: {
    backgroundColor: '#fff',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
});

export default WorkersScreen;
