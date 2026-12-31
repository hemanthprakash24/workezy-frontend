/**
 * Workezzy Centralized Design Token System
 * Corporate, Cyber THaD, AI Boardroom, and HireSmart visual identities.
 */
export const WORKEZZY_TOKENS = {
  corporate: {
    primaryDark: '#10162F',
    primaryPurple: '#6246EA',
    lightPurple: '#E9E5FF',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    border: '#E2E8F0',
  },
  cybershield: {
    deepGreen: '#064E3B',
    emerald: '#10B981',
    teal: '#14B8A6',
    lightMint: '#D1FAE5',
    surfaceSoft: '#ECFDF5',
  },
  aiChiefs: {
    deepViolet: '#4C1D95',
    purple: '#8B5CF6',
    goldAccent: '#F59E0B',
    lightLavender: '#F3E8FF',
    surfaceSoft: '#FAF5FF',
  },
  hiresmart: {
    deepBlue: '#1E3A8A',
    royalBlue: '#2563EB',
    cyan: '#38BDF8',
    lightBlue: '#DBEAFE',
    surfaceSoft: '#EFF6FF',
  },
  typography: {
    displayFont: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  radii: {
    card: '1.5rem',
    button: '0.75rem',
    badge: '9999px',
  },
} as const;

export type DivisionTheme = 'corporate' | 'cybershield' | 'aiChiefs' | 'hiresmart';
