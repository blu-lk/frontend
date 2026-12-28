import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Optional standalone bundle (`node .next/standalone/server.js`) for cPanel Passenger or lean VPS deploys.
  ...(process.env.BLU_NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  // Next's middleware adapter normalizes loopback redirects to localhost, losing host-only cookies.
  skipMiddlewareUrlNormalize: process.env.NEXT_PUBLIC_SITE_URL?.startsWith('http://127.0.0.1:') ?? false,
  // The file has no extension, but iPhones expect JSON.
  async headers() {
    return [
      {
        // Only our own pages may show the site inside a frame (the PDF tools do).
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        ],
      },
      {
        source: '/.well-known/apple-app-site-association',
        headers: [{ key: 'Content-Type', value: 'application/json' }],
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'http', hostname: '127.0.0.1', port: '8000' },
      { protocol: 'http', hostname: 'localhost', port: '8000' },
      { protocol: 'https', hostname: 'blu.lk' },
      { protocol: 'https', hostname: '*.blu.lk' },
      { protocol: 'https', hostname: '*.r2.dev' },
    ],
  },
};

export default nextConfig;
