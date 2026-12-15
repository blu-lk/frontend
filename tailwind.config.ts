import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        blu: {
          // Daylight Editorial Surfaces (Warm White + Pure White)
          warm: '#F7F6F2',
          surface: '#FFFFFF',
          canvas: '#FFFFFF',
          white: '#FFFFFF',
          cloud: '#F3F4F6',
          border: '#E5E7EB',
          borderStrong: '#D2D2D7',
          silver: '#E5E7EB',

          // Daylight Ink Hierarchy (WCAG AA+ on #FFFFFF and #F7F6F2)
          ink: '#111318',
          graphite: '#111318',
          inkSecondary: '#475569',
          readable: '#475569',
          inkMuted: '#64748B',
          muted: '#64748B',

          // Deep Charcoal Dark Masthead & Studio Surfaces
          charcoal: '#181C23',
          charcoal2: '#222630',
          charcoal3: '#2C313E',
          graphite2: '#252830',
          darkBorder: '#2C313E',
          darkInk: '#F8FAFC',
          darkSecondary: '#CBD5E1',
          darkMuted: '#9CA3AF',
          inverseMuted: '#CBD5E1',

          // Brand Electric Blue (Strict Restraint)
          electric: '#0055FF',
          electricHover: '#0044CC',
          action: '#0044CC',
          electricTint: '#EEF4FF',
          actionDark: '#93B5FF',

          // Semantic Verification & Status
          verified: '#059669',
          verifiedTint: '#ECFDF5',
          warn: '#D97706',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'var(--font-sinhala)',
          'var(--font-tamil)',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        display: [
          'var(--font-manrope)',
          'var(--font-sinhala)',
          'var(--font-tamil)',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        control: '10px',
        bluBtn: '10px',
        card: '14px',
        bluCard: '14px',
        panel: '20px',
      },
      boxShadow: {
        'blu-soft': '0 1px 2px rgba(17, 19, 24, 0.04), 0 8px 24px -10px rgba(17, 19, 24, 0.08)',
        'blu-elevated': '0 4px 16px rgba(17, 19, 24, 0.06), 0 24px 48px -20px rgba(17, 19, 24, 0.14)',
        'blu-pill': '0 2px 12px rgba(17, 19, 24, 0.08)',
        'blu-sheet': '0 -12px 48px -12px rgba(17, 19, 24, 0.28)',
      },
    },
  },
  plugins: [],
};

export default config;
