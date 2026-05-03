export const colors = {
  primary: '#059669',
  primaryDark: '#047857',
  primarySoft: 'rgba(5, 150, 105, 0.12)',
  textDark: '#0f1f1a',
  textMid: '#3f5249',
  textLight: '#6b7d76',
  border: 'rgba(15, 31, 26, 0.08)',
  cardBg: '#ffffff',
  bg: '#f4f9f6',
  bgAlt: '#eef5f1',
  danger: '#dc2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  warning: '#d97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  info: '#2563eb',
  infoSoft: 'rgba(37, 99, 235, 0.12)',
  success: '#16a34a',
  successSoft: 'rgba(22, 163, 74, 0.12)',
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700', color: colors.textDark },
  h2: { fontSize: 22, fontWeight: '700', color: colors.textDark },
  h3: { fontSize: 18, fontWeight: '600', color: colors.textDark },
  body: { fontSize: 15, color: colors.textMid, lineHeight: 22 },
  small: { fontSize: 13, color: colors.textLight },
  label: { fontSize: 13, fontWeight: '600', color: colors.textDark },
};

export const shadow = {
  shadowColor: '#0f1f1a',
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};
