// ─── Brand Colors & Design Tokens ────────────────────────────────────────────
// Single source of truth for all visual constants used across the app.
// When connecting a backend, these stay as-is (they're design, not data).

export const COLORS = {
  primary: '#6C3483',       // Vibrant Indigo (Replaces #6C3483)
  secondary: '#4C1D95',     // Deep Space Violet (Replaces #512E5F)
  secondary2: '#9767E0',    // Soft Purple Surface
  accent: '#F2D21B',        // Premium Gold
  accent2: '#FFE35A',       // Soft Gold Highlight
  gold: '#F2D21B',
  goldSoft: '#FFE35A',
  white: '#ffffff',
  black: '#0F172A',         // Slate 900
  background: '#F8FAFC',    // Cool Slate White (Replaces #F4F7F6)
  backgroundLight: '#FFFFFF',
  card: '#ffffff',
  text: '#1E293B',          // Slate 800
  textLight: '#475569',     // Slate 600
  textMuted: '#94A3B8',     // Slate 400
  textPlaceholder: '#CBD5E1',
  border: '#E2E8F0',        // Slate 200
  borderLight: '#F1F5F9',   // Slate 100
  success: '#10B981',       // Emerald 500
  successBg: '#D1FAE5',
  successText: '#047857',
  danger: '#EF4444',        // Red 500
  dangerBg: '#FEE2E2',
  dangerBright: '#F87171',
  warning: '#F59E0B',
  warningBg: '#FEF3C7',
  info: '#3B82F6',          // Blue 500
  infoBg: '#DBEAFE',
  whatsapp: '#25D366',
  promo: '#8B5CF6',         // Violet 500
  unreadBg: '#FEF3C7',
  iconBg: '#F1F5F9',
  YELLOW: '#F2D21B',
};

export const FONTS = {
  small: 12,
  body: 14,
  medium: 16,
  large: 18,
  title: 22,
  hero: 26,
  display: 34,
};

export const SPACING = {
  xs: 6,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 56,
};

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  round: 999,
};

export const SHADOW = {
  base: {
    shadowColor: '#4C1D95',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
  soft: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  glow: {
    shadowColor: '#F2D21B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 12,
  }
};
