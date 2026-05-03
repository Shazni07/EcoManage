import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Alert, Pressable } from 'react-native';
import { Picker } from '@react-native-picker/picker';

import Screen from '../components/Screen';
import Card from '../components/Card';
import Field from '../components/Field';
import PrimaryButton from '../components/PrimaryButton';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import Pill from '../components/Pill';
import api from '../services/api';
import { useAuth } from '../services/session';
import { colors, radii, spacing, typography } from '../theme';

const DEFAULT_FEES = {
  'General Waste': { wasteFee: 20, laborFee: 15, vehicleFee: 25 },
  'Bulk Waste': { wasteFee: 50, laborFee: 30, vehicleFee: 40 },
  'Hazardous Waste': { wasteFee: 100, laborFee: 50, vehicleFee: 60 },
  Recyclables: { wasteFee: 10, laborFee: 10, vehicleFee: 15 },
};

const TASK_TYPES = Object.keys(DEFAULT_FEES);

const STATUS_TONE = {
  Paid: 'green',
  Unpaid: 'amber',
  Pending: 'amber',
  Overdue: 'red',
};

const isAdminOrManager = (u) => {
  if (!u) return false;
  const r = (u.role || '').toLowerCase();
  return r === 'admin' || r === 'manager' || r === 'garbagemanager';
};

const BillingScreen = () => {
  const { user } = useAuth();
  const viewMode = isAdminOrManager(user) ? 'admin' : 'resident';

  const [invoices, setInvoices] = useState([]);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alert, setAlert] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [taskType, setTaskType] = useState('General Waste');
  const [wasteFee, setWasteFee] = useState(String(DEFAULT_FEES['General Waste'].wasteFee));
  const [laborFee, setLaborFee] = useState(String(DEFAULT_FEES['General Waste'].laborFee));
  const [vehicleFee, setVehicleFee] = useState(String(DEFAULT_FEES['General Waste'].vehicleFee));

  const [payingInvoice, setPayingInvoice] = useState(null);
  const [card, setCard] = useState({ cardholderName: '', cardNumber: '', expiry: '', cvv: '' });
  const [paying, setPaying] = useState(false);

  const showAlert = (type, msg) => {
    setAlert({ type, message: msg });
    setTimeout(() => setAlert(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      if (viewMode === 'admin') {
        await api.migrateBillingTasks();
        const [inv, tsk] = await Promise.all([api.listInvoices(), api.listAvailableTasks()]);
        setInvoices(Array.isArray(inv) ? inv : []);
        setAvailableTasks(Array.isArray(tsk) ? tsk : []);
      } else {
        const inv = await api.listResidentInvoices(user?.id);
        setInvoices(Array.isArray(inv) ? inv : []);
      }
    } catch (err) {
      showAlert('error', err.message || 'Could not load invoices.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [viewMode, user?.id]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const previewTotal = useMemo(
    () => (parseFloat(wasteFee) || 0) + (parseFloat(laborFee) || 0) + (parseFloat(vehicleFee) || 0),
    [wasteFee, laborFee, vehicleFee]
  );

  const applyDefault = (type) => {
    const f = DEFAULT_FEES[type] || { wasteFee: 0, laborFee: 0, vehicleFee: 0 };
    setWasteFee(String(f.wasteFee));
    setLaborFee(String(f.laborFee));
    setVehicleFee(String(f.vehicleFee));
  };

  const onTaskTypeChange = (t) => {
    setTaskType(t);
    applyDefault(t);
  };

  const handleCreateInvoice = async () => {
    if (!selectedTaskId) {
      showAlert('error', 'Please pick a task to invoice.');
      return;
    }
    setSubmitting(true);
    try {
      const task = availableTasks.find((t) => (t.id || t.taskId) === selectedTaskId);
      await api.createInvoice({
        taskId: task?.taskId || task?.id || selectedTaskId,
        taskType,
        wasteFee: Number(wasteFee) || 0,
        laborFee: Number(laborFee) || 0,
        vehicleFee: Number(vehicleFee) || 0,
        residentId: task?.residentId || task?.userId || null,
      });
      showAlert('success', 'Invoice created.');
      setShowForm(false);
      setSelectedTaskId(null);
      fetchAll();
    } catch (err) {
      showAlert('error', err.message || 'Failed to create invoice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteInvoice = (invoice) => {
    Alert.alert('Delete Invoice', 'Remove this invoice?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteInvoice(invoice.invoiceId || invoice.id);
            showAlert('success', 'Invoice deleted.');
            fetchAll();
          } catch (err) {
            showAlert('error', err.message || 'Failed to delete.');
          }
        },
      },
    ]);
  };

  const handlePay = async () => {
    if (!payingInvoice) return;
    if (!card.cardholderName || !card.cardNumber || !card.expiry || !card.cvv) {
      showAlert('error', 'All card fields are required.');
      return;
    }
    setPaying(true);
    try {
      await api.payInvoice(payingInvoice.invoiceId || payingInvoice.id);
      showAlert('success', 'Payment successful.');
      setPayingInvoice(null);
      setCard({ cardholderName: '', cardNumber: '', expiry: '', cvv: '' });
      fetchAll();
    } catch (err) {
      showAlert('error', err.message || 'Payment failed.');
    } finally {
      setPaying(false);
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
      <Text style={typography.h1}>Billing</Text>
      <Text style={[typography.body, { marginVertical: spacing.sm }]}>
        {viewMode === 'admin' ? 'Generate invoices for completed tasks.' : 'Review and pay your invoices.'}
      </Text>

      {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

      {viewMode === 'admin' ? (
        <PrimaryButton
          title={showForm ? 'Cancel' : '➕ Create Invoice'}
          variant={showForm ? 'ghost' : 'primary'}
          onPress={() => setShowForm((p) => !p)}
          style={{ marginBottom: spacing.md }}
        />
      ) : null}

      {showForm && viewMode === 'admin' ? (
        <Card style={{ marginBottom: spacing.md }}>
          <Text style={typography.h3}>New Invoice</Text>
          <View style={{ height: spacing.md }} />

          <Text style={typography.label}>Completed Task</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={selectedTaskId} onValueChange={(v) => setSelectedTaskId(v)}>
              <Picker.Item label="Select a task…" value={null} />
              {availableTasks.map((t) => {
                const id = t.id || t.taskId;
                return (
                  <Picker.Item
                    key={id}
                    label={`${t.taskId || id} · ${t.location || 'No location'}`}
                    value={id}
                  />
                );
              })}
            </Picker>
          </View>

          <Text style={typography.label}>Task Type</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={taskType} onValueChange={onTaskTypeChange}>
              {TASK_TYPES.map((t) => (
                <Picker.Item key={t} label={t} value={t} />
              ))}
            </Picker>
          </View>

          <Field label="Waste Fee" keyboardType="decimal-pad" value={wasteFee} onChangeText={setWasteFee} />
          <Field label="Labor Fee" keyboardType="decimal-pad" value={laborFee} onChangeText={setLaborFee} />
          <Field label="Vehicle Fee" keyboardType="decimal-pad" value={vehicleFee} onChangeText={setVehicleFee} />

          <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primary, marginBottom: spacing.md }}>
            <Text style={typography.label}>Total</Text>
            <Text style={[typography.h2, { color: colors.primary }]}>${previewTotal.toFixed(2)}</Text>
          </Card>

          <PrimaryButton title={submitting ? 'Creating…' : 'Create Invoice'} loading={submitting} onPress={handleCreateInvoice} />
        </Card>
      ) : null}

      {loading ? (
        <Text style={typography.small}>Loading invoices…</Text>
      ) : invoices.length === 0 ? (
        <EmptyState icon="🧾" title="No invoices" message="Nothing on your bill — yet." />
      ) : (
        invoices.map((inv) => (
          <Card key={inv.invoiceId || inv.id} style={{ marginBottom: spacing.sm }}>
            <View style={styles.complaintHead}>
              <Text style={styles.complaintId}>{inv.invoiceId || `INV-${inv.id}`}</Text>
              <Pill tone={STATUS_TONE[inv.status] || 'amber'} label={inv.status || 'Unpaid'} />
            </View>
            <Text style={typography.h3}>${Number(inv.totalFee || inv.total || 0).toFixed(2)}</Text>
            <Text style={typography.small}>
              {inv.taskType || 'Service'} · Task {inv.taskId || '—'}
            </Text>
            {inv.residentName ? <Text style={typography.small}>👤 {inv.residentName}</Text> : null}
            {inv.createdAt ? (
              <Text style={[typography.small, { marginTop: 4 }]}>Issued: {String(inv.createdAt).slice(0, 10)}</Text>
            ) : null}

            <View style={[styles.actionRow, { marginTop: spacing.sm }]}>
              {viewMode === 'resident' && inv.status !== 'Paid' ? (
                <PrimaryButton title="Pay Now" onPress={() => setPayingInvoice(inv)} style={{ flex: 1 }} />
              ) : null}
              {viewMode === 'admin' ? (
                <PrimaryButton
                  title="Delete"
                  variant="danger"
                  onPress={() => handleDeleteInvoice(inv)}
                  style={{ flex: 1 }}
                />
              ) : null}
            </View>
          </Card>
        ))
      )}

      {payingInvoice ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={typography.h3}>Pay Invoice</Text>
          <Text style={[typography.small, { marginBottom: spacing.md }]}>
            {payingInvoice.invoiceId} — ${Number(payingInvoice.totalFee || 0).toFixed(2)}
          </Text>
          <Field
            label="Cardholder Name"
            value={card.cardholderName}
            onChangeText={(t) => setCard((p) => ({ ...p, cardholderName: t }))}
          />
          <Field
            label="Card Number"
            value={card.cardNumber}
            onChangeText={(t) => setCard((p) => ({ ...p, cardNumber: t }))}
            keyboardType="number-pad"
            placeholder="•••• •••• •••• ••••"
          />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Field
              label="Expiry"
              value={card.expiry}
              onChangeText={(t) => setCard((p) => ({ ...p, expiry: t }))}
              placeholder="MM/YY"
              style={{ flex: 1 }}
            />
            <Field
              label="CVV"
              value={card.cvv}
              onChangeText={(t) => setCard((p) => ({ ...p, cvv: t }))}
              placeholder="123"
              keyboardType="number-pad"
              secureTextEntry
              style={{ flex: 1 }}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <PrimaryButton title="Cancel" variant="ghost" onPress={() => setPayingInvoice(null)} style={{ flex: 1 }} />
            <PrimaryButton title={paying ? 'Processing…' : 'Pay'} loading={paying} onPress={handlePay} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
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
  actionRow: { flexDirection: 'row', gap: spacing.sm },
});

export default BillingScreen;
