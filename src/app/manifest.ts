import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BLU Sri Lanka | Verified Skilled Workers & Trade Professionals',
    short_name: 'BLU',
    description:
      'Sri Lanka professional network for verified blue-collar workers, electricians, HVAC technicians, solar installers, plumbers, mechanics, NVQ graduates, and hardware supply discovery.',
    start_url: '/',
    display: 'standalone',
    background_color: '#19345F',
    theme_color: '#19345F',
    icons: [
      {
        src: '/images/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/images/blu-mark.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
