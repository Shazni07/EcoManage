import React from 'react';
import { View, Text, StyleSheet, ImageBackground, Pressable, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Card from '../components/Card';
import { colors, radii, spacing, typography } from '../theme';
import { useAuth } from '../services/session';

const HERO = 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=2000&auto=format&fit=crop';

const STATS = [
  { value: '4,820+', label: 'Tonnes Collected' },
  { value: '312', label: 'Active Workers' },
  { value: '99.2%', label: 'Reports Resolved' },
  { value: '15', label: 'Municipalities' },
  { value: '24/7', label: 'Live Monitoring' },
  { value: '48h', label: 'Avg. Resolution' },
];

const METRICS = [
  { number: '24/7', label: 'Community Reporting', icon: '🌱', desc: 'Round-the-clock eco-issue submission and triage.' },
  { number: '100%', label: 'Ecological Traceability', icon: '🌿', desc: 'Tracking the lifecycle of every reported issue.' },
  { number: '48h', label: 'Rapid Restoration', icon: '⏱️', desc: 'From report to pristine space in under two days.' },
  { number: '4.9★', label: 'Resident Harmony', icon: '🌻', desc: 'Consistently high praise from local communities.' },
];

const PROCESS = [
  {
    step: '01',
    icon: '🌱',
    title: 'Community Care Reporting',
    body: 'Citizens flag environmental anomalies via an intuitive mobile interface with GPS and photos.',
  },
  {
    step: '02',
    icon: '🌿',
    title: 'Local Review & Triage',
    body: 'Administrators parse incoming reports and trigger restoration tasks for ground units.',
  },
  {
    step: '03',
    icon: '🌍',
    title: 'Restoration & Preservation',
    body: 'Specialized teams clear and restore affected areas, with the system recording every step.',
  },
];

const FEATURES = [
  { icon: '🌻', title: 'Community Awareness Network', body: 'Educational portals fostering sustainable community practices.' },
  { icon: '🧑‍🌾', title: 'Ecological Teams', body: 'Attendance, shift scheduling, and task accountability for field staff.' },
  { icon: '💧', title: 'Seamless Contributions', body: 'Subscription tiers and donations with clear financial transparency.' },
  { icon: '🧭', title: 'Eco-Tracking', body: 'Live location of field workers and transport on a municipal grid.' },
  { icon: '🍃', title: 'Organic Updates', body: 'Push and SMS alerts for cleanup schedules and restored areas.' },
  { icon: '🌳', title: 'Sustainability Insights', body: 'Deep-dive analytics on restoration efficiency and trends.' },
];

const HomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  return (
    <Screen padded={false}>
      <ScrollView>
        {/* Hero */}
        <ImageBackground source={{ uri: HERO }} style={styles.hero} imageStyle={styles.heroImage}>
          <View style={styles.heroOverlay}>
            <View style={styles.heroBadge}>
              <View style={styles.badgeDot} />
              <Text style={styles.heroBadgeText}>🌱 Sustainable Eco-Management — Sri Lanka</Text>
            </View>
            <Text style={styles.heroTitle}>
              Nurturing Cities Through{'\n'}
              <Text style={{ color: colors.primary }}>Sustainable Ecosystems.</Text>
            </Text>
            <Text style={styles.heroSubtitle}>
              A community-first initiative returning urban spaces to nature. Organic reporting and caring local
              operations for pristine environments.
            </Text>
            <View style={styles.heroCtaRow}>
              <Pressable
                onPress={() => (user ? navigation.navigate('Reports') : navigation.navigate('Register'))}
                style={({ pressed }) => [styles.heroCta, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.heroCtaText}>Report an Issue</Text>
                <Feather name="arrow-right" size={16} color="#fff" />
              </Pressable>
            </View>
          </View>
        </ImageBackground>

        {/* Stats ticker (static grid on mobile) */}
        <View style={styles.statsRow}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Impact metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTag}>OUR IMPACT</Text>
          <Text style={styles.sectionTitle}>The EcoManage Difference</Text>
          <View style={styles.metricGrid}>
            {METRICS.map((m) => (
              <Card key={m.label} style={styles.metricCard}>
                <Text style={styles.metricIcon}>{m.icon}</Text>
                <Text style={styles.metricNumber}>{m.number}</Text>
                <Text style={styles.metricLabel}>{m.label}</Text>
                <Text style={styles.metricDesc}>{m.desc}</Text>
              </Card>
            ))}
          </View>
        </View>

        {/* Process */}
        <View style={styles.section}>
          <Text style={styles.sectionTag}>THE PROCESS</Text>
          <Text style={styles.sectionTitle}>The EcoManage Lifecycle</Text>
          <Text style={styles.sectionLead}>
            A transparent, high-efficiency pipeline from public reporting to operational resolution.
          </Text>
          {PROCESS.map((p) => (
            <Card key={p.step} style={{ marginTop: spacing.md }}>
              <View style={styles.processHead}>
                <Text style={styles.processStep}>{p.step}</Text>
                <Text style={styles.processIcon}>{p.icon}</Text>
              </View>
              <Text style={styles.processTitle}>{p.title}</Text>
              <Text style={styles.processBody}>{p.body}</Text>
            </Card>
          ))}
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTag}>ECO-PRACTICES</Text>
          <Text style={styles.sectionTitle}>Nurturing Our Environment</Text>
          {FEATURES.map((f) => (
            <Card key={f.title} style={{ marginTop: spacing.md }}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureBody}>{f.body}</Text>
            </Card>
          ))}
        </View>

        {/* CTA */}
        <Card style={[styles.cta, { marginHorizontal: spacing.lg, marginVertical: spacing.lg }]}>
          <Text style={styles.ctaIcon}>🌍</Text>
          <Text style={styles.ctaTitle}>Ready to Grow a Greener Future?</Text>
          <Text style={styles.ctaBody}>
            Plant the seeds of sustainable management today and watch your community's footprint shrink.
          </Text>
          {!user ? (
            <Pressable
              onPress={() => navigation.navigate('Register')}
              style={({ pressed }) => [styles.heroCta, pressed && { opacity: 0.85 }, { marginTop: spacing.md }]}
            >
              <Text style={styles.heroCtaText}>Get Started</Text>
            </Pressable>
          ) : null}
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>EcoManage.</Text>
          <Text style={styles.footerText}>
            Engineering a pristine Sri Lanka through intelligent, connected waste management.
          </Text>
          <Text style={styles.footerCopy}>© {new Date().getFullYear()} EcoManage. All rights reserved.</Text>
        </View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    minHeight: 320,
    justifyContent: 'flex-end',
  },
  heroImage: { resizeMode: 'cover' },
  heroOverlay: {
    backgroundColor: 'rgba(15, 31, 26, 0.55)',
    padding: spacing.lg,
    borderRadius: radii.lg,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    marginBottom: spacing.md,
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981', marginRight: 8 },
  heroBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800', lineHeight: 32, marginBottom: spacing.sm },
  heroSubtitle: { color: 'rgba(255,255,255,0.88)', fontSize: 14, lineHeight: 20, marginBottom: spacing.md },
  heroCtaRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  heroCta: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroCtaText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  statItem: {
    flexBasis: '31%',
    flexGrow: 1,
    backgroundColor: '#fff',
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  statValue: { fontWeight: '800', fontSize: 18, color: colors.primary },
  statLabel: { fontSize: 11, color: colors.textLight, marginTop: 2, textAlign: 'center' },

  section: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xl },
  sectionTag: { fontSize: 11, fontWeight: '700', color: colors.primary, letterSpacing: 1.2 },
  sectionTitle: { ...typography.h2, marginTop: 4, marginBottom: spacing.xs },
  sectionLead: { ...typography.body, marginBottom: spacing.sm },

  metricGrid: { gap: spacing.md, marginTop: spacing.md },
  metricCard: { gap: 4 },
  metricIcon: { fontSize: 22 },
  metricNumber: { fontSize: 24, fontWeight: '800', color: colors.primary },
  metricLabel: { fontWeight: '700', color: colors.textDark },
  metricDesc: { color: colors.textLight, fontSize: 13 },

  processHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  processStep: { fontWeight: '800', color: colors.primary, fontSize: 14 },
  processIcon: { fontSize: 22 },
  processTitle: { ...typography.h3, marginTop: spacing.xs },
  processBody: { ...typography.body, marginTop: spacing.xs },

  featureIcon: { fontSize: 22 },
  featureTitle: { ...typography.h3, marginTop: 4 },
  featureBody: { ...typography.body, marginTop: spacing.xs },

  cta: { alignItems: 'center', backgroundColor: colors.primarySoft, borderColor: colors.primary },
  ctaIcon: { fontSize: 28 },
  ctaTitle: { ...typography.h2, textAlign: 'center', marginTop: spacing.xs },
  ctaBody: { ...typography.body, textAlign: 'center', marginTop: spacing.xs },

  footer: { padding: spacing.xl, alignItems: 'center', backgroundColor: '#0f1f1a' },
  footerLogo: { color: '#fff', fontWeight: '800', fontSize: 18 },
  footerText: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginVertical: spacing.sm },
  footerCopy: { color: 'rgba(255,255,255,0.55)', fontSize: 12 },
});

export default HomeScreen;
