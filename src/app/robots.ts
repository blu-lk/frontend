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
          '/companies/register',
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

          '/retired',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
