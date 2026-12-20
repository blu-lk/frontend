import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Blu Sri Lanka | Skilled Workers & Trade Professionals',
    short_name: 'Blu',
    description:
      'Sri Lanka professional network for verified blue-collar workers, electricians, HVAC technicians, solar installers, plumbers, mechanics, NVQ graduates, and hardware supply discovery.',
    start_url: '/',
    display: 'standalone',
    background_color: '#111318',
    theme_color: '#0055FF',
    icons: [
      {
        src: '/images/blu-logo.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
