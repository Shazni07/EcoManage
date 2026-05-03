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
  'In Use': 'blue',
  Maintenance: 'amber',
};

const FUEL_ICON = { Diesel: '⛽', Electric: '⚡', CNG: '🔵' };
const VEHICLE_TYPES = ['Compactor Truck', 'Mini Loader', 'Roll-Off Truck', 'Flatbed Truck', 'Water Tanker', 'Other'];
const FUELS = ['Diesel', 'Electric', 'CNG'];

const genVehicleId = () => `VEH-${Math.floor(1000 + Math.random() * 9000)}`;

const VehicleManagementScreen = () => {
  const [view, setView] = useState('fleet');
  const [vehicles, setVehicles] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    plate: '',
    type: 'Compactor Truck',
    capacity: '',
    fuel: 'Diesel',
    driver: '',
    vehicleId: genVehicleId(),
  });
  const [adding, setAdding] = useState(false);

  const [assignTask, setAssignTask] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const [v, t] = await Promise.all([api.listVehicles(), api.listTasks()]);
      setVehicles(v || []);
      setTasks(t || []);
    } catch (err) {
      Alert.alert('Connection error', err.message || 'Could not reach the server.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredVehicles = useMemo(
    () =>
      vehicles.filter((v) => {
        const q = search.toLowerCase();
        const matchesSearch =
          (v.plateNumber || v.plate || '').toLowerCase().includes(q) ||
          (v.driver || '').toLowerCase().includes(q) ||
          (v.vehicleId || '').toLowerCase().includes(q);
        const matchesStatus = filterStatus === 'All' || v.status === filterStatus;
        return matchesSearch && matchesStatus;
      }),
    [vehicles, search, filterStatus]
  );

  const dispatchableTasks = tasks.filter((t) => !t.assignedVehicle && t.status !== 'Completed');

  const stats = {
    total: vehicles.length,
    available: vehicles.filter((v) => v.status === 'Available').length,
    inUse: vehicles.filter((v) => v.status === 'In Use').length,
    maintenance: vehicles.filter((v) => v.status === 'Maintenance').length,
  };

  const handleAdd = async () => {
    if (!newVehicle.plate || !newVehicle.driver || !newVehicle.capacity) {
      Alert.alert('Missing data', 'Plate, driver, and capacity are required.');
      return;
    }
    setAdding(true);
    try {
      await api.createVehicle({
        ...newVehicle,
        capacity: Number(newVehicle.capacity),
        condition: 'Good',
        status: 'Available',
        nextMaintenance: '',
        location: '-',
      });
      await fetchAll();
      setNewVehicle({
        plate: '',
        type: 'Compactor Truck',
        capacity: '',
        fuel: 'Diesel',
        driver: '',
        vehicleId: genVehicleId(),
      });
      setShowAdd(false);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to add vehicle.');
    } finally {
      setAdding(false);
    }
  };

  const handleStatusChange = async (vehicle, status) => {
    try {
      await api.updateVehicle(vehicle.id || vehicle.vehicleId, { status });
      setVehicles((prev) =>
        prev.map((v) => ((v.id || v.vehicleId) === (vehicle.id || vehicle.vehicleId) ? { ...v, status } : v))
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update status.');
    }
  };

  const handleAssignVehicle = async (vehicleId, task) => {
    try {
      await api.updateVehicle(vehicleId, { status: 'In Use', location: task.location });
      await api.updateTask(task.id || task.taskId, {
        status: 'Pending Worker',
        assignedVehicle: vehicleId,
      });
      await fetchAll();
      setAssignTask(null);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to dispatch.');
    }
  };

  const handleDelete = (vehicle) => {
    Alert.alert('Delete Vehicle', 'Remove this vehicle from the registry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteVehicle(vehicle.id || vehicle.vehicleId);
            setVehicles((prev) =>
              prev.filter((v) => (v.id || v.vehicleId) !== (vehicle.id || vehicle.vehicleId))
            );
          } catch (err) {
            Alert.alert('Error', err.message || 'Failed to delete vehicle.');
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
      <Text style={typography.h1}>Vehicles</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        Fleet profiles, dispatch and maintenance.
      </Text>

      <View style={styles.modes}>
        {[
          { k: 'fleet', l: 'Fleet' },
          { k: 'assign', l: 'Dispatch' },
          { k: 'maintenance', l: 'Maintenance' },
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

      {view === 'fleet' && (
        <>
          <View style={styles.statRow}>
            {[
              { l: 'Total', v: stats.total },
              { l: 'Available', v: stats.available, tone: 'green' },
              { l: 'In Use', v: stats.inUse, tone: 'blue' },
              { l: 'Maintenance', v: stats.maintenance, tone: 'amber' },
            ].map((s) => (
              <Card key={s.l} style={{ flexBasis: '47%', flexGrow: 1 }}>
                <Text style={styles.statValue}>{s.v}</Text>
                <Text style={typography.small}>{s.l}</Text>
              </Card>
            ))}
          </View>

          <Field placeholder="Search by plate / driver / ID" value={search} onChangeText={setSearch} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: spacing.sm }}
          >
            {['All', 'Available', 'In Use', 'Maintenance'].map((s) => (
              <Pressable
                key={s}
                onPress={() => setFilterStatus(s)}
                style={[styles.chip, filterStatus === s && styles.chipActive]}
              >
                <Text style={[styles.chipText, filterStatus === s && styles.chipTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <PrimaryButton
            title={showAdd ? 'Cancel' : '➕ Register Vehicle'}
            variant={showAdd ? 'ghost' : 'primary'}
            onPress={() => setShowAdd((p) => !p)}
            style={{ marginVertical: spacing.md }}
          />

          {showAdd ? (
            <Card style={{ marginBottom: spacing.md }}>
              <Text style={typography.h3}>Register Vehicle</Text>
              <View style={{ height: spacing.md }} />
              <Field label="Vehicle ID" value={newVehicle.vehicleId} editable={false} />
              <Field
                label="Plate Number"
                value={newVehicle.plate}
                onChangeText={(t) => setNewVehicle((p) => ({ ...p, plate: t }))}
                placeholder="WP-CAD-0001"
              />
              <Text style={typography.label}>Type</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={newVehicle.type}
                  onValueChange={(v) => setNewVehicle((p) => ({ ...p, type: v }))}
                >
                  {VEHICLE_TYPES.map((t) => (
                    <Picker.Item key={t} label={t} value={t} />
                  ))}
                </Picker>
              </View>
              <Text style={typography.label}>Fuel</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={newVehicle.fuel}
                  onValueChange={(v) => setNewVehicle((p) => ({ ...p, fuel: v }))}
                >
                  {FUELS.map((f) => (
                    <Picker.Item key={f} label={f} value={f} />
                  ))}
                </Picker>
              </View>
              <Field
                label="Capacity (t)"
                keyboardType="number-pad"
                value={newVehicle.capacity}
                onChangeText={(t) => setNewVehicle((p) => ({ ...p, capacity: t }))}
                placeholder="8"
              />
              <Field
                label="Driver"
                value={newVehicle.driver}
                onChangeText={(t) => setNewVehicle((p) => ({ ...p, driver: t }))}
                placeholder="Full name"
              />
              <PrimaryButton title={adding ? 'Saving…' : 'Register'} loading={adding} onPress={handleAdd} />
            </Card>
          ) : null}

          {filteredVehicles.length === 0 ? (
            <EmptyState icon="🚛" title="No vehicles" message="Add the first one above." />
          ) : (
            filteredVehicles.map((v) => (
              <Card key={v.id || v.vehicleId} style={{ marginBottom: spacing.sm }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{v.vehicleId || v.id}</Text>
                  <Pill tone={STATUS_TONE[v.status] || 'gray'} label={v.status || 'Available'} />
                </View>
                <Text style={typography.h3}>{v.plateNumber || v.plate}</Text>
                <Text style={typography.small}>
                  {v.type || 'Vehicle'} · {v.driver || 'No driver'} · {v.capacity || 0}t · {FUEL_ICON[v.fuel] || '⛽'} {v.fuel || 'Diesel'}
                </Text>
                <View style={[styles.actionRow, { marginTop: spacing.sm }]}>
                  {v.status !== 'Available' ? (
                    <PrimaryButton
                      title="Set Available"
                      variant="ghost"
                      onPress={() => handleStatusChange(v, 'Available')}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {v.status !== 'Maintenance' ? (
                    <PrimaryButton
                      title="Maintenance"
                      variant="ghost"
                      onPress={() => handleStatusChange(v, 'Maintenance')}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  <PrimaryButton
                    title="Delete"
                    variant="danger"
                    onPress={() => handleDelete(v)}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            ))
          )}
        </>
      )}

      {view === 'assign' && (
        <>
          <Text style={styles.sectionLabel}>Tasks Awaiting a Vehicle ({dispatchableTasks.length})</Text>
          {dispatchableTasks.length === 0 ? (
            <EmptyState icon="🗺" title="Nothing to dispatch" />
          ) : (
            dispatchableTasks.map((t) => (
              <Card key={t.id || t.taskId} style={{ marginBottom: spacing.sm }}>
                <View style={styles.complaintHead}>
                  <Text style={styles.complaintId}>{t.taskId || t.id}</Text>
                  <Pill tone="amber" label={t.priority || 'Medium'} />
                </View>
                <Text style={typography.h3}>{t.location || 'Unknown Location'}</Text>
                <Text style={typography.small}>
                  {t.vehicleType || '—'} · {t.workers || 0} workers
                </Text>
                <PrimaryButton
                  title={assignTask?.id === (t.id || t.taskId) ? 'Hide vehicles' : 'Choose vehicle'}
                  variant="ghost"
                  onPress={() => setAssignTask(assignTask?.id === (t.id || t.taskId) ? null : t)}
                  style={{ marginTop: spacing.sm }}
                />
                {assignTask?.id === (t.id || t.taskId) ? (
                  <View style={{ marginTop: spacing.sm, gap: 6 }}>
                    {vehicles.filter((v) => v.status === 'Available' && v.type === t.vehicleType).length === 0 ? (
                      <Text style={typography.small}>
                        No available <Text style={{ fontWeight: '700' }}>{t.vehicleType}</Text> right now.
                      </Text>
                    ) : (
                      vehicles
                        .filter((v) => v.status === 'Available' && v.type === t.vehicleType)
                        .map((v) => (
                          <Pressable
                            key={v.id || v.vehicleId}
                            onPress={() => handleAssignVehicle(v.id || v.vehicleId, t)}
                            style={styles.vehicleOption}
                          >
                            <Text style={{ fontWeight: '700', color: colors.textDark }}>
                              {v.plateNumber || v.plate}
                            </Text>
                            <Text style={typography.small}>
                              {v.driver} · {v.capacity || 0}t · {FUEL_ICON[v.fuel] || '⛽'} {v.fuel}
                            </Text>
                          </Pressable>
                        ))
                    )}
                  </View>
                ) : null}
              </Card>
            ))
          )}
        </>
      )}

      {view === 'maintenance' && (
        <>
          <Text style={styles.sectionLabel}>Maintenance Schedule</Text>
          <Text style={[typography.body, { marginBottom: spacing.md }]}>
            Vehicles currently flagged for service:
          </Text>
          {vehicles.filter((v) => v.status === 'Maintenance').length === 0 ? (
            <EmptyState icon="🔧" title="All vehicles healthy" message="Nothing currently in maintenance." />
          ) : (
            vehicles
              .filter((v) => v.status === 'Maintenance')
              .map((v) => (
                <Card key={v.id || v.vehicleId} style={{ marginBottom: spacing.sm }}>
                  <View style={styles.complaintHead}>
                    <Text style={styles.complaintId}>{v.vehicleId || v.id}</Text>
                    <Pill tone="amber" label="Maintenance" />
                  </View>
                  <Text style={typography.h3}>{v.plateNumber || v.plate}</Text>
                  <Text style={typography.small}>
                    {v.type} · Last location: {v.location || '—'}
                  </Text>
                  <PrimaryButton
                    title="Return to Service"
                    onPress={() => handleStatusChange(v, 'Available')}
                    style={{ marginTop: spacing.sm }}
                  />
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

  pickerWrap: {
    backgroundColor: '#fff',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },

  complaintHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  complaintId: { fontWeight: '700', color: colors.primary, fontSize: 12 },

  actionRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },

  vehicleOption: {
    backgroundColor: colors.primarySoft,
    padding: spacing.sm + 2,
    borderRadius: radii.md,
  },
});

export default VehicleManagementScreen;
