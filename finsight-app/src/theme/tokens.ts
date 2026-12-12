export const colors = {
  primary: '#004330',
  onPrimary: '#FFFFFF',
  primaryContainer: '#045D44',
  onPrimaryContainer: '#89D3B4',
  secondary: '#496458',
  secondaryContainer: '#C8E7D7',
  onSecondaryContainer: '#4D685C',
  surface: '#F7FAF6',
  surfaceDim: '#D8DBD7',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F1F4F0',
  surfaceContainer: '#ECEFEB',
  surfaceContainerHigh: '#E6E9E5',
  surfaceContainerHighest: '#E0E3DF',
  onSurface: '#181C1A',
  onSurfaceVariant: '#3F4944',
  outline: '#6F7973',
  outlineVariant: '#BEC9C2',
  income: '#0F8B5F',
  expense: '#D9383A',
  warning: '#D97706',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  dark: {
    surface: '#101412',
    surfaceContainer: '#1C201E',
    surfaceContainerHigh: '#272B28',
    onSurface: '#E0E3DF',
    onSurfaceVariant: '#BEC9C2',
    primary: '#8BD5B6',
    onPrimary: '#003828',
    outlineVariant: '#3F4944',
  },
  category: {
    Food: '#0D9488',
    Transport: '#2563EB',
    Shopping: '#F59E0B',
    Bills: '#E11D48',
    Others: '#64748B',
    Income: '#0F8B5F',
  } as Record<string, string>,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  page: 16,
  section: 24,
};

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800' as const },
  headlineLg: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
  headlineMd: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
  titleLg: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const },
  titleMd: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
  bodyLg: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyMd: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  labelLg: { fontSize: 14, lineHeight: 18, fontWeight: '600' as const },
  labelMd: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  labelSm: { fontSize: 11, lineHeight: 14, fontWeight: '500' as const },
  mono: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
};
