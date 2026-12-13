import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
