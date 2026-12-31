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
          // Direction 1 Light Surfaces (Pure White + Ice Surface #EDF3FF)
          warm: 'rgb(var(--blu-ice-rgb) / <alpha-value>)',
          ice: 'rgb(var(--blu-ice-rgb) / <alpha-value>)',
          iceSubtle: 'rgb(var(--blu-ice-subtle-rgb) / <alpha-value>)',
          surface: 'rgb(var(--blu-surface-rgb) / <alpha-value>)',
          canvas: 'rgb(var(--blu-surface-rgb) / <alpha-value>)',
          white: 'rgb(var(--blu-surface-rgb) / <alpha-value>)',
          cloud: 'rgb(var(--blu-ice-subtle-rgb) / <alpha-value>)',
          border: 'rgb(var(--blu-border-rgb) / <alpha-value>)',
          borderStrong: 'rgb(var(--blu-border-strong-rgb) / <alpha-value>)',
          silver: 'rgb(var(--blu-border-rgb) / <alpha-value>)',

          // Light Ink Hierarchy (WCAG AA+ on #FFFFFF and #EDF3FF)
          ink: 'rgb(var(--blu-ink-rgb) / <alpha-value>)',
          graphite: 'rgb(var(--blu-ink-rgb) / <alpha-value>)',
          inkSecondary: 'rgb(var(--blu-ink-secondary-rgb) / <alpha-value>)',
          readable: 'rgb(var(--blu-ink-secondary-rgb) / <alpha-value>)',
          inkMuted: 'rgb(var(--blu-ink-muted-rgb) / <alpha-value>)',
          muted: 'rgb(var(--blu-ink-muted-rgb) / <alpha-value>)',

          // Deep Navy Dark Surfaces (#19345F + stepped navy surfaces)
          charcoal: 'rgb(var(--blu-navy-rgb) / <alpha-value>)',
          navy: 'rgb(var(--blu-navy-rgb) / <alpha-value>)',
          charcoal2: 'rgb(var(--blu-navy-2-rgb) / <alpha-value>)',
          charcoal3: 'rgb(var(--blu-navy-3-rgb) / <alpha-value>)',
          graphite2: 'rgb(var(--blu-navy-3-rgb) / <alpha-value>)',
          darkBorder: 'rgb(var(--blu-navy-3-rgb) / <alpha-value>)',
          darkInk: 'rgb(var(--blu-dark-ink-rgb) / <alpha-value>)',
          darkSecondary: 'rgb(var(--blu-dark-secondary-rgb) / <alpha-value>)',
          darkMuted: 'rgb(var(--blu-dark-muted-rgb) / <alpha-value>)',
          inverseMuted: 'rgb(var(--blu-dark-secondary-rgb) / <alpha-value>)',

          // Brand Royal Blue (#3268C6) & Dark Sky Accent (#8CB7EE)
          electric: 'rgb(var(--blu-brand-rgb) / <alpha-value>)',
          electricHover: 'rgb(var(--blu-brand-hover-rgb) / <alpha-value>)',
          action: 'rgb(var(--blu-brand-hover-rgb) / <alpha-value>)',
          electricTint: 'rgb(var(--blu-ice-rgb) / <alpha-value>)',
          actionDark: 'rgb(var(--blu-sky-rgb) / <alpha-value>)',
          sky: 'rgb(var(--blu-sky-rgb) / <alpha-value>)',
          iceInk: 'rgb(var(--blu-dark-ink-rgb) / <alpha-value>)',

          // Semantic Verification & Status (WCAG AA Verified)
          verified: 'rgb(var(--blu-verified-rgb) / <alpha-value>)',
          verifiedTint: 'rgb(var(--blu-verified-tint-rgb) / <alpha-value>)',
          warn: 'rgb(var(--blu-warn-rgb) / <alpha-value>)',
          danger: 'rgb(var(--blu-danger-rgb) / <alpha-value>)',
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
          'var(--font-display)',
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
        panel: '18px',
      },
      boxShadow: {
        'blu-soft': '0 1px 2px rgba(25, 52, 95, 0.05), 0 8px 24px -12px rgba(25, 52, 95, 0.10)',
        'blu-elevated': '0 4px 16px rgba(25, 52, 95, 0.08), 0 24px 48px -20px rgba(25, 52, 95, 0.18)',
        'blu-pill': '0 2px 12px rgba(25, 52, 95, 0.10)',
        'blu-sheet': '0 -12px 48px -12px rgba(25, 52, 95, 0.30)',
      },
    },
  },
  plugins: [],
};

export default config;
