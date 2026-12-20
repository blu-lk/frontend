import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const PRIVATE_DISALLOW = [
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
  '/api/media',
  '/retired',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'GPTBot',
          'PerplexityBot',
          'ClaudeBot',
          'Applebot-Extended',
        ],
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
