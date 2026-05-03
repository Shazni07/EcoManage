import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, Alert, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';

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

const STATUS_TONE = {
  Resolved: 'green',
  Approved: 'green',
  'In Progress': 'blue',
  'In Review': 'blue',
  Rejected: 'red',
  Pending: 'amber',
};

const formatDate = (s) => {
  if (!s) return '';
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const pickImage = async () => {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Permission needed', 'Please grant photo access to attach evidence.');
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 0.6,
    base64: true,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  return `data:image/jpeg;base64,${asset.base64}`;
};

const ReportsScreen = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('submit');

  // Submit form
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  // History
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ location: '', description: '', imageUrl: null });
  const [saving, setSaving] = useState(false);

  const fetchReports = useCallback(async () => {
    try {
      const data = await api.listReports(user?.id);
      setHistory(data || []);
    } catch (e) {
      setAlert({ type: 'error', message: 'Could not load your reports.' });
    } finally {
      setRefreshing(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (activeTab === 'history') fetchReports();
  }, [activeTab, fetchReports]);

  const handleSubmit = async () => {
    if (!location || !description) return;
    setSubmitting(true);
    try {
      await api.createReport({
        userId: user?.id || null,
        location,
        description,
        imageUrl: imagePreview,
      });
      setLocation('');
      setDescription('');
      setImagePreview(null);
      setActiveTab('history');
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit report.' });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = (id) => {
    Alert.alert('Delete Report', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteReport(id);
            setHistory((prev) => prev.filter((r) => r.id !== id));
          } catch {
            Alert.alert('Error', 'Failed to delete report.');
          }
        },
      },
    ]);
  };

  const openEdit = (report) => {
    setEditing(report);
    setEditForm({
      location: report.location || '',
      description: report.description || '',
      imageUrl: report.imageUrl || null,
    });
  };

  const saveEdit = async () => {
    if (!editing || !editForm.location.trim() || !editForm.description.trim()) return;
    setSaving(true);
    try {
      const data = await api.updateReport(editing.id, {
        userId: user?.id,
        location: editForm.location,
        description: editForm.description,
        imageUrl: editForm.imageUrl,
      });
      setHistory((prev) =>
        prev.map((r) =>
          r.id === editing.id
            ? data?.report
              ? { ...r, ...data.report }
              : { ...r, ...editForm }
            : r
        )
      );
      setEditing(null);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update report.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      onRefresh={
        activeTab === 'history'
          ? () => {
              setRefreshing(true);
              fetchReports();
            }
          : undefined
      }
      refreshing={refreshing}
    >
      <View style={styles.tabs}>
        <Pressable
          onPress={() => setActiveTab('submit')}
          style={[styles.tab, activeTab === 'submit' && styles.tabActive]}
        >
          <Text style={[styles.tabText, activeTab === 'submit' && styles.tabTextActive]}>
            🌱 Submit New
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('history')}
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
            📋 History
          </Text>
        </Pressable>
      </View>

      {alert ? <AlertBanner type={alert.type} message={alert.message} /> : null}

      {activeTab === 'submit' ? (
        <Card>
          <Text style={typography.h3}>Garbage & Eco Report</Text>
          <Text style={[typography.body, { marginTop: spacing.xs, marginBottom: spacing.md }]}>
            Help us maintain a pristine environment.
          </Text>

          <Field
            label="Issue Location"
            placeholder="e.g., 42 Park Avenue, Colombo 03"
            value={location}
            onChangeText={setLocation}
            hint="Be as specific as possible so our field teams can locate it quickly."
          />
          <Field
            label="Detailed Description"
            placeholder="Describe the nature of the issue…"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            style={{ minHeight: 110 }}
          />

          <Text style={typography.label}>Photo Evidence (optional)</Text>
          <Pressable
            onPress={async () => {
              const uri = await pickImage();
              if (uri) setImagePreview(uri);
            }}
            style={styles.uploadArea}
          >
            {imagePreview ? (
              <Image source={{ uri: imagePreview }} style={styles.uploadPreview} resizeMode="cover" />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Feather name="camera" size={28} color={colors.primary} />
                <Text style={styles.uploadText}>Tap to attach a photo</Text>
                <Text style={styles.uploadSub}>Clear photos help us sort the issue faster</Text>
              </View>
            )}
          </Pressable>
          {imagePreview && (
            <Pressable onPress={() => setImagePreview(null)} style={{ marginBottom: spacing.md }}>
              <Text style={styles.linkSmall}>Remove photo</Text>
            </Pressable>
          )}

          <PrimaryButton
            title={submitting ? 'Processing…' : 'Submit to Municipal System'}
            onPress={handleSubmit}
            loading={submitting}
            disabled={!location || !description}
          />
          <Text style={[typography.small, { marginTop: spacing.sm, textAlign: 'center' }]}>
            🛡️ Your identity remains anonymous to the public.
          </Text>
        </Card>
      ) : (
        <View style={{ gap: spacing.md }}>
          {history.length === 0 ? (
            <EmptyState icon="🍃" title="No complaints found" message="All looks clean and green!" />
          ) : (
            history.map((report) => {
              const tone = STATUS_TONE[report.status] || 'amber';
              return (
                <Card key={report.id}>
                  <View style={styles.cardHead}>
                    <Text style={styles.reportId}>{report.reportId}</Text>
                    <Pill tone={tone} label={report.status || 'Pending'} />
                  </View>
                  {report.imageUrl ? (
                    <Image source={{ uri: report.imageUrl }} style={styles.reportImage} resizeMode="cover" />
                  ) : null}
                  <Text style={[typography.h3, { marginTop: spacing.sm }]}>{report.location}</Text>
                  <Text style={[typography.body, { marginTop: spacing.xs }]}>{report.description}</Text>
                  <Text style={[typography.small, { marginTop: spacing.sm }]}>
                    Reported: {formatDate(report.date)}
                  </Text>
                  <View style={styles.actionRow}>
                    <PrimaryButton
                      title="Edit"
                      variant="ghost"
                      onPress={() => openEdit(report)}
                      style={{ flex: 1 }}
                    />
                    <PrimaryButton
                      title="Delete"
                      variant="danger"
                      onPress={() => confirmDelete(report.id)}
                      style={{ flex: 1 }}
                    />
                  </View>
                </Card>
              );
            })
          )}
        </View>
      )}

      {editing ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={typography.h3}>Edit Report</Text>
          <View style={{ height: spacing.md }} />
          <Field
            label="Issue Location"
            value={editForm.location}
            onChangeText={(t) => setEditForm((p) => ({ ...p, location: t }))}
          />
          <Field
            label="Description"
            value={editForm.description}
            onChangeText={(t) => setEditForm((p) => ({ ...p, description: t }))}
            multiline
            numberOfLines={4}
            style={{ minHeight: 100 }}
          />
          <Pressable
            onPress={async () => {
              const uri = await pickImage();
              if (uri) setEditForm((p) => ({ ...p, imageUrl: uri }));
            }}
            style={styles.uploadArea}
          >
            {editForm.imageUrl ? (
              <Image source={{ uri: editForm.imageUrl }} style={styles.uploadPreview} resizeMode="cover" />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Feather name="camera" size={24} color={colors.primary} />
                <Text style={styles.uploadText}>Replace photo</Text>
              </View>
            )}
          </Pressable>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
            <PrimaryButton title="Cancel" variant="ghost" onPress={() => setEditing(null)} style={{ flex: 1 }} />
            <PrimaryButton
              title={saving ? 'Saving…' : 'Save Changes'}
              onPress={saveEdit}
              loading={saving}
              disabled={!editForm.location.trim() || !editForm.description.trim()}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: radii.md, padding: 4, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  tab: { flex: 1, paddingVertical: spacing.sm + 2, borderRadius: radii.sm, alignItems: 'center' },
  tabActive: { backgroundColor: colors.primarySoft },
  tabText: { color: colors.textLight, fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: colors.primary },

  uploadArea: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 140,
    marginBottom: spacing.md,
    backgroundColor: '#fff',
  },
  uploadPlaceholder: { alignItems: 'center', gap: 6 },
  uploadText: { fontWeight: '600', color: colors.textDark },
  uploadSub: { fontSize: 12, color: colors.textLight },
  uploadPreview: { width: '100%', height: 180, borderRadius: radii.sm },

  reportId: { fontWeight: '700', color: colors.primary, fontSize: 13 },
  reportImage: { width: '100%', height: 160, borderRadius: radii.md, marginTop: spacing.sm },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actionRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  linkSmall: { color: colors.primary, fontWeight: '600', fontSize: 13 },
});

export default ReportsScreen;
