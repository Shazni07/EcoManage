import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Image, Alert } from 'react-native';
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
  Approved: 'green',
  Resolved: 'green',
  Pending: 'amber',
  'In Review': 'blue',
  Rejected: 'red',
  'Pending Worker': 'amber',
  'Pending Invoice': 'blue',
  Active: 'blue',
  Completed: 'green',
};

const todayISO = () => {
  const t = new Date();
  return new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const generateTaskId = () => `TASK-${Math.floor(1000 + Math.random() * 9000)}`;

const ReportReviewScreen = () => {
  const [activeMode, setActiveMode] = useState('review');
  const [complaints, setComplaints] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const [taskForm, setTaskForm] = useState({
    decision: 'approve',
    taskId: '',
    priority: 'Medium',
    scheduleDate: '',
    workers: 4,
    vehicleType: 'Compactor Truck',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [reps, ts] = await Promise.all([api.listReports(), api.listTasks()]);
      setComplaints(reps || []);
      setTasks(ts || []);
    } catch (err) {
      Alert.alert('Connection error', err.message || 'Could not reach the server.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const modeComplaints = useMemo(() => {
    if (activeMode === 'review') {
      return complaints.filter((c) => ['Pending', 'In Review', 'Rejected'].includes(c.status));
    }
    return complaints.filter((c) => c.status === 'Approved' && !c.linkedTaskId);
  }, [activeMode, complaints]);

  const filteredComplaints = useMemo(
    () => modeComplaints.filter((c) => (filter === 'all' ? true : c.status === filter)),
    [modeComplaints, filter]
  );

  const selectedComplaint =
    modeComplaints.find((c) => c.id === selectedId) || modeComplaints[0] || null;

  useEffect(() => {
    if (modeComplaints.length > 0 && !modeComplaints.find((c) => c.id === selectedId)) {
      setSelectedId(modeComplaints[0].id);
    } else if (modeComplaints.length === 0) {
      setSelectedId(null);
    }
  }, [activeMode, modeComplaints, selectedId]);

  const changeMode = (mode) => {
    setActiveMode(mode);
    setFilter('all');
    if (mode === 'tasks' && !taskForm.taskId) {
      setTaskForm((p) => ({ ...p, taskId: generateTaskId() }));
    }
  };

  const handleApplyDecision = async () => {
    if (!selectedComplaint) return;
    if (activeMode === 'tasks' && !taskForm.scheduleDate) {
      Alert.alert('Schedule required', 'Please pick a schedule date/time.');
      return;
    }
    setSubmitting(true);
    try {
      const payload =
        activeMode === 'review'
          ? { status: taskForm.decision === 'approve' ? 'Approved' : 'Rejected' }
          : {
              linkedTaskId: taskForm.taskId || null,
              priority: taskForm.priority,
              scheduleDate: taskForm.scheduleDate,
              workers: Number(taskForm.workers) || 0,
              vehicleType: taskForm.vehicleType,
            };

      await api.updateReport(selectedComplaint.id, payload);

      setComplaints((prev) =>
        prev.map((c) => (c.id === selectedComplaint.id ? { ...c, ...payload } : c))
      );
      setTaskForm((prev) => ({
        ...prev,
        taskId: activeMode === 'tasks' ? generateTaskId() : '',
        scheduleDate: '',
      }));
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to apply decision.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = (id) => {
    Alert.alert('Delete Task', 'Remove this task from the queue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteTask(id);
            setTasks((prev) => prev.filter((t) => t.id !== id && t.taskId !== id));
          } catch {
            Alert.alert('Error', 'Failed to delete task');
          }
        },
      },
    ]);
  };

  const updateTaskStatus = async (task, status) => {
    try {
      await api.updateTask(task.taskId, { status });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status } : t)));
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update task status');
    }
  };

  return (
    <Screen
      onRefresh={() => {
        setRefreshing(true);
        fetchAll();
      }}
      refreshing={refreshing}
    >
      <Text style={typography.h1}>Review & Tasks</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        Approve incoming citizen reports and dispatch operational tasks.
      </Text>

      <View style={styles.modes}>
        <Pressable
          onPress={() => changeMode('review')}
          style={[styles.modeBtn, activeMode === 'review' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, activeMode === 'review' && styles.modeTextActive]}>
            🔎 Review Reports ({complaints.filter((c) => ['Pending', 'In Review'].includes(c.status)).length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => changeMode('tasks')}
          style={[styles.modeBtn, activeMode === 'tasks' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, activeMode === 'tasks' && styles.modeTextActive]}>
            🛠 Assign Tasks
          </Text>
        </Pressable>
      </View>

      {/* Complaints list */}
      <Text style={styles.sectionLabel}>
        {activeMode === 'review' ? 'Pending Reports' : 'Approved Reports'}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingBottom: spacing.sm }}
      >
        {['all', 'Pending', 'In Review', 'Rejected', 'Approved'].map((opt) => (
          <Pressable
            key={opt}
            onPress={() => setFilter(opt)}
            style={[styles.chip, filter === opt && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === opt && styles.chipTextActive]}>{opt}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {filteredComplaints.length === 0 ? (
        <EmptyState
          icon="🍃"
          title={activeMode === 'review' ? 'Nothing to review' : 'No approved reports'}
          message={activeMode === 'review' ? 'Looks pristine! Pull to refresh.' : 'Approve more reports first.'}
        />
      ) : (
        filteredComplaints.map((c) => {
          const selected = selectedComplaint?.id === c.id;
          return (
            <Pressable
              key={c.id}
              onPress={() => setSelectedId(c.id)}
              style={[styles.complaintRow, selected && styles.complaintRowSelected]}
            >
              <View style={{ flex: 1 }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{c.reportId}</Text>
                  <Pill tone={STATUS_TONE[c.status] || 'gray'} label={c.status} />
                </View>
                <Text style={typography.h3} numberOfLines={1}>
                  {c.location}
                </Text>
                <Text style={typography.small} numberOfLines={2}>
                  {c.description}
                </Text>
              </View>
            </Pressable>
          );
        })
      )}

      {/* Decision panel */}
      {selectedComplaint ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={typography.h3}>{selectedComplaint.reportId}</Text>
          <Text style={[typography.body, { marginTop: spacing.xs }]}>{selectedComplaint.location}</Text>
          <Text style={[typography.small, { marginTop: spacing.xs }]}>{selectedComplaint.description}</Text>
          {selectedComplaint.imageUrl ? (
            <Image source={{ uri: selectedComplaint.imageUrl }} style={styles.previewImage} />
          ) : null}

          <View style={{ marginTop: spacing.md }}>
            {activeMode === 'review' ? (
              <>
                <Text style={typography.label}>Decision</Text>
                <View style={styles.pickerWrap}>
                  <Picker
                    selectedValue={taskForm.decision}
                    onValueChange={(v) => setTaskForm((p) => ({ ...p, decision: v }))}
                  >
                    <Picker.Item label="Approve report" value="approve" />
                    <Picker.Item label="Reject report" value="reject" />
                  </Picker>
                </View>
              </>
            ) : (
              <>
                <Field
                  label="Task ID"
                  value={taskForm.taskId}
                  onChangeText={(t) => setTaskForm((p) => ({ ...p, taskId: t }))}
                  hint="Auto-generated, edit if needed."
                />
                <Text style={typography.label}>Priority</Text>
                <View style={styles.pickerWrap}>
                  <Picker
                    selectedValue={taskForm.priority}
                    onValueChange={(v) => setTaskForm((p) => ({ ...p, priority: v }))}
                  >
                    <Picker.Item label="Low" value="Low" />
                    <Picker.Item label="Medium" value="Medium" />
                    <Picker.Item label="High" value="High" />
                    <Picker.Item label="Urgent" value="Urgent" />
                  </Picker>
                </View>

                <Field
                  label="Schedule Date/Time"
                  value={taskForm.scheduleDate}
                  onChangeText={(t) => setTaskForm((p) => ({ ...p, scheduleDate: t }))}
                  placeholder={todayISO()}
                  hint="Format: YYYY-MM-DDTHH:mm (e.g., 2026-05-12T08:30)"
                />

                <Field
                  label="Workers Required"
                  value={String(taskForm.workers)}
                  onChangeText={(t) => setTaskForm((p) => ({ ...p, workers: t }))}
                  keyboardType="number-pad"
                />

                <Text style={typography.label}>Vehicle Type</Text>
                <View style={styles.pickerWrap}>
                  <Picker
                    selectedValue={taskForm.vehicleType}
                    onValueChange={(v) => setTaskForm((p) => ({ ...p, vehicleType: v }))}
                  >
                    {['Compactor Truck', 'Mini Loader', 'Roll-Off Truck', 'Flatbed Truck', 'Water Tanker', 'Other'].map(
                      (t) => (
                        <Picker.Item key={t} label={t} value={t} />
                      )
                    )}
                  </Picker>
                </View>
              </>
            )}

            <PrimaryButton
              title={
                activeMode === 'review'
                  ? taskForm.decision === 'approve'
                    ? 'Approve Report'
                    : 'Reject Report'
                  : 'Dispatch Task'
              }
              onPress={handleApplyDecision}
              loading={submitting}
              variant={activeMode === 'review' && taskForm.decision === 'reject' ? 'danger' : 'primary'}
              style={{ marginTop: spacing.md }}
            />
          </View>
        </Card>
      ) : null}

      {/* Active tasks */}
      <Text style={[styles.sectionLabel, { marginTop: spacing.xl }]}>Active Tasks</Text>
      {tasks.length === 0 ? (
        <EmptyState icon="🗒️" title="No tasks yet" />
      ) : (
        tasks.map((t) => (
          <Card key={t.id} style={{ marginBottom: spacing.md }}>
            <View style={styles.complaintHead}>
              <Text style={styles.complaintId}>{t.taskId}</Text>
              <Pill tone={STATUS_TONE[t.status] || 'gray'} label={t.status || 'Pending'} />
            </View>
            <Text style={typography.h3}>{t.location || 'No location'}</Text>
            <Text style={typography.small}>{t.description}</Text>
            <Text style={[typography.small, { marginTop: spacing.xs }]}>
              {t.scheduleDate?.replace('T', ' ').slice(0, 16) || 'No schedule'} · {t.priority || 'Normal'} · {t.workers || 0} workers
            </Text>
            <View style={[styles.actionRow, { marginTop: spacing.sm }]}>
              <PrimaryButton
                title="Complete"
                variant="primary"
                onPress={() => updateTaskStatus(t, 'Completed')}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Delete"
                variant="danger"
                onPress={() => handleDeleteTask(t.id || t.taskId)}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        ))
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

  complaintRow: {
    backgroundColor: '#fff',
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  complaintRowSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  complaintHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  complaintId: { fontWeight: '700', color: colors.primary, fontSize: 12 },

  previewImage: { width: '100%', height: 180, borderRadius: radii.md, marginTop: spacing.sm },

  pickerWrap: {
    backgroundColor: '#fff',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },

  actionRow: { flexDirection: 'row', gap: spacing.sm },
});

export default ReportReviewScreen;
