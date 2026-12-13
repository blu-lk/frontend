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
          ink: '#111318',
          graphite: '#111318',
          graphite2: '#252830',
          muted: '#6B7280',
          readable: '#4B5563',
          cloud: '#F3F4F6',
          warm: '#F7F6F2',
          canvas: '#FFFFFF',
          surface: '#F7F6F2',
          white: '#FFFFFF',
          electric: '#0055FF',
          action: '#0044CC',
          actionDark: '#93B5FF',
          border: '#E5E7EB',
          silver: '#E5E7EB',
          inverseMuted: '#D1D5DB',
          darkBorder: '#252830',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Manrope"', '"Inter"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      borderRadius: {
        bluBtn: '10px',
        bluCard: '14px',
      },
      boxShadow: {
        'blu-soft': '0 1px 2px rgba(17, 19, 24, 0.04), 0 8px 24px -10px rgba(17, 19, 24, 0.08)',
        'blu-elevated': '0 4px 16px rgba(17, 19, 24, 0.06), 0 24px 48px -20px rgba(17, 19, 24, 0.14)',
        'blu-pill': '0 2px 12px rgba(17, 19, 24, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
