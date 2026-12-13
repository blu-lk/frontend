import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/dashboard/',
          '/employer',
          '/employer/',
          '/onboarding',
          '/onboarding/',
          '/account',
          '/account/',
          '/admin',
          '/admin/',
          '/sign-in',
          '/sign-up',
          '/forgot-password',
          '/api/bff/',
          '/book/',
          '/payment/',
          '/retired',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
